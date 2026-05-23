import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Transaction } from '../../../core/models/transaction.model';
import { CategoryIconComponent } from '../category-icon/category-icon.component';
import { CurrencyRsPipe } from '../../pipes/currency-rs.pipe';
import { TransactionDatePipe } from '../../pipes/transaction-date.pipe';

@Component({
  selector: 'app-transaction-row',
  standalone: true,
  imports: [CategoryIconComponent, CurrencyRsPipe, TransactionDatePipe, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <a
      [routerLink]="['/transactions', transaction().id]"
      [class]="
        variant() === 'card'
          ? 'ww-card flex items-center justify-between gap-3 p-4'
          : 'flex items-center justify-between gap-3 border-b-[0.5px] border-outline-variant px-4 py-3.5 last:border-b-0 active:bg-surface-container-low dark:border-zinc-700 dark:active:bg-zinc-800'
      "
    >
      <div class="flex min-w-0 flex-1 items-center gap-3">
        <div
          class="flex h-11 w-11 shrink-0 items-center justify-center rounded-full"
          [style.background]="(transaction().category?.color ?? '#1D9E75') + '18'"
        >
          <app-category-icon
            [icon]="transaction().category?.icon ?? 'circle'"
            [color]="transaction().category?.color ?? '#1D9E75'"
          />
        </div>
        <div class="min-w-0">
          <p class="truncate font-medium text-on-surface dark:text-white">
            {{ transaction().note || transaction().category?.name || 'Transaction' }}
          </p>
          <div class="mt-0.5 flex flex-wrap items-center gap-1.5">
            @if (transaction().category?.name) {
              <span
                class="ww-category-chip !mt-0"
                [class.bg-success-soft]="transaction().type === 'income'"
                [class.text-custom-teal]="transaction().type === 'income'"
                [class.bg-surface-container]="transaction().type === 'expense'"
                [class.text-on-surface-variant]="transaction().type === 'expense'"
              >
                {{ transaction().category?.name }}
              </span>
            }
            <time class="ww-tx-date" [attr.datetime]="transaction().date">{{ transaction().date | transactionDate }}</time>
          </div>
        </div>
      </div>
      <p
        class="shrink-0 text-sm font-semibold tabular-nums"
        [class.ww-amount-income]="transaction().type === 'income'"
        [class.ww-amount-expense]="transaction().type === 'expense'"
      >
        {{ transaction().type === 'income' ? '+' : '−' }}{{ transaction().amount | currencyRs }}
      </p>
    </a>
  `
})
export class TransactionRowComponent {
  transaction = input.required<Transaction>();
  variant = input<'card' | 'list'>('list');
}
