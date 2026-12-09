namespace SalesOps.Core.Common;

/// <summary>One page of results plus the numbers a UI needs to draw a pager.</summary>
public record PagedResult<T>(IReadOnlyList<T> Items, int Page, int PageSize, int TotalCount)
{
    public int TotalPages => PageSize == 0 ? 0 : (int)Math.Ceiling(TotalCount / (double)PageSize);
}

/// <summary>Thrown when a requested record does not exist. The API turns it into a 404.</summary>
public class NotFoundException(string message) : Exception(message);

/// <summary>Thrown when a request breaks a business rule. The API turns it into a 409.</summary>
public class ConflictException(string message) : Exception(message);
