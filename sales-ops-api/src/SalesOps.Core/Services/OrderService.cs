using SalesOps.Core.Common;
using SalesOps.Core.Dtos;
using SalesOps.Core.Entities;
using SalesOps.Core.Interfaces;

namespace SalesOps.Core.Services;

public interface IOrderService
{
    Task<PagedResult<OrderSummaryDto>> SearchAsync(OrderQuery query, CancellationToken ct = default);
    Task<OrderDetailDto> GetAsync(int id, CancellationToken ct = default);
    Task<OrderDetailDto> UpdateStatusAsync(int id, OrderStatus status, CancellationToken ct = default);
}

public class OrderService(IOrderRepository orders) : IOrderService
{
    // Simple workflow rule: which status can follow which.
    private static readonly Dictionary<OrderStatus, OrderStatus[]> AllowedMoves = new()
    {
        [OrderStatus.Pending] = [OrderStatus.Processing, OrderStatus.Cancelled],
        [OrderStatus.Processing] = [OrderStatus.Shipped, OrderStatus.Cancelled],
        [OrderStatus.Shipped] = [OrderStatus.Delivered],
        [OrderStatus.Delivered] = [],
        [OrderStatus.Cancelled] = []
    };

    public Task<PagedResult<OrderSummaryDto>> SearchAsync(OrderQuery query, CancellationToken ct = default)
        => orders.SearchAsync(query, ct);

    public async Task<OrderDetailDto> GetAsync(int id, CancellationToken ct = default)
        => await orders.GetDetailAsync(id, ct) ?? throw new NotFoundException($"Order {id} was not found.");

    public async Task<OrderDetailDto> UpdateStatusAsync(int id, OrderStatus status, CancellationToken ct = default)
    {
        var order = await orders.GetAsync(id, ct) ?? throw new NotFoundException($"Order {id} was not found.");
        if (order.Status == status) return await GetAsync(id, ct);
        if (!AllowedMoves[order.Status].Contains(status))
            throw new ConflictException($"An order cannot move from {order.Status} to {status}.");

        order.Status = status;
        await orders.SaveChangesAsync(ct);
        return await GetAsync(id, ct);
    }

    public static IReadOnlyList<OrderStatus> NextStatuses(OrderStatus current) => AllowedMoves[current];
}
