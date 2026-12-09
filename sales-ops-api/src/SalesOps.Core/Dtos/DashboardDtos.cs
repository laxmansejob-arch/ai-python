namespace SalesOps.Core.Dtos;

public record DashboardSummaryDto(
    decimal TotalRevenue,
    int TotalOrders,
    decimal AverageOrderValue,
    int ActiveCustomers,
    IReadOnlyList<MonthlyRevenueDto> RevenueByMonth,
    IReadOnlyList<RegionRevenueDto> RevenueByRegion,
    IReadOnlyList<StatusCountDto> OrdersByStatus,
    IReadOnlyList<TopProductDto> TopProducts);

public record MonthlyRevenueDto(int Year, int Month, decimal Revenue, int Orders);
public record RegionRevenueDto(string Region, decimal Revenue, int Orders);
public record StatusCountDto(string Status, int Count);
public record TopProductDto(string Product, string Category, int Units, decimal Revenue);
