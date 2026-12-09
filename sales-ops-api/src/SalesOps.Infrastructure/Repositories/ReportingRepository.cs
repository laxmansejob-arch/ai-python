using Microsoft.EntityFrameworkCore;
using SalesOps.Core.Dtos;
using SalesOps.Core.Entities;
using SalesOps.Core.Interfaces;
using SalesOps.Infrastructure.Data;

namespace SalesOps.Infrastructure.Repositories;

/// <summary>Read-only aggregate queries for the dashboard (the same numbers the SSRS reports show).</summary>
public class ReportingRepository(SalesOpsDbContext db) : IReportingRepository
{
    public async Task<DashboardSummaryDto> GetDashboardAsync(DateTime? from, DateTime? to, CancellationToken ct = default)
    {
        var orders = db.Orders.AsNoTracking().Where(o => o.Status != OrderStatus.Cancelled);
        if (from is { } f) orders = orders.Where(o => o.OrderDate >= f);
        if (to is { } t) orders = orders.Where(o => o.OrderDate < t.Date.AddDays(1));

        var totalRevenue = await orders.SumAsync(o => o.Total, ct);
        var totalOrders = await orders.CountAsync(ct);
        var activeCustomers = await orders.Select(o => o.CustomerId).Distinct().CountAsync(ct);

        var byMonth = await orders
            .GroupBy(o => new { o.OrderDate.Year, o.OrderDate.Month })
            .Select(g => new MonthlyRevenueDto(g.Key.Year, g.Key.Month, g.Sum(o => o.Total), g.Count()))
            .ToListAsync(ct);

        var byRegion = await orders
            .GroupBy(o => o.Customer!.Region)
            .Select(g => new RegionRevenueDto(g.Key, g.Sum(o => o.Total), g.Count()))
            .ToListAsync(ct);

        // Status counts include cancelled orders, so start again from all orders in range.
        var allInRange = db.Orders.AsNoTracking();
        if (from is { } f2) allInRange = allInRange.Where(o => o.OrderDate >= f2);
        if (to is { } t2) allInRange = allInRange.Where(o => o.OrderDate < t2.Date.AddDays(1));
        var byStatus = await allInRange
            .GroupBy(o => o.Status)
            .Select(g => new { g.Key, Count = g.Count() })
            .ToListAsync(ct);

        var topProducts = await db.OrderItems.AsNoTracking()
            .Where(i => orders.Select(o => o.Id).Contains(i.OrderId))
            .GroupBy(i => new { i.Product!.Name, i.Product.Category })
            .Select(g => new TopProductDto(g.Key.Name, g.Key.Category, g.Sum(i => i.Quantity), g.Sum(i => i.Quantity * i.UnitPrice)))
            .ToListAsync(ct);

        return new DashboardSummaryDto(
            totalRevenue,
            totalOrders,
            totalOrders == 0 ? 0 : Math.Round(totalRevenue / totalOrders, 2),
            activeCustomers,
            byMonth.OrderBy(m => m.Year).ThenBy(m => m.Month).ToList(),
            byRegion.OrderByDescending(r => r.Revenue).ToList(),
            byStatus.OrderBy(s => s.Key).Select(s => new StatusCountDto(s.Key.ToString(), s.Count)).ToList(),
            topProducts.OrderByDescending(p => p.Revenue).Take(5).ToList());
    }
}
