using Microsoft.AspNetCore.Mvc;
using SalesOps.Core.Common;
using SalesOps.Core.Dtos;
using SalesOps.Core.Entities;
using SalesOps.Core.Interfaces;

namespace SalesOps.Api.Controllers;

[ApiController]
[Route("api")]
[Produces("application/json")]
public class LookupsController(IProductRepository products, IReportingRepository reporting) : ControllerBase
{
    [HttpGet("products")]
    public Task<IReadOnlyList<ProductDto>> Products(CancellationToken ct) => products.GetAllAsync(ct);

    /// <summary>Values for drop-downs in the UI.</summary>
    [HttpGet("lookups")]
    public object Lookups() => new
    {
        Regions = Core.Common.Lookups.Regions,
        Segments = Core.Common.Lookups.Segments,
        Statuses = Enum.GetNames<OrderStatus>()
    };

    /// <summary>KPIs and chart data for the dashboard, optionally limited to a date range.</summary>
    [HttpGet("dashboard")]
    public Task<DashboardSummaryDto> Dashboard(DateTime? from, DateTime? to, CancellationToken ct)
        => reporting.GetDashboardAsync(from, to, ct);
}
