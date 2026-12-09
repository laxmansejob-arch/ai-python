// TypeScript shapes of the JSON returned by the SalesOps Web API.

export type OrderStatus = 'Pending' | 'Processing' | 'Shipped' | 'Delivered' | 'Cancelled';

export const ORDER_STATUSES: OrderStatus[] = ['Pending', 'Processing', 'Shipped', 'Delivered', 'Cancelled'];
export const REGIONS = ['North', 'South', 'East', 'West', 'Central'];
export const SEGMENTS = ['Consumer', 'Small Business', 'Enterprise'];

/** Same workflow rule as the API, used to offer only valid choices in the UI. */
export const NEXT_STATUSES: Record<OrderStatus, OrderStatus[]> = {
  Pending: ['Processing', 'Cancelled'],
  Processing: ['Shipped', 'Cancelled'],
  Shipped: ['Delivered'],
  Delivered: [],
  Cancelled: [],
};

export interface PagedResult<T> {
  items: T[];
  page: number;
  pageSize: number;
  totalCount: number;
  totalPages: number;
}

export interface OrderSummary {
  id: number;
  orderDate: string;
  status: OrderStatus;
  total: number;
  customerId: number;
  customerName: string;
  region: string;
  itemCount: number;
}

export interface OrderItem {
  productId: number;
  productName: string;
  category: string;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
}

export interface OrderDetail extends Omit<OrderSummary, 'itemCount'> {
  customerEmail: string;
  items: OrderItem[];
}

export interface OrderQuery {
  search?: string;
  status?: OrderStatus | '';
  region?: string;
  from?: string;
  to?: string;
  sort: string;
  page: number;
  pageSize: number;
}

export interface Customer {
  id: number;
  name: string;
  email: string;
  region: string;
  segment: string;
  createdAt: string;
  orderCount: number;
  lifetimeValue: number;
}

export interface CustomerQuery {
  search?: string;
  region?: string;
  segment?: string;
  page: number;
  pageSize: number;
}

export type SaveCustomer = Pick<Customer, 'name' | 'email' | 'region' | 'segment'>;

export interface Dashboard {
  totalRevenue: number;
  totalOrders: number;
  averageOrderValue: number;
  activeCustomers: number;
  revenueByMonth: { year: number; month: number; revenue: number; orders: number }[];
  revenueByRegion: { region: string; revenue: number; orders: number }[];
  ordersByStatus: { status: OrderStatus; count: number }[];
  topProducts: { product: string; category: string; units: number; revenue: number }[];
}

/** Error shape after the HTTP interceptor has read the API's problem details. */
export interface ApiError {
  status: number;
  message: string;
  fieldErrors: Record<string, string[]>;
}
