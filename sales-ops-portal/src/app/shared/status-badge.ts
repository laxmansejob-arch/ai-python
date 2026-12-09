import { Component, input } from '@angular/core';
import { OrderStatus } from '../core/models';

/** Order status shown as text plus an icon shape, so colour is never the only cue (WCAG 1.4.1). */
@Component({
  selector: 'app-status-badge',
  template: `<span class="badge" [class]="'badge badge-' + status().toLowerCase()">
    <span class="dot" aria-hidden="true"></span>{{ status() }}
  </span>`,
  styles: `
    .badge {
      display: inline-flex;
      align-items: center;
      gap: 0.4rem;
      padding: 0.15rem 0.6rem;
      border-radius: 999px;
      font-size: 0.85rem;
      font-weight: 600;
      border: 1px solid currentColor;
      white-space: nowrap;
    }
    .dot { width: 0.5rem; height: 0.5rem; background: currentColor; }
    .badge-pending { color: var(--warning); background: var(--warning-bg); }
    .badge-pending .dot { border-radius: 0; transform: rotate(45deg); }
    .badge-processing { color: var(--info); background: var(--info-bg); }
    .badge-processing .dot { border-radius: 2px; }
    .badge-shipped { color: var(--info); background: var(--info-bg); }
    .badge-shipped .dot { clip-path: polygon(0 0, 100% 50%, 0 100%); }
    .badge-delivered { color: var(--success); background: var(--success-bg); }
    .badge-delivered .dot { border-radius: 50%; }
    .badge-cancelled { color: var(--neutral); background: var(--neutral-bg); text-decoration: line-through; }
    .badge-cancelled .dot { height: 2px; }
  `,
})
export class StatusBadge {
  readonly status = input.required<OrderStatus>();
}
