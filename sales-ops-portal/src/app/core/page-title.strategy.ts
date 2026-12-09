import { Injectable, inject } from '@angular/core';
import { Title } from '@angular/platform-browser';
import { RouterStateSnapshot, TitleStrategy } from '@angular/router';
import { AnnouncerService } from './announcer.service';

/**
 * WCAG 2.4.2 Page Titled: every route sets a unique document title,
 * and the new page name is announced to screen readers after navigation.
 */
@Injectable({ providedIn: 'root' })
export class PageTitleStrategy extends TitleStrategy {
  private readonly title = inject(Title);
  private readonly announcer = inject(AnnouncerService);

  override updateTitle(snapshot: RouterStateSnapshot): void {
    const pageTitle = this.buildTitle(snapshot);
    this.title.setTitle(pageTitle ? `${pageTitle} | SalesOps Portal` : 'SalesOps Portal');
    if (pageTitle) this.announcer.announce(`${pageTitle} page`);
  }
}
