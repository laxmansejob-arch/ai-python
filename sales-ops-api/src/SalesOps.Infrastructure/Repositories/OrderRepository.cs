using Microsoft.EntityFrameworkCore;
using SalesOps.Core.Common;
using SalesOps.Core.Dtos;
using SalesOps.Core.Entities;
using SalesOps.Core.Interfaces;
using SalesOps.Infrastructure.Data;

namespace SalesOps.Infrastructure.Repositories;

public class OrderRepository(SalesOpsDbContext db) : IOrderRepository
{
    public async Task<PagedResult<OrderSummaryDto>> SearchAsync(OrderQuery query, CancellationToken ct = default)
    {
        var orders = db.Orders.AsNoTracking();

        if (!string.IsNullOrWhiteSpace(query.Search))
        {
            var term = query.Search.Trim().ToLower();
            orders = int.TryParse(term, out var id)
                ? orders.Where(o => o.Id == id || o.Customer!.Name.ToLower().Contains(term))
                : orders.Where(o => o.Customer!.Name.ToLower().Contains(term));
        }
        if (query.Status is { } status) orders = orders.Where(o => o.Status == status);
        if (!string.IsNullOrWhiteSpace(query.Region)) orders = orders.Where(o => o.Customer!.Region == query.Region);
        if (query.From is { } from) orders = orders.Where(o => o.OrderDate >= from);
        if (query.To is { } to) orders = orders.Where(o => o.OrderDate < to.Date.AddDays(1));

        orders = query.Sort switch
        {
            "date" => orders.OrderBy(o => o.OrderDate).ThenBy(o => o.Id),
            "total" => orders.OrderBy(o => o.Total),
            "-total" => orders.OrderByDescending(o => o.Total),
            "customer" => orders.OrderBy(o => o.Customer!.Name),
            "-customer" => orders.OrderByDescending(o => o.Customer!.Name),
            _ => orders.OrderByDescending(o => o.OrderDate).ThenByDescending(o => o.Id)
        };

        var total = await orders.CountAsync(ct);
        var items = await orders
            .Skip((query.Page - 1) * query.PageSize)
            .Take(query.PageSize)
            .Select(o => new OrderSummaryDto(
                o.Id, o.OrderDate, o.Status, o.Total,
                o.CustomerId, o.Customer!.Name, o.Customer.Region, o.Items.Count))
            .ToListAsync(ct);

        return new PagedResult<OrderSummaryDto>(items, query.Page, query.PageSize, total);
    }

    public Task<OrderDetailDto?> GetDetailAsync(int id, CancellationToken ct = default) =>
        db.Orders.AsNoTracking()
            .Where(o => o.Id == id)
            .Select(o => new OrderDetailDto(
                o.Id, o.OrderDate, o.Status, o.Total,
                o.CustomerId, o.Customer!.Name, o.Customer.Email, o.Customer.Region,
                o.Items.Select(i => new OrderItemDto(
                    i.ProductId, i.Product!.Name, i.Product.Category, i.Quantity, i.UnitPrice,
                    i.Quantity * i.UnitPrice)).ToList()))
            .FirstOrDefaultAsync(ct);

    public Task<Order?> GetAsync(int id, CancellationToken ct = default)
        => db.Orders.FirstOrDefaultAsync(o => o.Id == id, ct);

    public Task SaveChangesAsync(CancellationToken ct = default) => db.SaveChangesAsync(ct);
}
