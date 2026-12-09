import { Component, computed, input, output } from '@angular/core';

/** Accessible pager: a labelled <nav>, real buttons, and aria-current on the current page. */
@Component({
  selector: 'app-pagination',
  template: `
    @if (totalPages() > 1) {
      <nav [attr.aria-label]="label()" class="pager">
        <button type="button" class="btn" [disabled]="page() === 1" (click)="pageChange.emit(page() - 1)">
          <span aria-hidden="true">&larr;</span> Previous
        </button>
        <ul>
          @for (p of pages(); track $index) {
            <li>
              @if (p === null) {
                <span class="gap" aria-hidden="true">&hellip;</span>
              } @else {
                <button
                  type="button"
                  class="btn page"
                  [class.current]="p === page()"
                  [attr.aria-current]="p === page() ? 'page' : null"
                  [attr.aria-label]="'Page ' + p"
                  (click)="pageChange.emit(p)"
                >{{ p }}</button>
              }
            </li>
          }
        </ul>
        <button type="button" class="btn" [disabled]="page() === totalPages()" (click)="pageChange.emit(page() + 1)">
          Next <span aria-hidden="true">&rarr;</span>
        </button>
      </nav>
    }
  `,
  styles: `
    .pager { display: flex; flex-wrap: wrap; align-items: center; justify-content: center; gap: 0.5rem; margin-top: 1rem; }
    ul { display: flex; flex-wrap: wrap; gap: 0.25rem; list-style: none; margin: 0; padding: 0; }
    .page { padding: 0.5rem; }
    .current { background: var(--primary); border-color: var(--primary); color: var(--on-primary); }
    .current:hover { background: var(--primary-hover); color: var(--on-primary); }
    .gap { display: inline-flex; min-width: 2rem; justify-content: center; color: var(--text-muted); }
  `,
})
export class Pagination {
  readonly page = input.required<number>();
  readonly totalPages = input.required<number>();
  readonly label = input('Pagination');
  readonly pageChange = output<number>();

  /** Page numbers to show, with null marking a gap: 1 … 4 5 6 … 20 */
  protected readonly pages = computed(() => {
    const total = this.totalPages();
    const current = this.page();
    const wanted = new Set([1, total, current - 1, current, current + 1].filter((p) => p >= 1 && p <= total));
    const sorted = [...wanted].sort((a, b) => a - b);
    const result: (number | null)[] = [];
    sorted.forEach((p, i) => {
      if (i > 0 && p - sorted[i - 1] > 1) result.push(null);
      result.push(p);
    });
    return result;
  });
}
