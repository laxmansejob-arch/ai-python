# SalesOps: a full-stack portfolio project

One small business domain (customers, products, orders) built three ways, the way a real team would split it:

| Folder | What it is | Stack |
| --- | --- | --- |
| [`sales-ops-api`](sales-ops-api) | REST Web API with clean architecture | C#, ASP.NET Core 10, EF Core, xUnit, Swagger |
| [`sales-ops-portal`](sales-ops-portal) | Accessible web app (WCAG 2.2 AA) that uses the API | Angular 22, TypeScript, SCSS, Vitest, Playwright, axe-core |
| [`ssrs-reports`](ssrs-reports) | Paginated business reports on the same data | SQL Server, T-SQL stored procedures, SSRS (.rdl) |

All three share one data model and one sample dataset, so the dashboard in the app, the API and the SSRS reports show the same numbers (for example $1,359,129 total revenue).

![Dashboard](sales-ops-portal/docs/screenshots/dashboard.png)

```
 Angular portal  ──HTTP/JSON──►  ASP.NET Core Web API  ──EF Core──►  SQLite (demo) or SQL Server
                                                                            ▲
                               SSRS reports ──stored procedures (rpt.*)─────┘
```

## Run everything locally

Prerequisites: .NET 10 SDK, Node.js 22+, and (for the reports) SQL Server 2016+ with Reporting Services.

```bash
# 1. API on http://localhost:5080 (creates and seeds a SQLite database on first run)
cd sales-ops-api
dotnet run --project src/SalesOps.Api --launch-profile http

# 2. In a second terminal: the Angular app on http://localhost:4200
cd sales-ops-portal
npm install
npm start
```

Swagger UI: http://localhost:5080/swagger. For the reports, see [ssrs-reports/README.md](ssrs-reports/README.md).

## Tests

| Project | Command | What it covers |
| --- | --- | --- |
| API | `dotnet test` (in `sales-ops-api`) | 19 tests: business rules (unit) and every endpoint (integration, in-memory server) |
| Portal | `npm test` | Unit tests for components and the HTTP error interceptor |
| Portal | `npm run e2e` | 17 Playwright tests: axe-core WCAG scans of every page in light and dark mode, keyboard flows |

`hello.py` is an earlier Python hello-world script (`python hello.py`).
