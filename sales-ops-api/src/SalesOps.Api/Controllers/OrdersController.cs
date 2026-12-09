using Microsoft.AspNetCore.Mvc;
using SalesOps.Core.Common;
using SalesOps.Core.Dtos;
using SalesOps.Core.Services;

namespace SalesOps.Api.Controllers;

[ApiController]
[Route("api/orders")]
[Produces("application/json")]
public class OrdersController(IOrderService orders) : ControllerBase
{
    /// <summary>List orders with search, filters, sorting (date, total, customer; "-" for descending) and paging.</summary>
    [HttpGet]
    public Task<PagedResult<OrderSummaryDto>> Search([FromQuery] OrderQuery query, CancellationToken ct)
        => orders.SearchAsync(query, ct);

    [HttpGet("{id:int}")]
    [ProducesResponseType<OrderDetailDto>(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public Task<OrderDetailDto> Get(int id, CancellationToken ct) => orders.GetAsync(id, ct);

    /// <summary>Move an order to its next status (Pending → Processing → Shipped → Delivered, or Cancelled).</summary>
    [HttpPut("{id:int}/status")]
    [ProducesResponseType<OrderDetailDto>(StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public Task<OrderDetailDto> UpdateStatus(int id, UpdateOrderStatusRequest request, CancellationToken ct)
        => orders.UpdateStatusAsync(id, request.Status!.Value, ct);
}
