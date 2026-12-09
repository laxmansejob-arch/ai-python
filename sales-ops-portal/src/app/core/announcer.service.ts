import { Injectable, signal } from '@angular/core';

/**
 * Speaks short status messages to screen reader users through an aria-live
 * region in the app shell (WCAG 4.1.3 Status Messages), e.g. "Customer saved".
 */
@Injectable({ providedIn: 'root' })
export class AnnouncerService {
  readonly message = signal('');

  announce(text: string): void {
    // Clear first so the same text read twice is still announced.
    this.message.set('');
    setTimeout(() => this.message.set(text), 50);
  }
}
