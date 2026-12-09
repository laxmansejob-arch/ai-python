# SalesOps Portal (Angular, WCAG 2.2 AA)

An accessible sales dashboard built with **Angular 22**. It shows KPIs and charts, lets you search,
sort and page through orders, update an order's status, and add, edit and delete customers.
Data comes from the [SalesOps Web API](../sales-ops-api) (ASP.NET Core).

| Light | Dark |
| --- | --- |
| ![Dashboard, light theme](docs/screenshots/dashboard.png) | ![Dashboard, dark theme](docs/screenshots/dashboard-dark.png) |

| Orders | Order detail |
| --- | --- |
| ![Orders list](docs/screenshots/orders.png) | ![Order detail](docs/screenshots/order-detail.png) |

| Customers | Form validation |
| --- | --- |
| ![Customers](docs/screenshots/customers.png) | ![Form with error summary](docs/screenshots/customer-form-errors.png) |

## Highlights

- **Modern Angular**: standalone components, signals, `rxResource` for data loading, zoneless change detection, lazy-loaded routes, functional HTTP interceptor, route parameters bound to component inputs.
- **Reactive forms** with an accessible error summary and server-side validation errors shown next to the right field.
- **Feature-based folders**, one `ApiService` for all HTTP calls, small reusable components.
- **Accessibility first**: WCAG 2.2 AA, checked automatically with axe-core on every page in both themes.
- **Light and dark themes** built with CSS custom properties, following the OS setting by default.
- **Responsive** down to 320 px wide, no UI framework needed.

## Project structure

```
src/app/
  core/                  App-wide services and types
    api.service.ts         Every call to the Web API
    error.interceptor.ts   Turns HTTP errors into one ApiError shape
    announcer.service.ts   Screen reader announcements (aria-live)
    page-title.strategy.ts Unique page titles
    theme.service.ts       Light / dark theme
    models.ts              TypeScript types for the API's JSON
  shared/                Reusable UI pieces
    bar-chart.ts           SVG chart with a data table alternative
    pagination.ts          Accessible pager
    status-badge.ts        Status shown with text and shape, not colour alone
    load-state.ts          Loading and error messages
  features/              One folder per screen, each lazy-loaded
    dashboard/  orders/  customers/  accessibility/  not-found/
```

### How to explain it in an interview

1. **Data flow.** A page keeps its filters in a `signal`. `rxResource` watches that signal and calls `ApiService` whenever it changes, exposing `value()`, `isLoading()` and `error()` to the template. No manual subscriptions to clean up.
2. **Separation of concerns.** Components never build URLs. `ApiService` owns HTTP, the interceptor owns error handling, and shared components own repeated UI.
3. **Performance.** Every feature is a lazy-loaded route. The first load is about 84 kB gzipped.
4. **Accessibility.** See the checklist below. It is also tested automatically, so it cannot silently regress.

## Accessibility (WCAG 2.2 AA)

| WCAG criterion | How the app meets it |
| --- | --- |
| 1.1.1 Non-text content | The chart is hidden from screen readers and the same data is offered in a real table. Icons are `aria-hidden`. |
| 1.3.1 Info and relationships | Landmarks (`header`, `nav`, `main`, `footer`), one `h1` per page, table headers with `scope`, `fieldset`/`legend` for radio groups, labels on every input. |
| 1.3.5 Identify input purpose | `autocomplete="organization"` and `autocomplete="email"` on the customer form. |
| 1.4.1 Use of colour | Status badges use text and a different shape. The active nav link has an underline bar. |
| 1.4.3 / 1.4.11 Contrast | All text is at least 4.5:1 and all control borders at least 3:1, in both themes. |
| 1.4.10 Reflow | Layouts become a single column at 320 px. Wide tables scroll inside their own container. |
| 2.1.1 Keyboard | Everything works with the keyboard. The delete confirmation uses the native `<dialog>`, which traps focus and closes on Escape. |
| 2.4.1 Bypass blocks | "Skip to main content" is the first tab stop. |
| 2.4.2 Page titled | Each route sets a unique title, such as "Orders \| SalesOps Portal". |
| 2.4.3 Focus order | After navigation, focus moves to the new page's `h1`. After paging, focus moves to the results heading. |
| 2.4.7 / 2.4.11 Focus visible, not obscured | 3 px high-contrast focus ring. `scroll-padding-top` keeps focused items out from under the sticky header. |
| 2.5.8 Target size (new in 2.2) | Buttons, links and inputs are at least 44 px tall. |
| 3.2.2 On input | Filters apply when you press "Apply filters", never while you type. |
| 3.3.1 / 3.3.3 Errors | An error summary gets focus and links to each field. Each field shows its own error, linked with `aria-describedby` and marked `aria-invalid`. |
| 4.1.2 Name, role, value | Sortable headers are buttons with `aria-sort`. The current page uses `aria-current`. The theme toggle uses `aria-pressed`. |
| 4.1.3 Status messages | Result counts, saves and page changes are announced through an `aria-live` region. |

Also supported: `prefers-reduced-motion`, Windows high contrast (`forced-colors`) and 200% text zoom.
An accessibility statement page is at `/accessibility`.

## Run

Start the API first (see [../sales-ops-api](../sales-ops-api)), then:

```bash
npm install
npm start          # http://localhost:4200, /api is proxied to http://localhost:5080
```

## Test

```bash
npm test           # unit tests (Vitest)
npx playwright install chromium   # once
npm run e2e        # starts the API and the app, then runs axe-core and keyboard tests
```

`npm run e2e` runs 17 tests: an axe-core scan of six pages in light and dark mode (WCAG 2.0, 2.1 and 2.2 A/AA rules), plus keyboard checks for the skip link, focus after navigation, sortable columns, status updates and the form error summary.

## Build

```bash
npm run build      # production build in dist/
```
