import { DatePipe } from '@angular/common';
import { Component, computed, inject, input, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AnnouncerService } from '../../core/announcer.service';
import { ApiService } from '../../core/api.service';
import { formatMoney } from '../../core/format';
import { ApiError, NEXT_STATUSES, OrderStatus } from '../../core/models';
import { LoadState } from '../../shared/load-state';
import { StatusBadge } from '../../shared/status-badge';

@Component({
  selector: 'app-order-detail-page',
  imports: [RouterLink, DatePipe, FormsModule, StatusBadge, LoadState],
  templateUrl: './order-detail-page.html',
  styles: `
    .summary { display: grid; grid-template-columns: repeat(auto-fit, minmax(180px, 1fr)); gap: 1rem; margin: 0 0 1.5rem; }
    .summary dt { color: var(--text-muted); font-weight: 600; font-size: 0.9rem; }
    .summary dd { margin: 0.25rem 0 0; font-weight: 600; overflow-wrap: anywhere; }
    .back { display: inline-flex; min-height: 44px; align-items: center; margin-bottom: 0.5rem; }
    .layout { display: grid; grid-template-columns: 2fr 1fr; gap: 1rem; align-items: start; }
    @media (max-width: 800px) { .layout { grid-template-columns: 1fr; } }
    .status-form { display: grid; gap: 1rem; }
    tfoot th, tfoot td { font-weight: 700; border-top: 2px solid var(--border); }
  `,
})
export class OrderDetailPage {
  private readonly api = inject(ApiService);
  private readonly announcer = inject(AnnouncerService);

  /** Bound from the :id route parameter. */
  readonly id = input.required<string>();

  protected readonly order = rxResource({
    params: () => Number(this.id()),
    stream: ({ params }) => this.api.getOrder(params),
  });

  protected readonly money = formatMoney;
  protected readonly nextStatuses = computed(() => {
    const o = this.order.value();
    return o ? NEXT_STATUSES[o.status] : [];
  });

  protected newStatus: OrderStatus | '' = '';
  protected readonly saving = signal(false);
  protected readonly message = signal<{ kind: 'success' | 'error'; text: string } | null>(null);

  protected updateStatus(): void {
    const order = this.order.value();
    if (!order || !this.newStatus) return;
    this.saving.set(true);
    this.message.set(null);
    this.api.updateOrderStatus(order.id, this.newStatus).subscribe({
      next: (updated) => {
        this.order.set(updated);
        this.newStatus = '';
        this.saving.set(false);
        const text = `Order #${updated.id} is now ${updated.status}.`;
        this.message.set({ kind: 'success', text });
        this.announcer.announce(text);
      },
      error: (e: ApiError) => {
        this.saving.set(false);
        this.message.set({ kind: 'error', text: e.message });
      },
    });
  }
}
