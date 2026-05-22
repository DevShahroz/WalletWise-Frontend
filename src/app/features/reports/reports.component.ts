import { ChangeDetectionStrategy, Component, inject, OnInit, signal } from '@angular/core';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration } from 'chart.js';
import { ReportsService } from '../../core/services/reports.service';
import { CurrencyRsPipe } from '../../shared/pipes/currency-rs.pipe';

@Component({
  selector: 'app-reports',
  standalone: true,
  imports: [BaseChartDirective, CurrencyRsPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mx-auto max-w-6xl space-y-6">
      <h1 class="text-2xl font-bold">Reports</h1>
      <div class="flex gap-2">
        <input type="month" class="rounded-xl border px-3 py-2 dark:bg-slate-900" [value]="period()" (change)="onPeriod($event)" />
      </div>
      <div class="grid gap-4 sm:grid-cols-3">
        <div class="rounded-2xl border bg-white p-4 dark:bg-slate-900">
          <p class="text-sm text-slate-500">Income</p>
          <p class="text-xl font-bold tabular-nums text-[#1D9E75]">{{ summary()?.income | currencyRs }}</p>
        </div>
        <div class="rounded-2xl border bg-white p-4 dark:bg-slate-900">
          <p class="text-sm text-slate-500">Expenses</p>
          <p class="text-xl font-bold tabular-nums text-[#E24B4A]">{{ summary()?.expenses | currencyRs }}</p>
        </div>
        <div class="rounded-2xl border bg-white p-4 dark:bg-slate-900">
          <p class="text-sm text-slate-500">Net</p>
          <p class="text-xl font-bold tabular-nums">{{ summary()?.net | currencyRs }}</p>
        </div>
      </div>
      <div class="rounded-2xl border bg-white p-4 dark:bg-slate-900">
        <canvas baseChart [data]="barData()" [options]="{ responsive: true }" type="bar"></canvas>
      </div>
      <div class="rounded-2xl border bg-white p-4 dark:bg-slate-900">
        <canvas baseChart [data]="doughnutData()" [options]="{ responsive: true }" type="doughnut"></canvas>
      </div>
      <div class="flex gap-2">
        <button type="button" class="rounded-xl bg-[#1D9E75] px-4 py-2 text-white" (click)="exportCsv()">Export CSV</button>
      </div>
    </div>
  `
})
export class ReportsComponent implements OnInit {
  private reports = inject(ReportsService);
  period = signal(new Date().toISOString().slice(0, 7));
  summary = signal<{ income: number; expenses: number; net: number } | null>(null);
  barData = signal<ChartConfiguration['data']>({ labels: [], datasets: [] });
  doughnutData = signal<ChartConfiguration['data']>({ labels: [], datasets: [] });

  ngOnInit() {
    void this.load();
  }

  onPeriod(ev: Event) {
    this.period.set((ev.target as HTMLInputElement).value);
    void this.load();
  }

  async load() {
    const [y, m] = this.period().split('-').map(Number);
    const summary = await this.reports.monthlySummary(y, m);
    this.summary.set(summary as { income: number; expenses: number; net: number });
    const start = `${y}-${String(m).padStart(2, '0')}-01`;
    const end = new Date(y, m, 0).toISOString().slice(0, 10);
    const breakdown = (await this.reports.categoryBreakdown(start, end)) as { category: string; total: number }[];
    this.doughnutData.set({
      labels: breakdown.map((b) => b.category),
      datasets: [{ data: breakdown.map((b) => b.total), backgroundColor: ['#1D9E75', '#7F77DD', '#E24B4A', '#f59e0b'] }]
    });
    const series = (await this.reports.incomeVsExpense('month', 6)) as { period: string; income: number; expense: number }[];
    this.barData.set({
      labels: series.map((s) => s.period),
      datasets: [
        { label: 'Income', data: series.map((s) => s.income), backgroundColor: '#1D9E75' },
        { label: 'Expense', data: series.map((s) => s.expense), backgroundColor: '#E24B4A' }
      ]
    });
  }

  async exportCsv() {
    const [y, m] = this.period().split('-').map(Number);
    const start = `${y}-${String(m).padStart(2, '0')}-01`;
    const end = new Date(y, m, 0).toISOString().slice(0, 10);
    const csv = await this.reports.exportData('csv', start, end);
    const blob = new Blob([String(csv)], { type: 'text/csv' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'walletwise-export.csv';
    a.click();
  }
}
