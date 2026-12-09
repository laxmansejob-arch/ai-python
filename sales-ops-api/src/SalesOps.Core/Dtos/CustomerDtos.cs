using System.ComponentModel.DataAnnotations;

namespace SalesOps.Core.Dtos;

public record CustomerDto(
    int Id, string Name, string Email, string Region, string Segment,
    DateTime CreatedAt, int OrderCount, decimal LifetimeValue);

public class CustomerQuery
{
    public string? Search { get; set; }
    public string? Region { get; set; }
    public string? Segment { get; set; }
    [Range(1, int.MaxValue)] public int Page { get; set; } = 1;
    [Range(1, 100)] public int PageSize { get; set; } = 10;
}

/// <summary>Body for creating or updating a customer.</summary>
public class SaveCustomerRequest
{
    [Required, StringLength(100, MinimumLength = 2)]
    public string Name { get; set; } = "";

    [Required, EmailAddress, StringLength(200)]
    public string Email { get; set; } = "";

    [Required, AllowedValues("North", "South", "East", "West", "Central", ErrorMessage = "Region must be North, South, East, West or Central.")]
    public string Region { get; set; } = "";

    [Required, AllowedValues("Consumer", "Small Business", "Enterprise", ErrorMessage = "Segment must be Consumer, Small Business or Enterprise.")]
    public string Segment { get; set; } = "";
}
