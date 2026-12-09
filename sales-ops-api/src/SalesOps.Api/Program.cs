using System.Text.Json.Serialization;
using SalesOps.Api.Middleware;
using SalesOps.Core;
using SalesOps.Infrastructure;
using SalesOps.Infrastructure.Data;

var builder = WebApplication.CreateBuilder(args);

// ---- Services (dependency injection) ----
builder.Services.AddCore();                                   // business services
builder.Services.AddInfrastructure(builder.Configuration);    // EF Core + repositories

builder.Services.AddControllers()
    .AddJsonOptions(o => o.JsonSerializerOptions.Converters.Add(new JsonStringEnumConverter()));
builder.Services.AddProblemDetails();
builder.Services.AddExceptionHandler<ApiExceptionHandler>();
builder.Services.AddOpenApi();
builder.Services.AddHealthChecks().AddDbContextCheck<SalesOpsDbContext>();

var allowedOrigins = builder.Configuration.GetSection("Cors:AllowedOrigins").Get<string[]>() ?? [];
builder.Services.AddCors(o => o.AddDefaultPolicy(p => p.WithOrigins(allowedOrigins).AllowAnyHeader().AllowAnyMethod()));

var app = builder.Build();

// ---- Database: create and fill with demo data on first run ----
using (var scope = app.Services.CreateScope())
{
    var db = scope.ServiceProvider.GetRequiredService<SalesOpsDbContext>();
    db.Database.EnsureCreated();
    SeedData.Seed(db);
}

// ---- HTTP pipeline ----
app.UseExceptionHandler();
app.UseStatusCodePages();
app.UseCors();

app.MapOpenApi();                                             // /openapi/v1.json
app.UseSwaggerUI(o =>
{
    o.SwaggerEndpoint("/openapi/v1.json", "SalesOps API v1");
    o.RoutePrefix = "swagger";
});

app.MapControllers();
app.MapHealthChecks("/health");
app.MapGet("/", () => Results.Redirect("/swagger")).ExcludeFromDescription();

app.Run();

// Lets the integration tests start the API in memory.
public partial class Program;
