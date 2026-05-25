import { ChangeDetectionStrategy, Component, inject, OnInit, signal } from '@angular/core';

import { BaseChartDirective } from 'ng2-charts';

import { ChartConfiguration } from 'chart.js';

import { CategoryService } from '../../core/services/category.service';
import { ReportsService } from '../../core/services/reports.service';
import { formatYearMonthLabel } from '../../core/utils/date.utils';
import { WalletStore } from '../../store/wallet.store';

import { CurrencyRsPipe } from '../../shared/pipes/currency-rs.pipe';

import { MobileHeaderComponent } from '../../shared/layout/mobile-header/mobile-header.component';

import { PageHeaderComponent } from '../../shared/layout/page-header/page-header.component';



@Component({

  selector: 'app-reports',

  standalone: true,

  imports: [BaseChartDirective, CurrencyRsPipe, MobileHeaderComponent, PageHeaderComponent],

  changeDetection: ChangeDetectionStrategy.OnPush,

  template: `

    <app-mobile-header title="Reports" [showBack]="true" />



    <div class="ww-page space-y-6 py-4 md:py-6 lg:py-8">

      <app-page-header title="Reports" subtitle="Monthly insights and exports" class="hidden lg:contents" />



      <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">

        <label class="ww-label mb-0" for="period">Period</label>

        <input

          id="period"

          type="month"

          class="ww-input max-w-full sm:max-w-xs"

          [value]="period()"

          (change)="onPeriod($event)"

        />

      </div>



      <div class="ww-stat-grid lg:grid-cols-3">
        <div class="ww-stat-card">
          <p class="text-[10px] font-semibold uppercase tracking-wide text-on-surface-variant">Income</p>
          <p class="mt-2 text-2xl font-bold tabular-nums text-custom-teal">{{ summary()?.income | currencyRs }}</p>
        </div>
        <div class="ww-stat-card">
          <p class="text-[10px] font-semibold uppercase tracking-wide text-on-surface-variant">Expenses</p>
          <p class="mt-2 text-2xl font-bold tabular-nums text-danger-500">{{ summary()?.expenses | currencyRs }}</p>
        </div>
        <div class="ww-stat-card sm:col-span-2 lg:col-span-1">
          <p class="text-[10px] font-semibold uppercase tracking-wide text-on-surface-variant">Net balance</p>
          <p class="mt-2 text-2xl font-bold tabular-nums text-on-surface dark:text-white">{{ summary()?.net | currencyRs }}</p>
        </div>
      </div>



      <div class="ww-card-padded">
        <h2 class="mb-4 font-semibold text-slate-900 dark:text-white">Income vs expense</h2>
        @if (hasBarChart()) {
          <div class="h-48 w-full sm:h-56 md:h-64">
            <canvas baseChart [data]="barData()" [options]="chartOptions" type="bar"></canvas>
          </div>
        } @else {
          <p class="ww-chart-empty">{{ emptyMonthMessage() }}</p>
        }
      </div>

      <div class="ww-card-padded">
        <h2 class="mb-4 font-semibold text-slate-900 dark:text-white">Spending by category</h2>
        @if (hasCategoryChart()) {
          <div class="mx-auto h-56 w-full max-w-sm sm:h-64 md:max-w-md">
            <canvas baseChart [data]="doughnutData()" [options]="doughnutOptions" type="doughnut"></canvas>
          </div>
        } @else {
          <p class="ww-chart-empty">{{ emptyMonthMessage() }}</p>
        }
      </div>



      <button type="button" class="ww-btn-primary !w-full sm:!w-auto sm:min-w-[10rem]" (click)="exportCsv()">

        Export CSV

      </button>

    </div>

  `

})

export class ReportsComponent implements OnInit {

  private reports = inject(ReportsService);
  private categoryService = inject(CategoryService);
  private walletStore = inject(WalletStore);

  period = signal(new Date().toISOString().slice(0, 7));

  summary = signal<{ income: number; expenses: number; net: number } | null>(null);

  barData = signal<ChartConfiguration['data']>({ labels: [], datasets: [] });
  doughnutData = signal<ChartConfiguration['data']>({ labels: [], datasets: [] });
  hasBarChart = signal(false);
  hasCategoryChart = signal(false);
  emptyMonthMessage = () => `No data to show for ${formatYearMonthLabel(this.period())}.`;



  chartOptions: ChartConfiguration['options'] = {

    responsive: true,

    maintainAspectRatio: false,

    plugins: { legend: { position: 'bottom' } }

  };



  doughnutOptions: ChartConfiguration['options'] = {

    responsive: true,

    maintainAspectRatio: false,

    plugins: { legend: { position: 'bottom' } }

  };



  ngOnInit() {
    if (this.walletStore.categories().length === 0) {
      void this.categoryService.list().then((cats) => this.walletStore.setCategories(cats));
    }
    void this.load();
  }



  onPeriod(ev: Event) {

    this.period.set((ev.target as HTMLInputElement).value);

    void this.load();

  }



  async load() {

    const [y, m] = this.period().split('-').map(Number);

    const summary = (await this.reports.monthlySummary(y, m)) as {
      income: number;
      expenses: number;
      net: number;
    };
    this.summary.set(summary);

    const monthLabel = formatYearMonthLabel(this.period());
    const income = Number(summary.income ?? 0);
    const expenses = Number(summary.expenses ?? 0);
    const hasActivity = income > 0 || expenses > 0;
    this.hasBarChart.set(hasActivity);
    if (hasActivity) {
      this.barData.set({
        labels: [monthLabel],
        datasets: [
          { label: 'Income', data: [income], backgroundColor: '#1D9E75', borderRadius: 6 },
          { label: 'Expense', data: [expenses], backgroundColor: '#E24B4A', borderRadius: 6 }
        ]
      });
    } else {
      this.barData.set({ labels: [], datasets: [] });
    }

    const start = `${y}-${String(m).padStart(2, '0')}-01`;
    const end = new Date(y, m, 0).toISOString().slice(0, 10);
    const breakdown = (await this.reports.categoryBreakdown(start, end)) as {
      category: string;
      category_name?: string;
      total: number;
    }[];
    const chartBreakdown = breakdown.filter((b) => Number(b.total) > 0);
    this.hasCategoryChart.set(chartBreakdown.length > 0);
    if (chartBreakdown.length > 0) {
      this.doughnutData.set({
        labels: chartBreakdown.map((b) => this.resolveCategoryLabel(b.category_name ?? b.category)),
        datasets: [
          {
            data: chartBreakdown.map((b) => b.total),
            backgroundColor: ['#1D9E75', '#7F77DD', '#E24B4A', '#f59e0b', '#64748b', '#06b6d4', '#ec4899']
          }
        ]
      });
    } else {
      this.doughnutData.set({ labels: [], datasets: [] });
    }
  }



  /** Maps API category id to name when backend embed is missing */
  private resolveCategoryLabel(value: string): string {
    const trimmed = value?.trim();
    if (!trimmed) return 'Uncategorized';
    const fromStore = this.walletStore.categories().find((c) => c.id === trimmed);
    if (fromStore) return fromStore.name;
    if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(trimmed)) {
      return 'Uncategorized';
    }
    return trimmed;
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

