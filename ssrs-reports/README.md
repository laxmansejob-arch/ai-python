# SalesOps SSRS Reports

Four paginated reports for **SQL Server Reporting Services (SSRS)** on the SalesOps sales database:
a management summary, an operational list with drill-down and drill-through, an invoice-style
detail report and a customer statement. They use the same data as the
[SalesOps Web API](../sales-ops-api) and [Angular portal](../sales-ops-portal).

## What is in the package

```
ssrs-reports/
  database/
    01-create-database.sql     Tables, keys and indexes (same schema the Web API uses)
    02-seed-data.sql           Sample data: 60 customers, 20 products, ~900 orders (Jun 2025 to Nov 2026)
    03-report-procedures.sql   rpt.* stored procedures that feed each report and parameter list
  reports/
    SalesOpsReports.rptproj    Visual Studio Reporting Services project
    SalesOps.rds               Shared data source
    SalesSummary.rdl
    OrdersByStatus.rdl
    OrderDetail.rdl
    CustomerStatement.rdl
  deploy.ps1                   Deploys everything to a report server (ReportingServicesTools)
```

## The reports

| Report | Parameters | SSRS features shown |
| --- | --- | --- |
| **Sales Summary** | Start date, end date, regions (multi-select) | KPI text boxes with dataset aggregates, column chart, **matrix** (month rows, region columns) with row and column totals |
| **Orders by Status** | Start date, end date, statuses (multi), regions (multi) | **Row grouping** with subtotals, **drill-down** (select a status to collapse it), **interactive sort** on Date, Customer and Total, **drill-through** to Order Detail, document map, repeating headers |
| **Order Detail** | Order number | Invoice layout from one dataset, `First()` for header fields, line items with a total row. Drill-through target |
| **Customer Statement** | Customer (drop-down from a dataset), start date, end date | Data-driven parameter list, `LEFT JOIN` with a tablix **filter**, `CountDistinct`, `NoRowsMessage`, drill-through to Order Detail |

Every report has a page header (title and the chosen parameters), a footer with run time and
"Page X of Y", alternating row shading and repeating column headers on each page.

### Sales Summary

![Sales Summary report](docs/screenshots/SalesSummary.png)

### Orders by Status

![Orders by Status report](docs/screenshots/OrdersByStatus.png)

### Order Detail and Customer Statement

| | |
| --- | --- |
| ![Order Detail report](docs/screenshots/OrderDetail.png) | ![Customer Statement report](docs/screenshots/CustomerStatement.png) |

> The screenshots were rendered from these exact `.rdl` files with the ReportViewer engine (the same
> report processor SSRS uses) against the sample data, on Linux. That engine draws charts with
> Windows GDI+, so the Sales Summary chart shows as a placeholder in the screenshot. It renders
> normally on a Windows report server.

## Design choices

- **SQL lives in stored procedures, not in the .rdl files.** Each query can be tuned and tested in SSMS, the report only maps fields to layout, and the report login needs `EXECUTE` permission only (see the end of `03-report-procedures.sql`).
- **Multi-value parameters** are passed as one string with `=Join(Parameters!Region.Value, ",")` and split in SQL with `STRING_SPLIT`.
- **Parameter lists come from datasets** (`rpt.usp_Lookup_*`), so new regions or customers appear without editing the report. Region and status default to "all".
- **One shared data source** (`SalesOps.rds`), so moving to another server means changing one connection string.
- **Cancelled orders** are left out of revenue in every report, matching the API's dashboard.

## Accessibility

SSRS output is used by people with screen readers and by people who print it, so the reports follow the same WCAG ideas as the web app where SSRS allows:

- Text and header colours meet AA contrast (white on `#2F4BD1` is 6.9:1; body text is near-black on white).
- The chart has a `ToolTip`, which SSRS outputs as alternative text, and the same numbers are in the matrix under it.
- The report language is set (`en-US`) so screen readers pronounce numbers and dates correctly.
- Column headers repeat on every page, and groups appear in the document map for quick navigation.
- Links (order numbers) are underlined and have a tooltip such as "Open order 916", so they do not rely on colour.
- Status is always written as text, never shown by colour alone.

## Install and run

1. **Create the database** (SQL Server 2016 or later) in SSMS or with `sqlcmd`:

   ```bash
   sqlcmd -S localhost -E -i database/01-create-database.sql
   sqlcmd -S localhost -E -i database/02-seed-data.sql
   sqlcmd -S localhost -E -i database/03-report-procedures.sql
   ```

2. **Preview in Visual Studio**: install the *Microsoft Reporting Services Projects* extension, open `reports/SalesOpsReports.rptproj`, check the connection in `SalesOps.rds`, then open any report and select **Preview**. Report Builder can also open the `.rdl` files directly.

3. **Deploy** either from Visual Studio (set `TargetServerURL` in project properties, then **Deploy**) or with PowerShell:

   ```powershell
   Install-Module ReportingServicesTools -Scope CurrentUser
   .\deploy.ps1 -ReportServerUri http://localhost/ReportServer -SqlServer localhost
   ```

   Then open the web portal (for example `http://localhost/Reports`) and browse to **SalesOps Reports**. Start with **Orders by Status** and select an order number to drill through.

## How to explain it in an interview

1. **Data layer:** "I keep report SQL in stored procedures in an `rpt` schema. The report calls a procedure with its parameters, which keeps the SQL testable and lets me grant execute-only rights."
2. **Parameters:** "Lists come from lookup datasets and default to all values. Multi-value parameters are joined into a string and split in SQL."
3. **Layout:** "Sales Summary uses a matrix for month by region with totals both ways. Orders by Status groups rows by status with subtotals, lets users collapse groups, sort columns and drill through to an order."
4. **Deployment:** "A shared data source and a PowerShell script with ReportingServicesTools make deployment repeatable across dev, test and production."
