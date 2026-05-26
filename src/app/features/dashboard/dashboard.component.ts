import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  computed,
  effect,
  inject,
  OnInit,
  signal
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration } from 'chart.js';
import { MatIconModule } from '@angular/material/icon';
import { AuthStore } from '../../store/auth.store';
import { WalletStore } from '../../store/wallet.store';
import { TransactionService } from '../../core/services/transaction.service';
import { SavingsService } from '../../core/services/savings.service';
import { CategoryService } from '../../core/services/category.service';
import { ReportsService } from '../../core/services/reports.service';
import { BalanceCardComponent } from '../../shared/components/balance-card/balance-card.component';
import { TransactionRowComponent } from '../../shared/components/transaction-row/transaction-row.component';
import { CurrencyRsPipe } from '../../shared/pipes/currency-rs.pipe';
import { MobileHeaderComponent } from '../../shared/layout/mobile-header/mobile-header.component';
import { PageHeaderComponent } from '../../shared/layout/page-header/page-header.component';
import { ThemeService } from '../../core/services/theme.service';
import { Balance, PaginatedTransactions, Transaction } from '../../core/models/transaction.model';
import { MonthlySummary } from '../../store/wallet.store';

interface ExpensePoint {
  period: string;
  expense: number;
}

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    BalanceCardComponent,
    TransactionRowComponent,
    CurrencyRsPipe,
    RouterLink,
    BaseChartDirective,
    MobileHeaderComponent,
    PageHeaderComponent,
    MatIconModule
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-mobile-header [showAvatar]="true" />

    <div class="ww-page space-y-5 py-4 md:py-7 lg:py-8">
      <app-page-header
        [title]="fullName()"
        [showAvatar]="true"
        [showThemeToggle]="true"
        class="hidden lg:contents"
      />

      @if (loading()) {
        <section class="ww-home-loader" aria-live="polite" aria-busy="true">
          <div class="ww-home-loader-ring" aria-hidden="true"></div>
          <mat-icon class="ww-home-loader-icon" aria-hidden="true">account_balance_wallet</mat-icon>
          <p class="ww-home-loader-title">Loading your wallet</p>
          <p class="ww-home-loader-subtitle">Preparing balances, goals, and recent activity...</p>
        </section>
      } @else {
        <app-balance-card [balance]="walletStore.balance()" />

        <div class="ww-stat-grid pt-3">
          <div class="ww-stat-card">
            <div class="ww-stat-icon ww-stat-icon-purple">
              <mat-icon class="!text-[20px]">shopping_cart</mat-icon>
            </div>
            <p class="text-[10px] font-semibold uppercase tracking-wide text-on-surface-variant">This month spent</p>
            <p class="mt-1 text-lg font-semibold tabular-nums text-on-surface">{{ monthExpense() | currencyRs }}</p>
          </div>
          <div class="ww-stat-card">
            <div class="ww-stat-icon ww-stat-icon-teal">
              <mat-icon class="!text-[20px]">savings</mat-icon>
            </div>
            <p class="text-[10px] font-semibold uppercase tracking-wide text-on-surface-variant">Total Goals Savings</p>
            <p class="mt-1 text-lg font-semibold tabular-nums text-on-surface">{{ savedTotal() | currencyRs }}</p>
          </div>
        </div>

        <div class="ww-card-padded">
          <div class="ww-section-header !mb-3">
            <h2 class="text-base font-semibold text-on-surface">Monthly spendings</h2>
            <span class="text-xs text-on-surface-variant">{{ chartRangeDetail() }}</span>
          </div>
          <div class="mb-3 grid grid-cols-1 gap-2 sm:grid-cols-[auto,1fr]">
            <select class="ww-input py-2" [value]="chartMode()" (change)="onChartModeChange($event)">
              <option value="month">Whole month (days)</option>
              <option value="sixMonths">Last 6 months</option>
              <option value="year">Whole year</option>
            </select>
            @if (chartMode() === 'month') {
              <input type="month" class="ww-input py-2" [value]="selectedMonth()" (change)="onMonthChange($event)" />
            } @else if (chartMode() === 'year') {
              <input
                type="number"
                min="2000"
                max="2100"
                class="ww-input py-2"
                [value]="selectedYear()"
                (change)="onYearChange($event)"
              />
            }
          </div>
          <div class="h-44 w-full sm:h-52">
            @if (hasChartData()) {
              <div class="flex h-full w-full overflow-hidden">
                @if (chartMode() === 'month') {
                  <div class="ww-chart-y-rail" aria-hidden="true">
                    @for (mark of yAxisMarks(); track mark) {
                      <span>{{ mark }}</span>
                    }
                  </div>
                }
                <div class="h-full min-w-0 flex-1" [class.ww-chart-scroll]="chartMode() === 'month'">
                  <div class="h-full w-full" [style.min-width.px]="chartMinWidth() || null">
                    <canvas baseChart [data]="chartData()" [options]="chartOptions()" type="bar"></canvas>
                  </div>
                </div>
              </div>
            } @else {
              <div class="flex h-full items-center justify-center">
                <p class="text-sm text-on-surface-variant">No spending data for this period</p>
              </div>
            }
          </div>
        </div>

        <section>
          <div class="ww-section-header">
            <h2 class="text-base font-semibold text-on-surface">Recent transactions</h2>
            <a routerLink="/transactions" class="ww-link-purple">See all</a>
          </div>
          @if (recent().length === 0) {
            <div class="ww-empty">
              <div class="ww-empty-icon">
                <mat-icon>receipt_long</mat-icon>
              </div>
              <p class="font-medium text-on-surface">No transactions yet</p>
              <p class="ww-muted mt-1">Tap + to log your first entry</p>
            </div>
          } @else {
            <div class="ww-card overflow-hidden">
              @for (t of recent(); track t.id) {
                <app-transaction-row [transaction]="t" variant="list" />
              }
            </div>
          }
        </section>
      }
    </div>
  `
})
export class DashboardComponent implements OnInit {
  authStore = inject(AuthStore);
  walletStore = inject(WalletStore);
  private txService = inject(TransactionService);
  private savingsService = inject(SavingsService);
  private categoryService = inject(CategoryService);
  private reportsService = inject(ReportsService);
  private theme = inject(ThemeService);
  private cdr = inject(ChangeDetectorRef);

  loading = signal(true);
  monthExpense = signal(0);
  savedTotal = signal(0);
  hasChartData = signal(false);
  chartMode = signal<'month' | 'sixMonths' | 'year'>('sixMonths');
  selectedMonth = signal(new Date().toISOString().slice(0, 7));
  selectedYear = signal(new Date().getFullYear());
  private expenseSeries = signal<ExpensePoint[]>([]);
  chartData = signal<ChartConfiguration<'bar'>['data']>({ labels: [], datasets: [] });
  chartOptions = signal<ChartConfiguration<'bar'>['options']>(this.buildChartOptions(false));

  constructor() {
    effect(() => {
      const dark = this.theme.isDark();
      this.chartOptions.set(this.buildChartOptions(dark));
      if (this.expenseSeries().length) {
        this.applyChartColors(dark);
      }
    });
  }

  recent = computed(() => this.walletStore.transactions().slice(0, 5));
  fullName = () => this.authStore.currentUser()?.full_name?.trim() || 'WalletWise';
  chartRangeDetail = computed(() => {
    const mode = this.chartMode();
    if (mode === 'month') return `Daily for ${this.selectedMonth()}`;
    if (mode === 'year') return `${this.selectedYear()}`;
    return 'Last 6 months';
  });
  /** Wider canvas in month mode so every day label has room (scroll on small screens). */
  chartMinWidth = computed(() => {
    if (this.chartMode() !== 'month') return 0;
    const days = this.expenseSeries().length;
    if (!days) return 0;
    return days * 30;
  });
  yAxisMarks = computed(() => {
    const expenses = this.expenseSeries().map((x) => x.expense);
    const max = Math.max(...expenses, 0);
    const top = this.roundUpAxis(max);
    const mid = Math.round(top / 2);
    return [top, mid, 0];
  });

  async ngOnInit() {
    await this.waitForAuth();
    await this.loadDashboard();
  }

  private async waitForAuth(maxMs = 5000): Promise<void> {
    if (this.authStore.isLoggedIn()) return;
    const step = 50;
    for (let elapsed = 0; elapsed < maxMs; elapsed += step) {
      await new Promise((r) => setTimeout(r, step));
      if (this.authStore.isLoggedIn()) return;
    }
  }

  private async loadDashboard() {
    this.loading.set(true);
    const now = new Date();
    const year = now.getFullYear();
    const month = now.getMonth() + 1;

    const [balanceR, statsR, goalsR, catsR, goalsListR] = await Promise.allSettled([
      this.txService.getBalance(),
      this.txService.getMonthlyStats(year, month),
      this.savingsService.getSummary(),
      this.categoryService.list(),
      this.savingsService.list()
    ]);

    await this.loadRecentTransactions();

    if (balanceR.status === 'fulfilled') {
      this.walletStore.setBalance(balanceR.value as Balance);
    }

    if (statsR.status === 'fulfilled') {
      const stats = statsR.value as MonthlySummary;
      this.walletStore.setMonthlySummary(stats);
      this.monthExpense.set(stats.expense ?? 0);
    }

    if (goalsR.status === 'fulfilled') {
      const goals = goalsR.value as { totalSaved?: number };
      this.savedTotal.set(goals.totalSaved ?? 0);
    }

    if (goalsListR.status === 'fulfilled') {
      this.walletStore.setGoals(goalsListR.value);
    }

    if (catsR.status === 'fulfilled') {
      this.walletStore.setCategories(catsR.value);
    }

    await this.loadSpendChartData();

    this.loading.set(false);
    this.cdr.markForCheck();
  }

  private async loadRecentTransactions() {
    for (let attempt = 0; attempt < 2; attempt++) {
      try {
        const res = await this.txService.list({ page: 1, limit: 10 });
        const list = this.normalizeTransactions(res);
        this.walletStore.setTransactions(list);
        return;
      } catch {
        if (attempt === 0) {
          await new Promise((r) => setTimeout(r, 300));
        }
      }
    }
    this.walletStore.setTransactions([]);
  }

  private normalizeTransactions(res: PaginatedTransactions | Transaction[]): Transaction[] {
    if (Array.isArray(res)) {
      return res;
    }
    return res?.transactions ?? [];
  }

  /** Map API month keys (2025-03) to last N months with zero-filled gaps */
  private fillLastMonths(
    series: { period: string; income: number; expense: number }[],
    count: number
  ): ExpensePoint[] {
    const byKey = new Map(series.map((s) => [s.period, s.expense ?? 0]));
    const points: ExpensePoint[] = [];
    const today = new Date();

    for (let i = count - 1; i >= 0; i--) {
      const d = new Date(today.getFullYear(), today.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      points.push({
        period: d.toLocaleDateString('en-US', { month: 'short' }),
        expense: byKey.get(key) ?? 0
      });
    }
    return points;
  }

  private buildChartOptions(dark: boolean): ChartConfiguration<'bar'>['options'] {
    const isMonthMode = this.chartMode() === 'month';
    const yMax = isMonthMode ? this.yAxisMarks()[0] : undefined;
    return {
      responsive: true,
      maintainAspectRatio: false,
      layout: isMonthMode ? { padding: { left: 0, right: 8, top: 6, bottom: 0 } } : undefined,
      plugins: { legend: { display: false } },
      scales: {
        x: {
          grid: { display: false },
          border: { display: false },
          ticks: {
            color: dark ? '#9b94a5' : '#7a7582',
            font: { size: isMonthMode ? 10 : 11 },
            autoSkip: !isMonthMode,
            maxRotation: 0,
            minRotation: 0,
            padding: isMonthMode ? 10 : 4,
            maxTicksLimit: isMonthMode ? undefined : 12
          }
        },
        y: {
          beginAtZero: true,
          max: yMax,
          grid: { color: dark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(122, 117, 130, 0.12)' },
          border: { display: false },
          ticks: {
            display: !isMonthMode,
            color: dark ? '#9b94a5' : '#7a7582',
            font: { size: 10 },
            maxTicksLimit: isMonthMode ? 3 : 5
          }
        }
      }
    };
  }

  private applyChartColors(dark: boolean) {
    const s = this.expenseSeries();
    this.hasChartData.set(s.some((x) => x.expense > 0));
    const mode = this.chartMode();

    this.chartData.set({
      labels: s.map((x) => x.period),
      datasets: [
        {
          label: 'Expense',
          data: s.map((x) => x.expense),
          backgroundColor: s.map((x, i) => {
            if (x.expense === 0) {
              return dark ? '#3f3b46' : '#e6e0e9';
            }
            return dark
              ? i % 3 === 2
                ? '#a78bfa'
                : '#5eead4'
              : i % 3 === 2
                ? '#E24B4A'
                : '#1D9E75';
          }),
          borderRadius: 6,
          barThickness: mode === 'month' ? undefined : mode === 'year' ? 18 : 28,
          maxBarThickness: mode === 'month' ? 12 : 28,
          categoryPercentage: mode === 'month' ? 0.55 : 0.72,
          barPercentage: mode === 'month' ? 0.65 : 0.8
        }
      ]
    });
    this.cdr.markForCheck();
  }

  async onChartModeChange(event: Event) {
    const value = (event.target as HTMLSelectElement).value as 'month' | 'sixMonths' | 'year';
    this.chartMode.set(value);
    await this.loadSpendChartData();
  }

  async onMonthChange(event: Event) {
    const value = (event.target as HTMLInputElement).value;
    if (!value) return;
    this.selectedMonth.set(value);
    if (this.chartMode() !== 'month') return;
    await this.loadSpendChartData();
  }

  async onYearChange(event: Event) {
    const value = Number((event.target as HTMLInputElement).value);
    if (!Number.isFinite(value)) return;
    this.selectedYear.set(value);
    if (this.chartMode() !== 'year') return;
    await this.loadSpendChartData();
  }

  private async loadSpendChartData() {
    try {
      if (this.chartMode() === 'month') {
        this.expenseSeries.set(await this.buildMonthSeries(this.selectedMonth()));
      } else if (this.chartMode() === 'year') {
        this.expenseSeries.set(await this.buildYearSeries(this.selectedYear()));
      } else {
        const raw = (await this.reportsService.incomeVsExpense('month', 6)) as {
          period: string;
          income: number;
          expense: number;
        }[];
        this.expenseSeries.set(this.fillLastMonths(raw, 6));
      }
    } catch {
      this.expenseSeries.set([]);
    }
    this.chartOptions.set(this.buildChartOptions(this.theme.isDark()));
    this.applyChartColors(this.theme.isDark());
  }

  private async buildMonthSeries(monthKey: string): Promise<ExpensePoint[]> {
    const [year, month] = monthKey.split('-').map(Number);
    if (!year || !month) return [];
    const daysInMonth = new Date(year, month, 0).getDate();
    const startDate = `${year}-${String(month).padStart(2, '0')}-01`;
    const endDate = `${year}-${String(month).padStart(2, '0')}-${String(daysInMonth).padStart(2, '0')}`;
    const txs = await this.fetchTransactionsInRange(startDate, endDate);
    const totals = new Map<number, number>();

    for (const tx of txs) {
      if (tx.type !== 'expense') continue;
      const day = Number(tx.date.slice(8, 10));
      totals.set(day, (totals.get(day) ?? 0) + Number(tx.amount ?? 0));
    }

    return Array.from({ length: daysInMonth }, (_, i) => {
      const day = i + 1;
      return { period: String(day), expense: totals.get(day) ?? 0 };
    });
  }

  private async buildYearSeries(year: number): Promise<ExpensePoint[]> {
    const startDate = `${year}-01-01`;
    const endDate = `${year}-12-31`;
    const txs = await this.fetchTransactionsInRange(startDate, endDate);
    const totals = new Map<number, number>();

    for (const tx of txs) {
      if (tx.type !== 'expense') continue;
      const month = Number(tx.date.slice(5, 7));
      totals.set(month, (totals.get(month) ?? 0) + Number(tx.amount ?? 0));
    }

    return Array.from({ length: 12 }, (_, i) => {
      const month = i + 1;
      const date = new Date(year, i, 1);
      return {
        period: date.toLocaleDateString('en-US', { month: 'short' }),
        expense: totals.get(month) ?? 0
      };
    });
  }

  private async fetchTransactionsInRange(startDate: string, endDate: string): Promise<Transaction[]> {
    const limit = 200;
    let page = 1;
    const all: Transaction[] = [];

    while (true) {
      const res = await this.txService.list({ page, limit, startDate, endDate });
      const list = this.normalizeTransactions(res);
      all.push(...list);
      if (list.length < limit) break;
      page += 1;
    }

    return all;
  }

  private roundUpAxis(value: number): number {
    if (value <= 0) return 1000;
    const magnitude = 10 ** Math.floor(Math.log10(value));
    return Math.ceil(value / magnitude) * magnitude;
  }
}
