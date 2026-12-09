using SalesOps.Core.Common;
using SalesOps.Core.Dtos;
using SalesOps.Core.Entities;
using SalesOps.Core.Interfaces;
using SalesOps.Core.Services;

namespace SalesOps.Api.Tests;

/// <summary>Unit tests for the order workflow rules, using a tiny in-memory fake instead of a database.</summary>
public class OrderServiceTests
{
    [Theory]
    [InlineData(OrderStatus.Pending, OrderStatus.Processing)]
    [InlineData(OrderStatus.Processing, OrderStatus.Shipped)]
    [InlineData(OrderStatus.Shipped, OrderStatus.Delivered)]
    [InlineData(OrderStatus.Pending, OrderStatus.Cancelled)]
    public async Task Allowed_moves_succeed(OrderStatus from, OrderStatus to)
    {
        var repo = new FakeOrderRepository(new Order { Id = 1, Status = from });
        var service = new OrderService(repo);

        await service.UpdateStatusAsync(1, to);

        Assert.Equal(to, repo.Order.Status);
        Assert.True(repo.Saved);
    }

    [Theory]
    [InlineData(OrderStatus.Delivered, OrderStatus.Pending)]
    [InlineData(OrderStatus.Shipped, OrderStatus.Cancelled)]
    [InlineData(OrderStatus.Cancelled, OrderStatus.Processing)]
    public async Task Invalid_moves_throw_conflict(OrderStatus from, OrderStatus to)
    {
        var repo = new FakeOrderRepository(new Order { Id = 1, Status = from });
        var service = new OrderService(repo);

        await Assert.ThrowsAsync<ConflictException>(() => service.UpdateStatusAsync(1, to));
        Assert.False(repo.Saved);
    }

    [Fact]
    public async Task Unknown_order_throws_not_found()
    {
        var service = new OrderService(new FakeOrderRepository(new Order { Id = 1 }));

        await Assert.ThrowsAsync<NotFoundException>(() => service.GetAsync(42));
    }

    private class FakeOrderRepository(Order order) : IOrderRepository
    {
        public Order Order { get; } = order;
        public bool Saved { get; private set; }

        public Task<Order?> GetAsync(int id, CancellationToken ct = default)
            => Task.FromResult(id == Order.Id ? Order : null);

        public Task<OrderDetailDto?> GetDetailAsync(int id, CancellationToken ct = default)
            => Task.FromResult(id == Order.Id
                ? new OrderDetailDto(Order.Id, Order.OrderDate, Order.Status, 0, 0, "", "", "", [])
                : null);

        public Task SaveChangesAsync(CancellationToken ct = default)
        {
            Saved = true;
            return Task.CompletedTask;
        }

        public Task<PagedResult<OrderSummaryDto>> SearchAsync(OrderQuery query, CancellationToken ct = default)
            => throw new NotImplementedException();
    }
}
