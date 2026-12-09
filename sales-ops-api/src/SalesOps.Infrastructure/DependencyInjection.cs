using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using SalesOps.Core.Interfaces;
using SalesOps.Infrastructure.Data;
using SalesOps.Infrastructure.Repositories;

namespace SalesOps.Infrastructure;

public static class DependencyInjection
{
    /// <summary>
    /// Registers the database and repositories. "DatabaseProvider" in appsettings picks
    /// SQLite (zero setup, default) or SqlServer (the same database the SSRS reports use).
    /// </summary>
    public static IServiceCollection AddInfrastructure(this IServiceCollection services, IConfiguration config)
    {
        var provider = config["DatabaseProvider"] ?? "Sqlite";
        services.AddDbContext<SalesOpsDbContext>(options =>
        {
            if (provider.Equals("SqlServer", StringComparison.OrdinalIgnoreCase))
                options.UseSqlServer(config.GetConnectionString("SqlServer"));
            else
                options.UseSqlite(config.GetConnectionString("Sqlite") ?? "Data Source=salesops.db");
        });

        services.AddScoped<ICustomerRepository, CustomerRepository>();
        services.AddScoped<IOrderRepository, OrderRepository>();
        services.AddScoped<IProductRepository, ProductRepository>();
        services.AddScoped<IReportingRepository, ReportingRepository>();
        return services;
    }
}
