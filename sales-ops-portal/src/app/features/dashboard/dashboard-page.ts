import { Component, computed, inject, signal } from '@angular/core';
import { rxResource } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import { ApiService } from '../../core/api.service';
import { formatCompactMoney, formatMoney, monthName } from '../../core/format';
import { BarChart, ChartPoint } from '../../shared/bar-chart';
import { LoadState } from '../../shared/load-state';
import { StatusBadge } from '../../shared/status-badge';

interface Period {
  label: string;
  from?: string;
  to?: string;
}

@Component({
  selector: 'app-dashboard-page',
  imports: [BarChart, LoadState, StatusBadge, RouterLink],
  templateUrl: './dashboard-page.html',
  styleUrl: './dashboard-page.scss',
})
export class DashboardPage {
  private readonly api = inject(ApiService);

  protected readonly periods: Period[] = [
    { label: 'All time' },
    { label: '2026', from: '2026-01-01', to: '2026-12-31' },
    { label: '2025', from: '2025-01-01', to: '2025-12-31' },
  ];
  protected readonly period = signal<Period>(this.periods[0]);

  // rxResource re-runs the request whenever period() changes and exposes value / isLoading / error.
  protected readonly dashboard = rxResource({
    params: () => ({ from: this.period().from, to: this.period().to }),
    stream: ({ params }) => this.api.getDashboard(params),
  });

  protected readonly money = formatMoney;
  protected readonly compactMoney = formatCompactMoney;

  protected readonly monthly = computed<ChartPoint[]>(() =>
    (this.dashboard.value()?.revenueByMonth ?? []).map((m) => ({
      label: monthName(m.year, m.month),
      longLabel: monthName(m.year, m.month, 'long'),
      value: m.revenue,
    })),
  );

  protected readonly chartSummary = computed(() => {
    const months = this.dashboard.value()?.revenueByMonth ?? [];
    if (!months.length) return '';
    const best = months.reduce((a, b) => (b.revenue > a.revenue ? b : a));
    return `Best month: ${monthName(best.year, best.month, 'long')} with ${formatMoney(best.revenue)}.`;
  });

  protected readonly maxRegion = computed(() =>
    Math.max(1, ...(this.dashboard.value()?.revenueByRegion ?? []).map((r) => r.revenue)),
  );

  protected selectPeriod(label: string): void {
    this.period.set(this.periods.find((p) => p.label === label) ?? this.periods[0]);
  }
}
