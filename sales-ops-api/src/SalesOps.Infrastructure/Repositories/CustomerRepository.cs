using Microsoft.EntityFrameworkCore;
using SalesOps.Core.Common;
using SalesOps.Core.Dtos;
using SalesOps.Core.Entities;
using SalesOps.Core.Interfaces;
using SalesOps.Infrastructure.Data;

namespace SalesOps.Infrastructure.Repositories;

public class CustomerRepository(SalesOpsDbContext db) : ICustomerRepository
{
    public async Task<PagedResult<CustomerDto>> SearchAsync(CustomerQuery query, CancellationToken ct = default)
    {
        var customers = db.Customers.AsNoTracking();

        if (!string.IsNullOrWhiteSpace(query.Search))
        {
            var term = query.Search.Trim().ToLower();
            customers = customers.Where(c => c.Name.ToLower().Contains(term) || c.Email.Contains(term));
        }
        if (!string.IsNullOrWhiteSpace(query.Region)) customers = customers.Where(c => c.Region == query.Region);
        if (!string.IsNullOrWhiteSpace(query.Segment)) customers = customers.Where(c => c.Segment == query.Segment);

        var total = await customers.CountAsync(ct);
        var items = await ToDto(customers.OrderBy(c => c.Name))
            .Skip((query.Page - 1) * query.PageSize)
            .Take(query.PageSize)
            .ToListAsync(ct);

        return new PagedResult<CustomerDto>(items, query.Page, query.PageSize, total);
    }

    public Task<CustomerDto?> GetDtoAsync(int id, CancellationToken ct = default)
        => ToDto(db.Customers.AsNoTracking().Where(c => c.Id == id)).FirstOrDefaultAsync(ct);

    public Task<Customer?> GetAsync(int id, CancellationToken ct = default)
        => db.Customers.FirstOrDefaultAsync(c => c.Id == id, ct);

    public Task<bool> EmailExistsAsync(string email, int? exceptId = null, CancellationToken ct = default)
        => db.Customers.AnyAsync(c => c.Email == email && c.Id != exceptId, ct);

    public Task<bool> HasOrdersAsync(int id, CancellationToken ct = default)
        => db.Orders.AnyAsync(o => o.CustomerId == id, ct);

    public async Task AddAsync(Customer customer, CancellationToken ct = default)
        => await db.Customers.AddAsync(customer, ct);

    public void Remove(Customer customer) => db.Customers.Remove(customer);

    public Task SaveChangesAsync(CancellationToken ct = default) => db.SaveChangesAsync(ct);

    private static IQueryable<CustomerDto> ToDto(IQueryable<Customer> customers) =>
        customers.Select(c => new CustomerDto(
            c.Id, c.Name, c.Email, c.Region, c.Segment, c.CreatedAt,
            c.Orders.Count(o => o.Status != OrderStatus.Cancelled),
            c.Orders.Where(o => o.Status != OrderStatus.Cancelled).Sum(o => o.Total)));
}
