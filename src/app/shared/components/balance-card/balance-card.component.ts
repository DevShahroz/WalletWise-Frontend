import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { CurrencyRsPipe } from '../../pipes/currency-rs.pipe';
import { Balance } from '../../../core/models/transaction.model';

@Component({
  selector: 'app-balance-card',
  standalone: true,
  imports: [CurrencyRsPipe, MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="ww-balance-hero">
      <div class="relative z-10 flex items-start justify-between">
        <div>
          <p class="mb-1 text-xs font-semibold uppercase tracking-widest text-white/75">Total balance</p>
          <p class="text-3xl font-semibold tracking-tight tabular-nums sm:text-4xl">
            {{ currentBalance() | currencyRs }}
          </p>
        </div>
        <button
          type="button"
          class="rounded-xl bg-white/15 p-2.5 backdrop-blur-sm transition hover:bg-white/25"
          aria-label="Toggle balance visibility"
        >
          <mat-icon class="!text-white">visibility</mat-icon>
        </button>
      </div>

      <div class="relative z-10 mt-6 flex gap-2 sm:gap-3">
        <div class="ww-balance-pill">
          <div class="mb-1 flex items-center gap-1">
            <mat-icon class="!h-4 !w-4 !text-[16px] text-emerald-200">arrow_downward</mat-icon>
            <p class="text-[10px] font-semibold uppercase text-white/70">Income</p>
          </div>
          <p class="text-sm font-bold tabular-nums">{{ income() | currencyRs }}</p>
        </div>
        <div class="ww-balance-pill">
          <div class="mb-1 flex items-center gap-1">
            <mat-icon class="!h-4 !w-4 !text-[16px] text-rose-200">arrow_upward</mat-icon>
            <p class="text-[10px] font-semibold uppercase text-white/70">Expenses</p>
          </div>
          <p class="text-sm font-bold tabular-nums">{{ expenses() | currencyRs }}</p>
        </div>
      </div>
    </section>
  `
})
export class BalanceCardComponent {
  balance = input<Balance | null>(null);
  currentBalance = computed(() => Number(this.balance()?.current_balance ?? 0));
  income = computed(() => Number(this.balance()?.total_income ?? 0));
  expenses = computed(() => Number(this.balance()?.total_expenses ?? 0));
}
