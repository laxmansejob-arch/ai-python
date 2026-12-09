import { DatePipe } from '@angular/common';
import { Component, computed, effect, inject, input, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AnnouncerService } from '../../core/announcer.service';
import { ApiService } from '../../core/api.service';
import { formatMoney } from '../../core/format';
import { ORDER_STATUSES, OrderQuery, OrderStatus, REGIONS } from '../../core/models';
import { LoadState } from '../../shared/load-state';
import { Pagination } from '../../shared/pagination';
import { StatusBadge } from '../../shared/status-badge';

type SortColumn = 'date' | 'customer' | 'total';

@Component({
  selector: 'app-orders-page',
  imports: [ReactiveFormsModule, RouterLink, DatePipe, StatusBadge, Pagination, LoadState],
  templateUrl: './orders-page.html',
  styleUrl: './orders-page.scss',
})
export class OrdersPage {
  private readonly api = inject(ApiService);
  private readonly announcer = inject(AnnouncerService);

  /** Optional ?status= in the URL, e.g. a link from the dashboard. */
  readonly status = input<string>();

  protected readonly statuses = ORDER_STATUSES;
  protected readonly regions = REGIONS;
  protected readonly money = formatMoney;

  protected readonly filters = inject(FormBuilder).nonNullable.group({
    search: '',
    status: '' as OrderStatus | '',
    region: '',
    from: '',
    to: '',
  });

  protected readonly query = signal<OrderQuery>({ sort: '-date', page: 1, pageSize: 10 });

  protected readonly orders = rxResource({
    params: () => this.query(),
    stream: ({ params }) => this.api.searchOrders(params),
  });

  protected readonly rangeText = computed(() => {
    const r = this.orders.value();
    if (!r) return '';
    if (r.totalCount === 0) return 'No orders match these filters.';
    const first = (r.page - 1) * r.pageSize + 1;
    const last = first + r.items.length - 1;
    return `Showing ${first} to ${last} of ${r.totalCount.toLocaleString()} orders`;
  });

  constructor() {
    // Apply ?status= from the URL once it is known.
    effect(() => {
      const status = this.status();
      if (status && ORDER_STATUSES.includes(status as OrderStatus)) {
        this.filters.patchValue({ status: status as OrderStatus });
        this.query.update((q) => ({ ...q, status: status as OrderStatus, page: 1 }));
      }
    });

    // Tell screen reader users how many results came back after each search.
    effect(() => {
      const text = this.rangeText();
      if (text && !this.orders.isLoading()) this.announcer.announce(text);
    });
  }

  /** Filters apply on submit, not on every keystroke, so focus and context never change unexpectedly (WCAG 3.2.2). */
  protected applyFilters(): void {
    this.query.update((q) => ({ ...q, ...this.filters.getRawValue(), page: 1 }));
  }

  protected resetFilters(): void {
    this.filters.reset();
    this.applyFilters();
  }

  protected sortBy(column: SortColumn): void {
    this.query.update((q) => {
      const ascending = q.sort === column;
      return { ...q, sort: ascending ? `-${column}` : column, page: 1 };
    });
  }

  protected ariaSort(column: SortColumn): 'ascending' | 'descending' | null {
    const sort = this.query().sort;
    if (sort === column) return 'ascending';
    if (sort === `-${column}`) return 'descending';
    return null;
  }

  protected goToPage(page: number): void {
    this.query.update((q) => ({ ...q, page }));
    document.getElementById('results-heading')?.focus();
  }
}
