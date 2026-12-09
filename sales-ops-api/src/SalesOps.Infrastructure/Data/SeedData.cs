using SalesOps.Core.Common;
using SalesOps.Core.Entities;

namespace SalesOps.Infrastructure.Data;

/// <summary>
/// Creates the same demo data on every run (fixed random seed), so screenshots,
/// tests and the SSRS sample data all match.
/// </summary>
public static class SeedData
{
    public static readonly DateTime AsOfDate = new(2026, 11, 30, 0, 0, 0, DateTimeKind.Utc);

    private static readonly (string Name, string Category, decimal Price)[] ProductList =
    [
        ("Ergonomic Office Chair", "Furniture", 249.00m),
        ("Standing Desk 140cm", "Furniture", 549.00m),
        ("Bookshelf Oak 5-Tier", "Furniture", 189.00m),
        ("Monitor Arm Dual", "Furniture", 119.00m),
        ("27\" 4K Monitor", "Technology", 379.00m),
        ("Wireless Keyboard", "Technology", 59.00m),
        ("Noise-Cancelling Headset", "Technology", 179.00m),
        ("USB-C Docking Station", "Technology", 229.00m),
        ("Laptop 14\" Business", "Technology", 1149.00m),
        ("HD Webcam", "Technology", 89.00m),
        ("A4 Paper (5 reams)", "Office Supplies", 32.00m),
        ("Gel Pens (24 pack)", "Office Supplies", 14.50m),
        ("Desk Organizer Set", "Office Supplies", 27.00m),
        ("Whiteboard 120x90", "Office Supplies", 95.00m),
        ("Label Printer", "Office Supplies", 129.00m),
        ("Sticky Notes (12 pack)", "Office Supplies", 11.00m),
        ("Coffee Machine Pro", "Breakroom", 399.00m),
        ("Water Filter Jug", "Breakroom", 35.00m),
        ("Coffee Beans 1kg", "Breakroom", 24.00m),
        ("Compostable Cups (500)", "Breakroom", 42.00m)
    ];

    private static readonly string[] FirstWords =
    [
        "Acme", "Blue Harbor", "Cedar", "Summit", "Northwind", "Brightpath", "Ironwood", "Lakeside",
        "Maple", "Orion", "Pinecrest", "Redwood", "Silverline", "Sunrise", "Trident", "Vertex",
        "Willow", "Granite", "Horizon", "Keystone", "Lumen", "Meridian", "Nimbus", "Oakridge"
    ];

    private static readonly string[] LastWords =
        ["Traders", "Logistics", "Studio", "Health", "Partners", "Labs", "Foods", "Consulting", "Retail", "Energy"];

    public static void Seed(SalesOpsDbContext db)
    {
        if (db.Customers.Any()) return;

        var random = new Random(2026);

        var products = ProductList
            .Select(p => new Product { Name = p.Name, Category = p.Category, UnitPrice = p.Price })
            .ToList();
        db.Products.AddRange(products);

        var customers = new List<Customer>();
        var usedNames = new HashSet<string>();
        while (customers.Count < 60)
        {
            var name = $"{FirstWords[random.Next(FirstWords.Length)]} {LastWords[random.Next(LastWords.Length)]}";
            if (!usedNames.Add(name)) continue;
            customers.Add(new Customer
            {
                Name = name,
                Email = $"orders@{name.ToLowerInvariant().Replace(" ", "")}.example.com",
                Region = Lookups.Regions[random.Next(Lookups.Regions.Length)],
                Segment = Lookups.Segments[random.Next(Lookups.Segments.Length)],
                CreatedAt = AsOfDate.AddDays(-random.Next(500, 900))
            });
        }
        db.Customers.AddRange(customers);

        // About 18 months of orders, growing slightly over time with a Q4 bump.
        var start = new DateTime(2025, 6, 1, 0, 0, 0, DateTimeKind.Utc);
        var orders = new List<Order>();
        for (var day = start; day <= AsOfDate; day = day.AddDays(1))
        {
            var growth = 1 + (day - start).TotalDays / 548.0 * 0.6;
            var seasonal = day.Month is 11 or 12 ? 1.4 : 1.0;
            var expected = 1.2 * growth * seasonal;
            var count = (int)expected + (random.NextDouble() < expected % 1 ? 1 : 0);

            for (var n = 0; n < count; n++)
            {
                var order = new Order
                {
                    Customer = customers[random.Next(customers.Count)],
                    OrderDate = day.AddHours(random.Next(8, 18)).AddMinutes(random.Next(60)),
                    Status = PickStatus(random, (AsOfDate - day).TotalDays)
                };
                var lines = random.Next(1, 5);
                foreach (var product in products.OrderBy(_ => random.Next()).Take(lines))
                {
                    order.Items.Add(new OrderItem
                    {
                        Product = product,
                        Quantity = product.UnitPrice > 300 ? random.Next(1, 4) : random.Next(1, 11),
                        UnitPrice = product.UnitPrice
                    });
                }
                order.Total = order.Items.Sum(i => i.Quantity * i.UnitPrice);
                orders.Add(order);
            }
        }
        db.Orders.AddRange(orders);
        db.SaveChanges();
    }

    private static OrderStatus PickStatus(Random random, double ageInDays)
    {
        if (random.NextDouble() < 0.05) return OrderStatus.Cancelled;
        return ageInDays switch
        {
            < 3 => OrderStatus.Pending,
            < 7 => random.NextDouble() < 0.5 ? OrderStatus.Pending : OrderStatus.Processing,
            < 14 => random.NextDouble() < 0.5 ? OrderStatus.Processing : OrderStatus.Shipped,
            < 21 => random.NextDouble() < 0.6 ? OrderStatus.Shipped : OrderStatus.Delivered,
            _ => OrderStatus.Delivered
        };
    }
}
