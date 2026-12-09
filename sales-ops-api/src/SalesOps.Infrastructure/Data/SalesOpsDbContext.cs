using Microsoft.EntityFrameworkCore;
using SalesOps.Core.Entities;

namespace SalesOps.Infrastructure.Data;

public class SalesOpsDbContext(DbContextOptions<SalesOpsDbContext> options) : DbContext(options)
{
    public DbSet<Customer> Customers => Set<Customer>();
    public DbSet<Product> Products => Set<Product>();
    public DbSet<Order> Orders => Set<Order>();
    public DbSet<OrderItem> OrderItems => Set<OrderItem>();

    protected override void OnModelCreating(ModelBuilder model)
    {
        model.Entity<Customer>(e =>
        {
            e.Property(c => c.Name).HasMaxLength(100);
            e.Property(c => c.Email).HasMaxLength(200);
            e.Property(c => c.Region).HasMaxLength(20);
            e.Property(c => c.Segment).HasMaxLength(30);
            e.HasIndex(c => c.Email).IsUnique();
        });

        model.Entity<Product>(e =>
        {
            e.Property(p => p.Name).HasMaxLength(100);
            e.Property(p => p.Category).HasMaxLength(50);
            e.Property(p => p.UnitPrice).HasPrecision(10, 2);
        });

        model.Entity<Order>(e =>
        {
            // Store the status as text ("Shipped") so it reads well in SQL and in SSRS reports.
            e.Property(o => o.Status).HasConversion<string>().HasMaxLength(20);
            e.Property(o => o.Total).HasPrecision(12, 2);
            e.HasIndex(o => o.OrderDate);
            e.HasOne(o => o.Customer).WithMany(c => c.Orders).HasForeignKey(o => o.CustomerId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        model.Entity<OrderItem>(e =>
        {
            e.Property(i => i.UnitPrice).HasPrecision(10, 2);
            e.HasOne<Order>().WithMany(o => o.Items).HasForeignKey(i => i.OrderId);
            e.HasOne(i => i.Product).WithMany().HasForeignKey(i => i.ProductId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        // SQLite (used for local demos) has no decimal type, so it cannot SUM or ORDER BY
        // decimals. Storing money as double there keeps every query working.
        // SQL Server keeps the real decimal(p,s) columns.
        if (Database.IsSqlite())
        {
            foreach (var property in model.Model.GetEntityTypes()
                         .SelectMany(t => t.GetProperties())
                         .Where(p => p.ClrType == typeof(decimal)))
            {
                property.SetValueConverter(new Microsoft.EntityFrameworkCore.Storage.ValueConversion.ValueConverter<decimal, double>(
                    v => (double)v, v => (decimal)v));
            }
        }
    }
}
