using System.Net;
using System.Net.Http.Json;
using SalesOps.Core.Common;
using SalesOps.Core.Dtos;

namespace SalesOps.Api.Tests;

public class CustomersApiTests(ApiFactory factory) : IClassFixture<ApiFactory>
{
    private readonly HttpClient _client = factory.CreateClient();

    [Fact]
    public async Task Search_returns_a_page_of_customers()
    {
        var page = await _client.GetFromJsonAsync<PagedResult<CustomerDto>>("/api/customers?pageSize=5");

        Assert.NotNull(page);
        Assert.Equal(5, page.Items.Count);
        Assert.True(page.TotalCount >= 60);   // 60 seeded customers (other tests may add more)
    }

    [Fact]
    public async Task Create_then_get_customer()
    {
        var request = new SaveCustomerRequest
        {
            Name = "Contoso Ltd", Email = "Hello@Contoso.example.com", Region = "West", Segment = "Enterprise"
        };

        var response = await _client.PostAsJsonAsync("/api/customers", request);

        Assert.Equal(HttpStatusCode.Created, response.StatusCode);
        var created = await response.Content.ReadFromJsonAsync<CustomerDto>();
        Assert.Equal("hello@contoso.example.com", created!.Email);   // emails are stored lower-case

        var fetched = await _client.GetFromJsonAsync<CustomerDto>(response.Headers.Location);
        Assert.Equal("Contoso Ltd", fetched!.Name);
    }

    [Fact]
    public async Task Create_with_invalid_body_returns_400_with_field_errors()
    {
        var response = await _client.PostAsJsonAsync("/api/customers",
            new SaveCustomerRequest { Name = "", Email = "not-an-email", Region = "Mars", Segment = "Consumer" });

        Assert.Equal(HttpStatusCode.BadRequest, response.StatusCode);
        var body = await response.Content.ReadAsStringAsync();
        Assert.Contains("Email", body);
        Assert.Contains("Region", body);
    }

    [Fact]
    public async Task Create_with_duplicate_email_returns_409()
    {
        var existing = (await _client.GetFromJsonAsync<PagedResult<CustomerDto>>("/api/customers?pageSize=1"))!.Items[0];

        var response = await _client.PostAsJsonAsync("/api/customers",
            new SaveCustomerRequest { Name = "Copycat", Email = existing.Email, Region = "North", Segment = "Consumer" });

        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
    }

    [Fact]
    public async Task Delete_customer_with_orders_returns_409()
    {
        var withOrders = (await _client.GetFromJsonAsync<PagedResult<CustomerDto>>("/api/customers?pageSize=100"))!
            .Items.First(c => c.OrderCount > 0);

        var response = await _client.DeleteAsync($"/api/customers/{withOrders.Id}");

        Assert.Equal(HttpStatusCode.Conflict, response.StatusCode);
    }

    [Fact]
    public async Task Get_unknown_customer_returns_404_problem_details()
    {
        var response = await _client.GetAsync("/api/customers/999999");

        Assert.Equal(HttpStatusCode.NotFound, response.StatusCode);
        Assert.Equal("application/problem+json", response.Content.Headers.ContentType?.MediaType);
    }
}
