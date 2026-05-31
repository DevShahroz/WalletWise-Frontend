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
          <p class="ww-balance-label mb-1">Total balance</p>
          <p class="ww-balance-amount">
            @if (hidden()) {
              ••••••
            } @else {
              {{ currentBalance() | currencyRs }}
            }
          </p>
        </div>
        <button
          type="button"
          class="ww-balance-toggle"
          (click)="hidden.update((v) => !v)"
          aria-label="Toggle balance visibility"
        >
          <mat-icon class="ww-balance-hero-icon text-[20px]!">{{ hidden() ? 'visibility_off' : 'visibility' }}</mat-icon>
        </button>
      </div>

      <div class="mt-5 flex gap-2">
        <div class="ww-balance-pill">
          <div class="mb-1 flex items-center gap-1">
            <mat-icon class="ww-balance-hero-icon !h-4 !w-4 !text-[16px]">arrow_downward</mat-icon>
            <p class="ww-balance-label">Income</p>
          </div>
          <p class="ww-balance-value">
            @if (hidden()) {
              ••••
            } @else {
              {{ income() | currencyRs }}
            }
          </p>
        </div>
        <div class="ww-balance-pill">
          <div class="mb-1 flex items-center gap-1">
            <mat-icon class="ww-balance-hero-icon !h-4 !w-4 !text-[16px]">arrow_upward</mat-icon>
            <p class="ww-balance-label">Expenses</p>
          </div>
          <p class="ww-balance-value">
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
