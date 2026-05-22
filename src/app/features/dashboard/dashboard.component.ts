import { ChangeDetectionStrategy, Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { BaseChartDirective } from 'ng2-charts';
import { ChartConfiguration } from 'chart.js';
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

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [
    BalanceCardComponent,
    TransactionRowComponent,
    SkeletonLoaderComponent,
    CurrencyRsPipe,
    RouterLink,
    BaseChartDirective
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mx-auto max-w-6xl space-y-6">
      <h1 class="text-2xl font-semibold text-slate-900 dark:text-white">{{ greeting() }}, {{ firstName() }}</h1>
      @if (loading()) {
        <app-skeleton-loader type="card" />
      } @else {
        <app-balance-card [balance]="walletStore.balance()" />
      }
      <div class="grid gap-4 sm:grid-cols-2">
        <div class="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <p class="text-sm text-slate-500">This month spent</p>
          <p class="text-xl font-bold tabular-nums text-[#E24B4A]">{{ monthExpense() | currencyRs }}</p>
        </div>
        <div class="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <p class="text-sm text-slate-500">Saved in goals</p>
          <p class="text-xl font-bold tabular-nums text-[#1D9E75]">{{ savedTotal() | currencyRs }}</p>
        </div>
      </div>
      <div class="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        <h2 class="mb-4 font-semibold">Income vs expense</h2>
        <canvas baseChart [data]="chartData()" [options]="chartOptions" type="bar" height="200"></canvas>
      </div>
      <div>
        <div class="mb-3 flex items-center justify-between">
          <h2 class="font-semibold">Recent transactions</h2>
          <a routerLink="/transactions" class="text-sm text-[#1D9E75]">View all</a>
        </div>
        <div class="space-y-2">
          @for (t of recent(); track t.id) {
            <app-transaction-row [transaction]="t" />
          }
        </div>
      </div>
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
  chartOptions: ChartConfiguration<'bar'>['options'] = { responsive: true, plugins: { legend: { display: true } } };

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
          { label: 'Income', data: s.map((x) => x.income), backgroundColor: '#1D9E75' },
          { label: 'Expense', data: s.map((x) => x.expense), backgroundColor: '#E24B4A' }
        ]
      });
    } finally {
      this.loading.set(false);
    }
  }
}
