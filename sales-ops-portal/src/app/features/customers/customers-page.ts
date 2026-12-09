import { DatePipe } from '@angular/common';
import { Component, ElementRef, inject, signal, viewChild } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { FormBuilder, ReactiveFormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AnnouncerService } from '../../core/announcer.service';
import { ApiService } from '../../core/api.service';
import { formatMoney } from '../../core/format';
import { ApiError, Customer, CustomerQuery, REGIONS, SEGMENTS } from '../../core/models';
import { LoadState } from '../../shared/load-state';
import { Pagination } from '../../shared/pagination';

@Component({
  selector: 'app-customers-page',
  imports: [ReactiveFormsModule, RouterLink, DatePipe, Pagination, LoadState],
  templateUrl: './customers-page.html',
  styleUrl: './customers-page.scss',
})
export class CustomersPage {
  private readonly api = inject(ApiService);
  private readonly announcer = inject(AnnouncerService);

  protected readonly regions = REGIONS;
  protected readonly segments = SEGMENTS;
  protected readonly money = formatMoney;

  protected readonly filters = inject(FormBuilder).nonNullable.group({ search: '', region: '', segment: '' });
  protected readonly query = signal<CustomerQuery>({ page: 1, pageSize: 10 });

  protected readonly customers = rxResource({
    params: () => this.query(),
    stream: ({ params }) => this.api.searchCustomers(params),
  });

  // Delete confirmation uses the native <dialog> element: it traps focus,
  // closes on Escape and returns focus to the button that opened it.
  private readonly dialog = viewChild.required<ElementRef<HTMLDialogElement>>('confirmDialog');
  protected readonly toDelete = signal<Customer | null>(null);
  protected readonly notice = signal<{ kind: 'success' | 'error'; text: string } | null>(null);

  protected applyFilters(): void {
    this.query.set({ ...this.filters.getRawValue(), page: 1, pageSize: 10 });
  }

  protected resetFilters(): void {
    this.filters.reset();
    this.applyFilters();
  }

  protected goToPage(page: number): void {
    this.query.update((q) => ({ ...q, page }));
    document.getElementById('customers-results')?.focus();
  }

  protected askDelete(customer: Customer): void {
    this.toDelete.set(customer);
    this.dialog().nativeElement.showModal();
  }

  protected confirmDelete(): void {
    const customer = this.toDelete();
    this.dialog().nativeElement.close();
    if (!customer) return;
    this.api.deleteCustomer(customer.id).subscribe({
      next: () => {
        const text = `${customer.name} was deleted.`;
        this.notice.set({ kind: 'success', text });
        this.announcer.announce(text);
        this.customers.reload();
      },
      error: (e: ApiError) => this.notice.set({ kind: 'error', text: e.message }),
    });
  }
}
