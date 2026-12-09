import { Component, computed, input } from '@angular/core';

export interface ChartPoint {
  label: string;
  /** Full label for the data table and screen readers, e.g. "November 2026". */
  longLabel?: string;
  value: number;
}

/**
 * Simple SVG bar chart. The picture is hidden from screen readers and the same numbers
 * are offered in a real <table> right below it (WCAG 1.1.1 Non-text Content).
 */
@Component({
  selector: 'app-bar-chart',
  template: `
    <figure>
      <figcaption>
        <h2>{{ heading() }}</h2>
        @if (summary()) {
          <p class="summary">{{ summary() }}</p>
        }
      </figcaption>

      <div class="chart" aria-hidden="true">
        <svg [attr.viewBox]="'0 0 ' + width + ' ' + height" preserveAspectRatio="none">
          @for (tick of ticks(); track tick.y) {
            <line class="grid" x1="0" [attr.x2]="width" [attr.y1]="tick.y" [attr.y2]="tick.y" />
          }
          @for (bar of bars(); track bar.label) {
            <rect [attr.x]="bar.x" [attr.y]="bar.y" [attr.width]="bar.w" [attr.height]="bar.h" rx="3">
              <title>{{ bar.longLabel }}: {{ format()(bar.value) }}</title>
            </rect>
          }
        </svg>
        <div class="labels">
          @for (bar of bars(); track bar.label) {
            <span>{{ bar.label }}</span>
          }
        </div>
        <div class="y-labels">
          @for (tick of ticks(); track tick.y) {
            <span [style.top.%]="(tick.y / height) * 100">{{ tick.text }}</span>
          }
        </div>
      </div>

      <details>
        <summary>Show data as a table</summary>
        <div class="table-wrap">
          <table>
            <caption class="visually-hidden">{{ heading() }}</caption>
            <thead>
              <tr><th scope="col">{{ labelHeader() }}</th><th scope="col" class="num">{{ valueHeader() }}</th></tr>
            </thead>
            <tbody>
              @for (point of data(); track point.label) {
                <tr><th scope="row">{{ point.longLabel ?? point.label }}</th><td class="num">{{ format()(point.value) }}</td></tr>
              }
            </tbody>
          </table>
        </div>
      </details>
    </figure>
  `,
  styles: `
    figure { margin: 0; }
    .summary { color: var(--text-muted); }
    .chart { position: relative; padding-left: 3.5rem; }
    svg { width: 100%; height: 220px; display: block; }
    rect { fill: var(--chart-1); }
    .grid { stroke: var(--border); stroke-width: 1; vector-effect: non-scaling-stroke; }
    .labels { display: flex; font-size: 0.75rem; color: var(--text-muted); margin-top: 0.25rem; }
    .labels span { flex: 1; text-align: center; overflow: hidden; white-space: nowrap; }
    .y-labels { position: absolute; left: 0; top: 0; height: 220px; width: 3.25rem; }
    .y-labels span { position: absolute; right: 0.25rem; transform: translateY(-50%); font-size: 0.75rem; color: var(--text-muted); }
    details { margin-top: 1rem; }
    summary { cursor: pointer; font-weight: 600; color: var(--primary); min-height: 44px; display: flex; align-items: center; }
    @media (max-width: 640px) { .labels span:not(:nth-child(3n + 1)) { visibility: hidden; } }
  `,
})
export class BarChart {
  readonly heading = input.required<string>();
  readonly summary = input('');
  readonly data = input.required<ChartPoint[]>();
  readonly labelHeader = input('Label');
  readonly valueHeader = input('Value');
  readonly format = input<(v: number) => string>((v) => v.toLocaleString());
  readonly axisFormat = input<(v: number) => string>((v) => v.toLocaleString());

  protected readonly width = 600;
  protected readonly height = 220;

  private readonly max = computed(() => {
    const top = Math.max(1, ...this.data().map((d) => d.value));
    const step = 10 ** Math.floor(Math.log10(top));
    return Math.ceil(top / step) * step;
  });

  protected readonly ticks = computed(() =>
    [0, 0.25, 0.5, 0.75, 1].map((f) => ({
      y: this.height - f * (this.height - 10),
      text: this.axisFormat()(this.max() * f),
    })),
  );

  protected readonly bars = computed(() => {
    const data = this.data();
    const slot = this.width / Math.max(1, data.length);
    return data.map((d, i) => {
      const h = (d.value / this.max()) * (this.height - 10);
      return {
        label: d.label,
        longLabel: d.longLabel ?? d.label,
        value: d.value,
        x: i * slot + slot * 0.15,
        w: slot * 0.7,
        y: this.height - h,
        h,
      };
    });
  });
}
