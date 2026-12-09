using Microsoft.EntityFrameworkCore;
using SalesOps.Core.Dtos;
using SalesOps.Core.Interfaces;
using SalesOps.Infrastructure.Data;

namespace SalesOps.Infrastructure.Repositories;

public class ProductRepository(SalesOpsDbContext db) : IProductRepository
{
    public async Task<IReadOnlyList<ProductDto>> GetAllAsync(CancellationToken ct = default) =>
        await db.Products.AsNoTracking()
            .OrderBy(p => p.Category).ThenBy(p => p.Name)
            .Select(p => new ProductDto(p.Id, p.Name, p.Category, p.UnitPrice))
            .ToListAsync(ct);
}
