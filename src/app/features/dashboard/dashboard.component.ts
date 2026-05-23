import { ChangeDetectionStrategy, Component, effect, inject, OnInit, signal } from '@angular/core';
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
            <p class="text-[10px] font-semibold uppercase tracking-wide text-on-surface-variant">Saved this month</p>
            <p class="mt-1 text-lg font-semibold tabular-nums text-on-surface">{{ savedTotal() | currencyRs }}</p>
          </div>
        </div>

        <div class="ww-card-padded">
          <div class="ww-section-header !mb-3">
            <h2 class="text-base font-semibold text-on-surface">Spending overview</h2>
            <button type="button" class="p-1 text-on-surface-variant" aria-label="Chart options">
              <mat-icon class="!text-[20px]">more_vert</mat-icon>
            </button>
          </div>
          <div class="h-44 w-full sm:h-52">
            <canvas baseChart [data]="chartData()" [options]="chartOptions()" type="bar"></canvas>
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

  loading = signal(true);
  monthExpense = signal(0);
  savedTotal = signal(0);
  private expenseSeries = signal<{ period: string; expense: number }[]>([]);
  chartData = signal<ChartConfiguration<'bar'>['data']>({ labels: [], datasets: [] });
  chartOptions = signal<ChartConfiguration<'bar'>['options']>(this.buildChartOptions(false));

  constructor() {
    effect(() => {
      const dark = this.theme.isDark();
      this.chartOptions.set(this.buildChartOptions(dark));
      this.applyChartColors(dark);
    });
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
          grid: { color: dark ? 'rgba(255, 255, 255, 0.06)' : 'rgba(122, 117, 130, 0.12)' },
          border: { display: false },
          ticks: { display: false }
        }
      }
    };
  }

  private applyChartColors(dark: boolean) {
    const s = this.expenseSeries();
    if (!s.length) return;
    this.chartData.set({
      labels: s.map((x) => x.period),
      datasets: [
        {
          label: 'Expense',
          data: s.map((x) => x.expense),
          backgroundColor: s.map((_, i) =>
            dark ? (i % 3 === 2 ? '#a78bfa' : '#3f3b46') : i % 3 === 2 ? '#E24B4A' : '#1D9E75'
          ),
          borderRadius: 6,
          barThickness: 28
        }
      ]
    });
  }

  recent = () => this.walletStore.transactions().slice(0, 5);
  fullName = () => this.authStore.currentUser()?.full_name?.trim() || 'WalletWise';

  async ngOnInit() {
    const now = new Date();
    try {
      const [balance, txs, stats, goals, cats, series] = await Promise.all([
        this.txService.getBalance(),
        this.txService.list({ page: 1, limit: 10 }),
        this.txService.getMonthlyStats(now.getFullYear(), now.getMonth() + 1),
        this.savingsService.getSummary(),
        this.categoryService.list(),
        this.reportsService.incomeVsExpense('month', 6)
      ]);
      this.walletStore.setBalance(balance);
      this.walletStore.setTransactions(txs.transactions);
      this.walletStore.setMonthlySummary(stats);
      this.monthExpense.set(stats.expense);
      this.savedTotal.set(goals.totalSaved ?? 0);
      this.walletStore.setGoals(await this.savingsService.list());
      this.walletStore.setCategories(cats);
      const s = series as { period: string; income: number; expense: number }[];
      this.expenseSeries.set(s);
      this.applyChartColors(this.theme.isDark());
    } finally {
      this.loading.set(false);
    }
  }
}
