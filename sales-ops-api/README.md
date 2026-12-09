# SalesOps Web API

A REST API in **C# / ASP.NET Core 10** for customers, products and orders. It powers the
[SalesOps Portal](../sales-ops-portal) Angular app and reads the same database as the
[SSRS reports](../ssrs-reports).

![Swagger UI](docs/swagger.png)

## Highlights

- **Clean (layered) architecture** with three projects and one-way dependencies.
- **Repository pattern** and **dependency injection**, so business rules never touch EF Core directly.
- **Thin controllers**: they only call a service and return the result.
- **Validation** with data annotations, returned as standard `400` problem details with field errors.
- **One global exception handler** that maps errors to RFC 7807 problem details (`404`, `409`, `500`).
- **Paging, filtering and sorting** done in the database, not in memory.
- **OpenAPI document** (`/openapi/v1.json`) with **Swagger UI** (`/swagger`), a **health check** (`/health`) and **CORS** for the Angular app.
- **SQLite for zero-setup demos, SQL Server for real use**: one setting switches them.
- **19 automated tests**: unit tests for the order workflow and integration tests that start the real API in memory.
- **Dockerfile** for container deployment.

## Architecture

```
SalesOps.Api             Controllers, Program.cs, exception handler      (depends on Core + Infrastructure)
   │
SalesOps.Core            Entities, DTOs, interfaces, services (rules)     (depends on nothing)
   ▲
SalesOps.Infrastructure  EF Core DbContext, repositories, seed data      (implements Core interfaces)
```

A request flows like this:

```
HTTP GET /api/orders?status=Pending
  → OrdersController.Search        (model binding + validation)
  → IOrderService.SearchAsync      (business rules)
  → IOrderRepository.SearchAsync   (EF Core LINQ → SQL)
  ← PagedResult<OrderSummaryDto>   (JSON)
```

### How to explain it in an interview

1. **Why three projects?** Core holds the business rules and has no outside dependencies. Infrastructure is the only place that knows about the database. If we moved from SQL Server to something else, only Infrastructure changes.
2. **Why the repository pattern?** Services depend on interfaces such as `IOrderRepository`. That keeps queries in one place and lets the unit tests use a tiny fake repository instead of a database (see `OrderServiceTests`).
3. **Where are the business rules?** In services. Example: `OrderService` only allows Pending → Processing → Shipped → Delivered (or Cancelled early). An invalid move throws `ConflictException`, which the global handler turns into `409 Conflict`.
4. **How are errors handled?** Controllers have no try/catch. `ApiExceptionHandler` converts `NotFoundException` to 404 and `ConflictException` to 409 in the standard problem details format. Validation errors become 400 automatically because of `[ApiController]`.
5. **How is it tested?** Unit tests check rules in isolation. Integration tests use `WebApplicationFactory` to start the whole API with a throw-away SQLite file and call real HTTP endpoints.

## Endpoints

| Method | URL | Description |
| --- | --- | --- |
| GET | `/api/dashboard?from=&to=` | KPIs, revenue by month and region, orders by status, top products |
| GET | `/api/orders?search=&status=&region=&from=&to=&sort=-date&page=1&pageSize=10` | Search orders. `sort`: `date`, `total`, `customer`, `-` for descending |
| GET | `/api/orders/{id}` | One order with its line items |
| PUT | `/api/orders/{id}/status` | Move an order to its next status, body `{ "status": "Shipped" }` |
| GET | `/api/customers?search=&region=&segment=&page=&pageSize=` | Search customers with order count and lifetime value |
| GET | `/api/customers/{id}` | One customer |
| POST | `/api/customers` | Create (`201`, `400` validation, `409` duplicate email) |
| PUT | `/api/customers/{id}` | Update |
| DELETE | `/api/customers/{id}` | Delete (`409` if the customer has orders) |
| GET | `/api/products`, `/api/lookups` | Reference data for drop-downs |
| GET | `/health` | Health check, including the database |

`SalesOps.Api.http` has ready-to-run requests for Visual Studio or VS Code (REST Client).

## Run

```bash
dotnet run --project src/SalesOps.Api --launch-profile http
# Swagger UI: http://localhost:5080/swagger
```

On first run the API creates `salesops.db` (SQLite) and fills it with the same sample data the SSRS package uses: 60 customers, 20 products, about 900 orders from June 2025 to November 2026.

### Use SQL Server instead

Create the database with the scripts in [`../ssrs-reports/database`](../ssrs-reports/database), then in `appsettings.json`:

```json
"DatabaseProvider": "SqlServer",
"ConnectionStrings": { "SqlServer": "Server=localhost;Database=SalesOps;Trusted_Connection=True;TrustServerCertificate=True" }
```

## Test

```bash
dotnet test
```

## Docker

```bash
docker build -t salesops-api .
docker run -p 8080:8080 salesops-api
```

## Notes

- The database is created with `EnsureCreated()` to keep the demo simple. A production version would use EF Core migrations.
- There is no authentication yet. The next step would be JWT bearer tokens with role-based policies on the write endpoints.
