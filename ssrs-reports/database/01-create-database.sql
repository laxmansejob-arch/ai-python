/*
  SalesOps sample database for the SSRS reports.
  The tables match the ones the SalesOps Web API creates with Entity Framework Core,
  so the API (DatabaseProvider = SqlServer) and the reports can share one database.

  Run in SQL Server Management Studio or:  sqlcmd -S localhost -E -i 01-create-database.sql
  Needs SQL Server 2016 or later (STRING_SPLIT is used by the report procedures).
*/
IF DB_ID(N'SalesOps') IS NULL
    CREATE DATABASE SalesOps;
GO

USE SalesOps;
GO

DROP TABLE IF EXISTS dbo.OrderItems;
DROP TABLE IF EXISTS dbo.Orders;
DROP TABLE IF EXISTS dbo.Products;
DROP TABLE IF EXISTS dbo.Customers;
GO

CREATE TABLE dbo.Customers
(
    Id        INT IDENTITY(1, 1) NOT NULL CONSTRAINT PK_Customers PRIMARY KEY,
    Name      NVARCHAR(100)      NOT NULL,
    Email     NVARCHAR(200)      NOT NULL,
    Region    NVARCHAR(20)       NOT NULL,
    Segment   NVARCHAR(30)       NOT NULL,
    CreatedAt DATETIME2          NOT NULL
);
CREATE UNIQUE INDEX IX_Customers_Email ON dbo.Customers (Email);

CREATE TABLE dbo.Products
(
    Id        INT IDENTITY(1, 1) NOT NULL CONSTRAINT PK_Products PRIMARY KEY,
    Name      NVARCHAR(100)      NOT NULL,
    Category  NVARCHAR(50)       NOT NULL,
    UnitPrice DECIMAL(10, 2)     NOT NULL
);

CREATE TABLE dbo.Orders
(
    Id         INT IDENTITY(1, 1) NOT NULL CONSTRAINT PK_Orders PRIMARY KEY,
    CustomerId INT                NOT NULL CONSTRAINT FK_Orders_Customers_CustomerId REFERENCES dbo.Customers (Id),
    OrderDate  DATETIME2          NOT NULL,
    Status     NVARCHAR(20)       NOT NULL,   -- Pending, Processing, Shipped, Delivered, Cancelled
    Total      DECIMAL(12, 2)     NOT NULL
);
CREATE INDEX IX_Orders_CustomerId ON dbo.Orders (CustomerId);
CREATE INDEX IX_Orders_OrderDate ON dbo.Orders (OrderDate) INCLUDE (Status, Total, CustomerId);

CREATE TABLE dbo.OrderItems
(
    Id        INT IDENTITY(1, 1) NOT NULL CONSTRAINT PK_OrderItems PRIMARY KEY,
    OrderId   INT                NOT NULL CONSTRAINT FK_OrderItems_Orders_OrderId REFERENCES dbo.Orders (Id) ON DELETE CASCADE,
    ProductId INT                NOT NULL CONSTRAINT FK_OrderItems_Products_ProductId REFERENCES dbo.Products (Id),
    Quantity  INT                NOT NULL,
    UnitPrice DECIMAL(10, 2)     NOT NULL
);
CREATE INDEX IX_OrderItems_OrderId ON dbo.OrderItems (OrderId);
CREATE INDEX IX_OrderItems_ProductId ON dbo.OrderItems (ProductId);
GO
