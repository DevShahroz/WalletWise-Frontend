import { ChangeDetectionStrategy, Component, inject, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { WalletStore } from '../../../store/wallet.store';
import { SavingsService } from '../../../core/services/savings.service';
import { ProgressRingComponent } from '../../../shared/components/progress-ring/progress-ring.component';
import { CurrencyRsPipe } from '../../../shared/pipes/currency-rs.pipe';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { MobileHeaderComponent } from '../../../shared/layout/mobile-header/mobile-header.component';
import { PageHeaderComponent } from '../../../shared/layout/page-header/page-header.component';

@Component({
  selector: 'app-savings-list',
  standalone: true,
  imports: [
    RouterLink,
    ProgressRingComponent,
    CurrencyRsPipe,
    EmptyStateComponent,
    MobileHeaderComponent,
    PageHeaderComponent
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-mobile-header title="Savings goals" [showBack]="true" />

    <div class="ww-page space-y-6 py-5 md:py-7 lg:py-8">
      <app-page-header title="Savings goals" subtitle="Track your targets" class="hidden lg:contents">
        <a routerLink="/savings/add" class="ww-btn-primary !w-auto !py-2.5 px-6 text-sm">Add goal</a>
      </app-page-header>

      <a routerLink="/savings/add" class="ww-btn-primary md:hidden">Add savings goal</a>

      @if (walletStore.goals().length === 0) {
        <app-empty-state icon="savings" title="No goals yet" description="Create a target and watch your progress grow" ctaLabel="Create goal" />
      }

      <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        @for (g of activeGoals(); track g.id) {
          <a
            [routerLink]="['/savings', g.id]"
            class="ww-card-padded group flex items-center gap-4 transition hover:-translate-y-0.5 hover:border-custom-teal/25"
          >
            <app-progress-ring [percentage]="pct(g)" />
            <div class="min-w-0 flex-1">
              <p class="truncate font-semibold text-zinc-900 group-hover:text-custom-teal">{{ g.name }}</p>
              <p class="mt-1 text-sm tabular-nums text-zinc-500">
                {{ g.saved_amount | currencyRs }} / {{ g.target_amount | currencyRs }}
              </p>
              <div class="mt-2 h-1.5 overflow-hidden rounded-full bg-zinc-100">
                <div class="h-full rounded-full bg-custom-teal transition-all" [style.width.%]="pct(g)"></div>
              </div>
            </div>
          </a>
        }
      </div>

      @if (completedGoals().length > 0) {
        <h2 class="text-xs font-bold uppercase tracking-widest text-zinc-400">Completed</h2>
        <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          @for (g of completedGoals(); track g.id) {
            <a [routerLink]="['/savings', g.id]" class="ww-card-padded flex items-center gap-4 opacity-70">
              <app-progress-ring [percentage]="100" color="#94a3b8" />
              <div>
                <p class="font-semibold text-zinc-700">{{ g.name }}</p>
                <span class="mt-1 inline-block rounded-full bg-custom-teal/10 px-2 py-0.5 text-xs font-semibold text-custom-teal">Done</span>
              </div>
            </a>
          }
        </div>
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
