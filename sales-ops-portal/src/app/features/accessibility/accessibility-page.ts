import { Component } from '@angular/core';

/** A short accessibility statement, as public-sector and enterprise sites publish. */
@Component({
  selector: 'app-accessibility-page',
  template: `
    <div class="page-header">
      <div>
        <h1>Accessibility statement</h1>
        <p>SalesOps Portal aims to meet WCAG 2.2 level AA.</p>
      </div>
    </div>

    <div class="card prose">
      <h2>What we did</h2>
      <ul>
        <li>A "Skip to main content" link, landmarks (header, nav, main, footer) and one <code>h1</code> per page.</li>
        <li>Every page has its own title, and focus moves to the page heading after navigation.</li>
        <li>Everything works with a keyboard, with a thick visible focus ring that the sticky header never hides.</li>
        <li>Text and controls meet AA contrast in both the light and the dark theme.</li>
        <li>Buttons and links are at least 44 by 44 pixels, above the 24 pixel minimum in WCAG 2.2.</li>
        <li>Order status uses words and shapes, never colour alone.</li>
        <li>Charts come with the same data as a table.</li>
        <li>Forms have visible labels, autocomplete hints, an error summary and errors linked to each field.</li>
        <li>Search results, saves and page changes are announced to screen readers.</li>
        <li>Sortable tables report their sort order with <code>aria-sort</code>.</li>
        <li>Animations stop when the system asks for reduced motion, and layouts reflow at 320 pixels wide and 400% zoom.</li>
      </ul>

      <h2>How it is tested</h2>
      <ul>
        <li>Automated axe-core checks on every page in light and dark mode, run with Playwright.</li>
        <li>Manual keyboard checks and screen reader checks with NVDA and VoiceOver.</li>
      </ul>

      <h2>Feedback</h2>
      <p>If something does not work for you, please open an issue in the project's GitHub repository.</p>
    </div>
  `,
  styles: `
    .prose { max-width: 48rem; }
    .prose li { margin-bottom: 0.4rem; }
    .prose h2:not(:first-child) { margin-top: 1.5rem; }
  `,
})
export class AccessibilityPage {}
