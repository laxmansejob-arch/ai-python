import { Component, input } from '@angular/core';
import { ApiError } from '../core/models';

/** Shared loading and error messages, announced politely / assertively to screen readers. */
@Component({
  selector: 'app-load-state',
  template: `
    @if (error()) {
      <div class="alert alert-error" role="alert">
        <strong>Could not load {{ what() }}.</strong>
        <p>{{ asApiError(error())?.message ?? 'Please try again.' }}</p>
      </div>
    } @else if (loading()) {
      <p class="loading" role="status">
        <span class="spinner" aria-hidden="true"></span> Loading {{ what() }}&hellip;
      </p>
    }
  `,
  styles: `
    .loading { display: flex; align-items: center; gap: 0.5rem; color: var(--text-muted); }
    .spinner { width: 1rem; height: 1rem; border: 2px solid var(--border); border-top-color: var(--primary); border-radius: 50%; animation: spin 0.8s linear infinite; }
    @keyframes spin { to { transform: rotate(360deg); } }
  `,
})
export class LoadState {
  readonly loading = input(false);
  readonly error = input<unknown>(undefined);
  readonly what = input('data');

  protected asApiError(e: unknown): ApiError | undefined {
    return e as ApiError | undefined;
  }
}
