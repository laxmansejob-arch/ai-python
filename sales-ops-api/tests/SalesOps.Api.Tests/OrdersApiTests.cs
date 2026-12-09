using System.Net;
using System.Net.Http.Json;
using System.Text.Json;
using System.Text.Json.Serialization;
using SalesOps.Core.Common;
using SalesOps.Core.Dtos;
using SalesOps.Core.Entities;

namespace SalesOps.Api.Tests;

public class OrdersApiTests(ApiFactory factory) : IClassFixture<ApiFactory>
{
    private static readonly JsonSerializerOptions Json = new(JsonSerializerDefaults.Web)
    {
        Converters = { new JsonStringEnumConverter() }
    };

    private readonly HttpClient _client = factory.CreateClient();

    [Fact]
    public async Task Filter_by_status_only_returns_that_status()
    {
        var page = await _client.GetFromJsonAsync<PagedResult<OrderSummaryDto>>("/api/orders?status=Shipped&pageSize=50", Json);

        Assert.NotEmpty(page!.Items);
        Assert.All(page.Items, o => Assert.Equal(OrderStatus.Shipped, o.Status));
    }

    [Fact]
    public async Task Sort_by_total_descending()
    {
        var page = await _client.GetFromJsonAsync<PagedResult<OrderSummaryDto>>("/api/orders?sort=-total&pageSize=20", Json);

        var totals = page!.Items.Select(o => o.Total).ToList();
        Assert.Equal(totals.OrderByDescending(t => t), totals);
    }

    [Fact]
    public async Task Order_detail_lines_add_up_to_total()
    {
        var detail = await _client.GetFromJsonAsync<OrderDetailDto>("/api/orders/1", Json);

        Assert.Equal(detail!.Total, detail.Items.Sum(i => i.LineTotal));
    }

    [Fact]
    public async Task Pending_order_can_move_to_processing_but_not_back()
    {
        var pending = (await _client.GetFromJsonAsync<PagedResult<OrderSummaryDto>>("/api/orders?status=Pending&pageSize=1", Json))!.Items[0];

        var ok = await _client.PutAsJsonAsync($"/api/orders/{pending.Id}/status", new { status = "Processing" });
        Assert.Equal(HttpStatusCode.OK, ok.StatusCode);

        var back = await _client.PutAsJsonAsync($"/api/orders/{pending.Id}/status", new { status = "Pending" });
        Assert.Equal(HttpStatusCode.Conflict, back.StatusCode);
    }

    [Fact]
    public async Task Dashboard_totals_match_monthly_breakdown()
    {
        var dashboard = await _client.GetFromJsonAsync<DashboardSummaryDto>("/api/dashboard", Json);

        Assert.Equal(dashboard!.TotalRevenue, dashboard.RevenueByMonth.Sum(m => m.Revenue));
        Assert.Equal(dashboard.TotalOrders, dashboard.RevenueByMonth.Sum(m => m.Orders));
        Assert.Equal(5, dashboard.RevenueByRegion.Count);
    }
}
