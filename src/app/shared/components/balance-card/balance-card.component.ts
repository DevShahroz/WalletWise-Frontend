import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { CurrencyRsPipe } from '../../pipes/currency-rs.pipe';
import { Balance } from '../../../core/models/transaction.model';

@Component({
  selector: 'app-balance-card',
  standalone: true,
  imports: [CurrencyRsPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="rounded-3xl bg-[#1D9E75] p-6 text-white shadow-lg">
      <p class="text-sm font-medium text-white/80">Current balance</p>
      <p class="mt-2 text-4xl font-bold tabular-nums tracking-tight">
        {{ currentBalance() | currencyRs }}
      </p>
      <div class="mt-6 flex gap-3">
        <span class="rounded-full bg-white/20 px-4 py-2 text-sm tabular-nums">
          Income {{ income() | currencyRs }}
        </span>
        <span class="rounded-full bg-white/20 px-4 py-2 text-sm tabular-nums">
          Expenses {{ expenses() | currencyRs }}
        </span>
      </div>
    </div>
  `
})
export class BalanceCardComponent {
  balance = input<Balance | null>(null);
  currentBalance = computed(() => Number(this.balance()?.current_balance ?? 0));
  income = computed(() => Number(this.balance()?.total_income ?? 0));
  expenses = computed(() => Number(this.balance()?.total_expenses ?? 0));
}
