/*
  Stored procedures used by the SSRS reports.
  Keeping SQL in procedures (not inside the .rdl files) means:
    - one place to tune and test each query,
    - the report designer only maps fields to the layout,
    - the report login needs EXECUTE permission only.
  Multi-value report parameters arrive as one comma-separated string
  (the report passes =Join(Parameters!Region.Value, ",")) and are split with STRING_SPLIT.
*/
USE SalesOps;
GO

IF SCHEMA_ID(N'rpt') IS NULL EXEC (N'CREATE SCHEMA rpt');
GO

/* ---------- Parameter lists ---------- */

CREATE OR ALTER PROCEDURE rpt.usp_Lookup_Regions
AS
    SET NOCOUNT ON;
    SELECT DISTINCT Region FROM dbo.Customers ORDER BY Region;
GO

CREATE OR ALTER PROCEDURE rpt.usp_Lookup_Statuses
AS
    SET NOCOUNT ON;
    SELECT Status
    FROM (VALUES (1, N'Pending'), (2, N'Processing'), (3, N'Shipped'), (4, N'Delivered'), (5, N'Cancelled')) AS s (SortOrder, Status)
    ORDER BY SortOrder;
GO

CREATE OR ALTER PROCEDURE rpt.usp_Lookup_Customers
AS
    SET NOCOUNT ON;
    SELECT Id AS CustomerId, Name AS CustomerName FROM dbo.Customers ORDER BY Name;
GO

/* ---------- Sales Summary: revenue by region and month ---------- */

CREATE OR ALTER PROCEDURE rpt.usp_SalesSummary
    @StartDate DATE,
    @EndDate   DATE,
    @Regions   NVARCHAR(MAX)
AS
BEGIN
    SET NOCOUNT ON;

    SELECT
        c.Region,
        DATEFROMPARTS(YEAR(o.OrderDate), MONTH(o.OrderDate), 1) AS MonthStart,
        COUNT(*)                                                AS Orders,
        SUM(o.Total)                                            AS Revenue
    FROM dbo.Orders AS o
    JOIN dbo.Customers AS c ON c.Id = o.CustomerId
    WHERE o.OrderDate >= @StartDate
      AND o.OrderDate < DATEADD(DAY, 1, @EndDate)
      AND o.Status <> N'Cancelled'
      AND c.Region IN (SELECT LTRIM(value) FROM STRING_SPLIT(@Regions, N','))
    GROUP BY c.Region, DATEFROMPARTS(YEAR(o.OrderDate), MONTH(o.OrderDate), 1)
    ORDER BY MonthStart, c.Region;
END;
GO

/* ---------- Orders by Status: one row per order ---------- */

CREATE OR ALTER PROCEDURE rpt.usp_OrdersByStatus
    @StartDate DATE,
    @EndDate   DATE,
    @Statuses  NVARCHAR(MAX),
    @Regions   NVARCHAR(MAX)
AS
BEGIN
    SET NOCOUNT ON;

    SELECT
        o.Id         AS OrderId,
        o.OrderDate,
        o.Status,
        CASE o.Status WHEN N'Pending' THEN 1 WHEN N'Processing' THEN 2 WHEN N'Shipped' THEN 3
                      WHEN N'Delivered' THEN 4 ELSE 5 END AS StatusOrder,
        c.Name       AS CustomerName,
        c.Region,
        (SELECT COUNT(*) FROM dbo.OrderItems AS i WHERE i.OrderId = o.Id) AS ItemCount,
        o.Total
    FROM dbo.Orders AS o
    JOIN dbo.Customers AS c ON c.Id = o.CustomerId
    WHERE o.OrderDate >= @StartDate
      AND o.OrderDate < DATEADD(DAY, 1, @EndDate)
      AND o.Status IN (SELECT LTRIM(value) FROM STRING_SPLIT(@Statuses, N','))
      AND c.Region IN (SELECT LTRIM(value) FROM STRING_SPLIT(@Regions, N','))
    ORDER BY StatusOrder, o.OrderDate DESC;
END;
GO

/* ---------- Order Detail: header and lines for one order (drill-through target) ---------- */

CREATE OR ALTER PROCEDURE rpt.usp_OrderDetail
    @OrderId INT
AS
BEGIN
    SET NOCOUNT ON;

    SELECT
        o.Id          AS OrderId,
        o.OrderDate,
        o.Status,
        c.Name        AS CustomerName,
        c.Email       AS CustomerEmail,
        c.Region,
        c.Segment,
        p.Name        AS ProductName,
        p.Category,
        i.Quantity,
        i.UnitPrice,
        i.Quantity * i.UnitPrice AS LineTotal
    FROM dbo.Orders AS o
    JOIN dbo.Customers AS c ON c.Id = o.CustomerId
    JOIN dbo.OrderItems AS i ON i.OrderId = o.Id
    JOIN dbo.Products AS p ON p.Id = i.ProductId
    WHERE o.Id = @OrderId
    ORDER BY p.Name;
END;
GO

/* ---------- Customer Statement: one customer's orders in a date range ---------- */

CREATE OR ALTER PROCEDURE rpt.usp_CustomerStatement
    @CustomerId INT,
    @StartDate  DATE,
    @EndDate    DATE
AS
BEGIN
    SET NOCOUNT ON;

    SELECT
        c.Id        AS CustomerId,
        c.Name      AS CustomerName,
        c.Email     AS CustomerEmail,
        c.Region,
        c.Segment,
        c.CreatedAt AS CustomerSince,
        o.Id        AS OrderId,
        o.OrderDate,
        o.Status,
        o.Total,
        CASE WHEN o.Status = N'Cancelled' THEN 0 ELSE o.Total END AS BillableTotal
    FROM dbo.Customers AS c
    LEFT JOIN dbo.Orders AS o
           ON o.CustomerId = c.Id
          AND o.OrderDate >= @StartDate
          AND o.OrderDate < DATEADD(DAY, 1, @EndDate)
    WHERE c.Id = @CustomerId
    ORDER BY o.OrderDate;
END;
GO

/* Least-privilege login for the report data source (change the password). */
-- CREATE LOGIN ssrs_reader WITH PASSWORD = N'<strong password here>';
-- CREATE USER ssrs_reader FOR LOGIN ssrs_reader;
-- GRANT EXECUTE ON SCHEMA::rpt TO ssrs_reader;
