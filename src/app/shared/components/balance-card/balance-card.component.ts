import { ChangeDetectionStrategy, Component, computed, input, signal } from '@angular/core';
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
      <div class="flex items-start justify-between">
        <div>
          <p class="mb-1 text-[10px] font-semibold uppercase tracking-widest text-white/80">Total balance</p>
          <p class="text-3xl font-medium tabular-nums sm:text-4xl">
            @if (hidden()) {
              ••••••
            } @else {
              {{ currentBalance() | currencyRs }}
            }
          </p>
        </div>
        <button
          type="button"
          class="rounded-lg border-[0.5px] border-white/25 bg-white/10 p-1"
          (click)="hidden.update((v) => !v)"
          aria-label="Toggle balance visibility"
        >
          <mat-icon class="!text-[20px] !text-white">{{ hidden() ? 'visibility_off' : 'visibility' }}</mat-icon>
        </button>
      </div>

      <div class="mt-5 flex gap-2">
        <div class="ww-balance-pill">
          <div class="mb-1 flex items-center gap-1">
            <mat-icon class="!h-4 !w-4 !text-[16px] text-white/90">arrow_downward</mat-icon>
            <p class="text-[10px] font-semibold uppercase text-white/75">Income</p>
          </div>
          <p class="text-sm font-semibold tabular-nums">
            @if (hidden()) {
              ••••
            } @else {
              {{ income() | currencyRs }}
            }
          </p>
        </div>
        <div class="ww-balance-pill">
          <div class="mb-1 flex items-center gap-1">
            <mat-icon class="!h-4 !w-4 !text-[16px] text-white/90">arrow_upward</mat-icon>
            <p class="text-[10px] font-semibold uppercase text-white/75">Expenses</p>
          </div>
          <p class="text-sm font-semibold tabular-nums">
            @if (hidden()) {
              ••••
            } @else {
              {{ expenses() | currencyRs }}
            }
          </p>
        </div>
      </div>
    </section>
  `
})
export class BalanceCardComponent {
  balance = input<Balance | null>(null);
  hidden = signal(false);
  currentBalance = computed(() => Number(this.balance()?.current_balance ?? 0));
  income = computed(() => Number(this.balance()?.total_income ?? 0));
  expenses = computed(() => Number(this.balance()?.total_expenses ?? 0));
}
