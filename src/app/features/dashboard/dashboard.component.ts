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
import { SkeletonLoaderComponent } from '../../shared/components/skeleton-loader/skeleton-loader.component';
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
    SkeletonLoaderComponent,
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
        <app-skeleton-loader type="card" />
        <app-skeleton-loader type="chart" />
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
            <span class="text-xs text-on-surface-variant">Last 6 months</span>
          </div>
          <div class="h-44 w-full sm:h-52">
            @if (hasChartData()) {
              <canvas baseChart [data]="chartData()" [options]="chartOptions()" type="bar"></canvas>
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

    const [balanceR, statsR, goalsR, catsR, seriesR, goalsListR] = await Promise.allSettled([
      this.txService.getBalance(),
      this.txService.getMonthlyStats(year, month),
      this.savingsService.getSummary(),
      this.categoryService.list(),
      this.reportsService.incomeVsExpense('month', 6),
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

    if (seriesR.status === 'fulfilled') {
      const raw = seriesR.value as { period: string; income: number; expense: number }[];
      const filled = this.fillLastMonths(raw, 6);
      this.expenseSeries.set(filled);
      this.applyChartColors(this.theme.isDark());
    } else {
      this.expenseSeries.set(this.fillLastMonths([], 6));
      this.applyChartColors(this.theme.isDark());
    }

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
    return {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { display: false } },
      scales: {
        x: {
          grid: { display: false },
          border: { display: false },
          ticks: { color: dark ? '#9b94a5' : '#7a7582', font: { size: 11 } }
        },
        y: {
          beginAtZero: true,
          grid: { color: dark ? 'rgba(255, 255, 255, 0.08)' : 'rgba(122, 117, 130, 0.12)' },
          border: { display: false },
          ticks: {
            color: dark ? '#9b94a5' : '#7a7582',
            font: { size: 10 },
            maxTicksLimit: 5
          }
        }
      }
    };
  }

  private applyChartColors(dark: boolean) {
    const s = this.expenseSeries();
    this.hasChartData.set(s.length > 0);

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
          barThickness: 28
        }
      ]
    });
    this.cdr.markForCheck();
  }
}
