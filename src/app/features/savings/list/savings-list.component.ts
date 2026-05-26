import { ChangeDetectionStrategy, Component, inject, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { WalletStore } from '../../../store/wallet.store';
import { SavingsService } from '../../../core/services/savings.service';
import { CurrencyRsPipe } from '../../../shared/pipes/currency-rs.pipe';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { MobileHeaderComponent } from '../../../shared/layout/mobile-header/mobile-header.component';
import { PageHeaderComponent } from '../../../shared/layout/page-header/page-header.component';

@Component({
  selector: 'app-savings-list',
  standalone: true,
  imports: [
    RouterLink,
    MatIconModule,
    CurrencyRsPipe,
    EmptyStateComponent,
    MobileHeaderComponent,
    PageHeaderComponent
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-mobile-header variant="brand" />

    <div class="ww-page space-y-5 py-4 md:py-7 lg:py-8">
      <div class="flex items-start justify-between gap-3 px-0 lg:hidden">
        <div>
          <h1 class="ww-display-title">Savings goals</h1>
          <p class="ww-muted mt-1">Manage your financial milestones</p>
        </div>
        <a
          routerLink="/savings/add"
          class="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-secondary text-white"
          aria-label="Add goal"
        >
          <mat-icon>add</mat-icon>
        </a>
      </div>

      <app-page-header title="Savings goals" subtitle="Manage your financial milestones" class="hidden lg:contents">
        <a routerLink="/savings/add" class="ww-btn-primary !w-auto !py-2.5 px-6 text-sm">Add goal</a>
      </app-page-header>

      @if (walletStore.goals().length === 0) {
        <app-empty-state icon="savings" title="No goals yet" description="Create a target and watch your progress grow" ctaLabel="Create goal" />
      }

      <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        @for (g of activeGoals(); track g.id) {
          <a
            [routerLink]="['/savings', g.id]"
            class="ww-card-padded flex flex-col gap-3"
          >
            <div class="flex items-start justify-between gap-2">
              <div class="flex min-w-0 items-center gap-2">
                <span class="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-purple-soft text-accent-purple">
                  <mat-icon class="text-[24px]!">{{ g.icon || 'savings' }}</mat-icon>
                </span>
                <p class="truncate font-medium text-on-surface">{{ g.name }}</p>
              </div>
              <span class="shrink-0 text-xs text-on-surface-variant">{{ pct(g) }}%</span>
            </div>
            <p class="text-sm tabular-nums text-on-surface-variant">
              {{ g.saved_amount | currencyRs }} / {{ g.target_amount | currencyRs }}
            </p>
            <div class="ww-progress-track">
              <div class="ww-progress-fill" [style.width.%]="pct(g)"></div>
            </div>
          </a>
        }
      </div>

      @if (completedGoals().length > 0) {
        <h2 class="text-xs font-bold uppercase tracking-widest text-zinc-400">Completed</h2>
        <div class="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          @for (g of completedGoals(); track g.id) {
            <a [routerLink]="['/savings', g.id]" class="ww-card-padded flex items-center gap-4 opacity-70">
              <div class="flex h-12 w-12 items-center justify-center rounded-full bg-success-soft text-custom-teal">
                <mat-icon>check_circle</mat-icon>
              </div>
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
