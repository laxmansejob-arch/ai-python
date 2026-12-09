using System.ComponentModel.DataAnnotations;
using SalesOps.Core.Entities;

namespace SalesOps.Core.Dtos;

public record OrderSummaryDto(
    int Id, DateTime OrderDate, OrderStatus Status, decimal Total,
    int CustomerId, string CustomerName, string Region, int ItemCount);

public record OrderItemDto(int ProductId, string ProductName, string Category, int Quantity, decimal UnitPrice, decimal LineTotal);

public record OrderDetailDto(
    int Id, DateTime OrderDate, OrderStatus Status, decimal Total,
    int CustomerId, string CustomerName, string CustomerEmail, string Region,
    IReadOnlyList<OrderItemDto> Items);

public class OrderQuery
{
    public string? Search { get; set; }
    public OrderStatus? Status { get; set; }
    public string? Region { get; set; }
    public DateTime? From { get; set; }
    public DateTime? To { get; set; }

    /// <summary>date, total or customer. Prefix with "-" for descending, e.g. "-date".</summary>
    public string Sort { get; set; } = "-date";

    [Range(1, int.MaxValue)] public int Page { get; set; } = 1;
    [Range(1, 100)] public int PageSize { get; set; } = 10;
}

public class UpdateOrderStatusRequest
{
    [Required] public OrderStatus? Status { get; set; }
}

public record ProductDto(int Id, string Name, string Category, decimal UnitPrice);
