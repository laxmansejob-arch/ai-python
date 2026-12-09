import { HttpClient, HttpParams } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import {
  Customer,
  CustomerQuery,
  Dashboard,
  OrderDetail,
  OrderQuery,
  OrderStatus,
  OrderSummary,
  PagedResult,
  SaveCustomer,
} from './models';

/** Builds query-string params, skipping empty values. */
function toParams(query: object): HttpParams {
  let params = new HttpParams();
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== null && value !== '') params = params.set(key, String(value));
  }
  return params;
}

/**
 * The only class that talks to the Web API. Components ask this service for data,
 * so the URL details live in one place and are easy to mock in tests.
 */
@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);
  private readonly base = '/api';

  getDashboard(range: { from?: string; to?: string } = {}): Observable<Dashboard> {
    return this.http.get<Dashboard>(`${this.base}/dashboard`, { params: toParams(range) });
  }

  searchOrders(query: OrderQuery): Observable<PagedResult<OrderSummary>> {
    return this.http.get<PagedResult<OrderSummary>>(`${this.base}/orders`, { params: toParams(query) });
  }

  getOrder(id: number): Observable<OrderDetail> {
    return this.http.get<OrderDetail>(`${this.base}/orders/${id}`);
  }

  updateOrderStatus(id: number, status: OrderStatus): Observable<OrderDetail> {
    return this.http.put<OrderDetail>(`${this.base}/orders/${id}/status`, { status });
  }

  searchCustomers(query: CustomerQuery): Observable<PagedResult<Customer>> {
    return this.http.get<PagedResult<Customer>>(`${this.base}/customers`, { params: toParams(query) });
  }

  getCustomer(id: number): Observable<Customer> {
    return this.http.get<Customer>(`${this.base}/customers/${id}`);
  }

  createCustomer(body: SaveCustomer): Observable<Customer> {
    return this.http.post<Customer>(`${this.base}/customers`, body);
  }

  updateCustomer(id: number, body: SaveCustomer): Observable<Customer> {
    return this.http.put<Customer>(`${this.base}/customers/${id}`, body);
  }

  deleteCustomer(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/customers/${id}`);
  }
}
