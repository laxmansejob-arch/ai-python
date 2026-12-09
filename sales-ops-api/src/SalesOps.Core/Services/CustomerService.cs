using SalesOps.Core.Common;
using SalesOps.Core.Dtos;
using SalesOps.Core.Entities;
using SalesOps.Core.Interfaces;

namespace SalesOps.Core.Services;

public interface ICustomerService
{
    Task<PagedResult<CustomerDto>> SearchAsync(CustomerQuery query, CancellationToken ct = default);
    Task<CustomerDto> GetAsync(int id, CancellationToken ct = default);
    Task<CustomerDto> CreateAsync(SaveCustomerRequest request, CancellationToken ct = default);
    Task<CustomerDto> UpdateAsync(int id, SaveCustomerRequest request, CancellationToken ct = default);
    Task DeleteAsync(int id, CancellationToken ct = default);
}

/// <summary>Business rules for customers. Controllers stay thin and call this.</summary>
public class CustomerService(ICustomerRepository customers, TimeProvider clock) : ICustomerService
{
    public Task<PagedResult<CustomerDto>> SearchAsync(CustomerQuery query, CancellationToken ct = default)
        => customers.SearchAsync(query, ct);

    public async Task<CustomerDto> GetAsync(int id, CancellationToken ct = default)
        => await customers.GetDtoAsync(id, ct) ?? throw new NotFoundException($"Customer {id} was not found.");

    public async Task<CustomerDto> CreateAsync(SaveCustomerRequest request, CancellationToken ct = default)
    {
        var email = request.Email.Trim().ToLowerInvariant();
        if (await customers.EmailExistsAsync(email, null, ct))
            throw new ConflictException($"A customer with the email {email} already exists.");

        var customer = new Customer
        {
            Name = request.Name.Trim(),
            Email = email,
            Region = request.Region,
            Segment = request.Segment,
            CreatedAt = clock.GetUtcNow().UtcDateTime
        };
        await customers.AddAsync(customer, ct);
        await customers.SaveChangesAsync(ct);
        return await GetAsync(customer.Id, ct);
    }

    public async Task<CustomerDto> UpdateAsync(int id, SaveCustomerRequest request, CancellationToken ct = default)
    {
        var customer = await customers.GetAsync(id, ct) ?? throw new NotFoundException($"Customer {id} was not found.");
        var email = request.Email.Trim().ToLowerInvariant();
        if (await customers.EmailExistsAsync(email, id, ct))
            throw new ConflictException($"A customer with the email {email} already exists.");

        customer.Name = request.Name.Trim();
        customer.Email = email;
        customer.Region = request.Region;
        customer.Segment = request.Segment;
        await customers.SaveChangesAsync(ct);
        return await GetAsync(id, ct);
    }

    public async Task DeleteAsync(int id, CancellationToken ct = default)
    {
        var customer = await customers.GetAsync(id, ct) ?? throw new NotFoundException($"Customer {id} was not found.");
        if (await customers.HasOrdersAsync(id, ct))
            throw new ConflictException("This customer has orders and cannot be deleted.");
        customers.Remove(customer);
        await customers.SaveChangesAsync(ct);
    }
}
