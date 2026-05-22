import { ChangeDetectionStrategy, Component, inject, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { WalletStore } from '../../../store/wallet.store';
import { SavingsService } from '../../../core/services/savings.service';
import { ProgressRingComponent } from '../../../shared/components/progress-ring/progress-ring.component';
import { CurrencyRsPipe } from '../../../shared/pipes/currency-rs.pipe';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';

@Component({
  selector: 'app-savings-list',
  standalone: true,
  imports: [RouterLink, ProgressRingComponent, CurrencyRsPipe, EmptyStateComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mx-auto max-w-3xl space-y-4">
      <div class="flex justify-between">
        <h1 class="text-2xl font-bold">Savings goals</h1>
        <a routerLink="/savings/add" class="rounded-xl bg-[#1D9E75] px-4 py-2 text-sm text-white">Add goal</a>
      </div>
      @if (walletStore.goals().length === 0) {
        <app-empty-state icon="savings" title="No goals yet" description="Set a savings target" ctaLabel="Create goal" />
      }
      @for (g of activeGoals(); track g.id) {
        <a [routerLink]="['/savings', g.id]" class="flex items-center gap-4 rounded-2xl border bg-white p-4 dark:bg-slate-900">
          <app-progress-ring [percentage]="pct(g)" />
          <div class="flex-1">
            <p class="font-semibold">{{ g.name }}</p>
            <p class="text-sm tabular-nums text-slate-500">{{ g.saved_amount | currencyRs }} / {{ g.target_amount | currencyRs }}</p>
          </div>
        </a>
      }
      @for (g of completedGoals(); track g.id) {
        <a [routerLink]="['/savings', g.id]" class="flex items-center gap-4 rounded-2xl border border-slate-100 bg-slate-50 p-4 opacity-70 dark:bg-slate-900">
          <app-progress-ring [percentage]="100" color="#94a3b8" />
          <div><p class="font-medium">{{ g.name }}</p><p class="text-xs text-slate-500">Completed</p></div>
        </a>
      }
    </div>
  `
})
export class SavingsListComponent implements OnInit {
  walletStore = inject(WalletStore);
  private savingsService = inject(SavingsService);

  activeGoals = () => this.walletStore.goals().filter((g) => !g.completed);
  completedGoals = () => this.walletStore.goals().filter((g) => g.completed);

  pct(g: { saved_amount: number; target_amount: number }) {
    const t = Number(g.target_amount);
    return t > 0 ? Math.min(100, (Number(g.saved_amount) / t) * 100) : 0;
  }

  async ngOnInit() {
    this.walletStore.setGoals(await this.savingsService.list());
  }
}
