import { Routes } from '@angular/router';

// Each feature is lazy-loaded, so the first page only downloads what it needs.
export const routes: Routes = [
  { path: '', pathMatch: 'full', redirectTo: 'dashboard' },
  {
    path: 'dashboard',
    title: 'Dashboard',
    loadComponent: () => import('./features/dashboard/dashboard-page').then((m) => m.DashboardPage),
  },
  {
    path: 'orders',
    title: 'Orders',
    loadComponent: () => import('./features/orders/orders-page').then((m) => m.OrdersPage),
  },
  {
    path: 'orders/:id',
    title: 'Order details',
    loadComponent: () => import('./features/orders/order-detail-page').then((m) => m.OrderDetailPage),
  },
  {
    path: 'customers',
    title: 'Customers',
    loadComponent: () => import('./features/customers/customers-page').then((m) => m.CustomersPage),
  },
  {
    path: 'customers/new',
    title: 'Add customer',
    loadComponent: () => import('./features/customers/customer-form-page').then((m) => m.CustomerFormPage),
  },
  {
    path: 'customers/:id/edit',
    title: 'Edit customer',
    loadComponent: () => import('./features/customers/customer-form-page').then((m) => m.CustomerFormPage),
  },
  {
    path: 'accessibility',
    title: 'Accessibility statement',
    loadComponent: () =>
      import('./features/accessibility/accessibility-page').then((m) => m.AccessibilityPage),
  },
  {
    path: '**',
    title: 'Page not found',
    loadComponent: () => import('./features/not-found/not-found-page').then((m) => m.NotFoundPage),
  },
];
