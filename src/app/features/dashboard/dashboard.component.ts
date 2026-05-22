import { ChangeDetectionStrategy, Component, inject, OnInit, signal } from '@angular/core';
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
    <app-mobile-header [title]="greeting() + ', ' + firstName()" [showAvatar]="true" />

    <div class="ww-page space-y-6 py-5 md:py-7 lg:py-8">
      <app-page-header [title]="firstName()" [subtitle]="greeting()" class="hidden lg:contents" />

      @if (loading()) {
        <app-skeleton-loader type="card" />
        <app-skeleton-loader type="chart" />
      } @else {
        <app-balance-card [balance]="walletStore.balance()" />

        <div class="ww-stat-grid">
          <div class="ww-stat-card">
            <div class="ww-stat-icon ww-stat-icon-rose">
              <mat-icon>shopping_cart</mat-icon>
            </div>
            <p class="text-[10px] font-semibold uppercase tracking-wide text-zinc-500">This month spent</p>
            <p class="mt-1 text-lg font-bold tabular-nums text-zinc-900">{{ monthExpense() | currencyRs }}</p>
          </div>
          <div class="ww-stat-card">
            <div class="ww-stat-icon ww-stat-icon-teal">
              <mat-icon>savings</mat-icon>
            </div>
            <p class="text-[10px] font-semibold uppercase tracking-wide text-zinc-500">Saved in goals</p>
            <p class="mt-1 text-lg font-bold tabular-nums text-zinc-900">{{ savedTotal() | currencyRs }}</p>
          </div>
          <div class="ww-stat-card hidden sm:block lg:hidden">
            <div class="ww-stat-icon ww-stat-icon-purple">
              <mat-icon>flag</mat-icon>
            </div>
            <p class="text-[10px] font-semibold uppercase tracking-wide text-zinc-500">Active goals</p>
            <p class="mt-1 text-lg font-bold tabular-nums text-zinc-900">{{ walletStore.activeGoalsCount() }}</p>
          </div>
        </div>

        <div class="ww-card-padded">
          <div class="ww-section-header mb-2 !mb-4">
            <h2 class="text-lg font-semibold text-zinc-900 dark:text-white">Spending overview</h2>
            <span class="rounded-full bg-zinc-100 px-3 py-1 text-xs font-medium text-zinc-600 dark:bg-zinc-800">6 months</span>
          </div>
          <div class="h-48 w-full sm:h-56 md:h-64">
            <canvas baseChart [data]="chartData()" [options]="chartOptions" type="bar"></canvas>
          </div>
        </div>

        <section>
          <div class="ww-section-header">
            <h2 class="text-lg font-semibold text-zinc-900 dark:text-white">Recent transactions</h2>
            <a routerLink="/transactions" class="ww-link !text-xs !uppercase">See all</a>
          </div>
          @if (recent().length === 0) {
            <div class="ww-empty">
              <div class="ww-empty-icon">
                <mat-icon>receipt_long</mat-icon>
              </div>
              <p class="font-medium text-zinc-900">No transactions yet</p>
              <p class="mt-1 text-sm text-zinc-500">Tap + to log your first entry</p>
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

  loading = signal(true);
  monthExpense = signal(0);
  savedTotal = signal(0);
  chartData = signal<ChartConfiguration<'bar'>['data']>({ labels: [], datasets: [] });
  chartOptions: ChartConfiguration<'bar'>['options'] = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { position: 'bottom', labels: { usePointStyle: true, padding: 16 } } },
    scales: {
      x: { grid: { display: false }, border: { display: false } },
      y: { beginAtZero: true, grid: { color: 'rgba(0,0,0,0.04)' }, border: { display: false } }
    }
  };

  recent = () => this.walletStore.transactions().slice(0, 5);
  firstName = () => (this.authStore.currentUser()?.full_name ?? 'there').split(' ')[0];

  greeting() {
    const h = new Date().getHours();
    if (h < 12) return 'Good morning';
    if (h < 17) return 'Good afternoon';
    return 'Good evening';
  }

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
      this.chartData.set({
        labels: s.map((x) => x.period),
        datasets: [
          { label: 'Income', data: s.map((x) => x.income), backgroundColor: '#1D9E75', borderRadius: 8 },
          { label: 'Expense', data: s.map((x) => x.expense), backgroundColor: '#E24B4A', borderRadius: 8 }
        ]
      });
    } finally {
      this.loading.set(false);
    }
  }
}
