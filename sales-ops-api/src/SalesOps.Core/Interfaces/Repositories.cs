using SalesOps.Core.Common;
using SalesOps.Core.Dtos;
using SalesOps.Core.Entities;

namespace SalesOps.Core.Interfaces;

// Repository pattern: the Core project only knows these interfaces.
// Infrastructure implements them with Entity Framework Core, so the
// business logic never depends on a database technology.

public interface ICustomerRepository
{
    Task<PagedResult<CustomerDto>> SearchAsync(CustomerQuery query, CancellationToken ct = default);
    Task<CustomerDto?> GetDtoAsync(int id, CancellationToken ct = default);
    Task<Customer?> GetAsync(int id, CancellationToken ct = default);
    Task<bool> EmailExistsAsync(string email, int? exceptId = null, CancellationToken ct = default);
    Task<bool> HasOrdersAsync(int id, CancellationToken ct = default);
    Task AddAsync(Customer customer, CancellationToken ct = default);
    void Remove(Customer customer);
    Task SaveChangesAsync(CancellationToken ct = default);
}

public interface IOrderRepository
{
    Task<PagedResult<OrderSummaryDto>> SearchAsync(OrderQuery query, CancellationToken ct = default);
    Task<OrderDetailDto?> GetDetailAsync(int id, CancellationToken ct = default);
    Task<Order?> GetAsync(int id, CancellationToken ct = default);
    Task SaveChangesAsync(CancellationToken ct = default);
}

public interface IProductRepository
{
    Task<IReadOnlyList<ProductDto>> GetAllAsync(CancellationToken ct = default);
}

public interface IReportingRepository
{
    Task<DashboardSummaryDto> GetDashboardAsync(DateTime? from, DateTime? to, CancellationToken ct = default);
}
