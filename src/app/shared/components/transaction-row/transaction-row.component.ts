import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Transaction } from '../../../core/models/transaction.model';
import { CategoryIconComponent } from '../category-icon/category-icon.component';
import { CurrencyRsPipe } from '../../pipes/currency-rs.pipe';
import { RelativeDatePipe } from '../../pipes/relative-date.pipe';

@Component({
  selector: 'app-transaction-row',
  standalone: true,
  imports: [CategoryIconComponent, CurrencyRsPipe, RelativeDatePipe, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <a
      [routerLink]="['/transactions', transaction().id]"
      [class]="variant() === 'card'
        ? 'ww-card flex items-center justify-between gap-3 p-4 transition hover:border-custom-teal/30'
        : 'flex items-center justify-between gap-3 border-b border-zinc-100/80 px-4 py-4 transition last:border-b-0 hover:bg-zinc-50/80 dark:border-zinc-800 dark:hover:bg-zinc-800/50'"
    >
      <div class="flex min-w-0 flex-1 items-center gap-4">
        <div
          class="flex h-11 w-11 shrink-0 items-center justify-center rounded-full ring-1 ring-zinc-100 dark:ring-zinc-700"
          [style.background]="(transaction().category?.color ?? '#1D9E75') + '18'"
        >
          <app-category-icon
            [icon]="transaction().category?.icon ?? 'circle'"
            [color]="transaction().category?.color ?? '#1D9E75'"
          />
        </div>
        <div class="min-w-0">
          <p class="truncate font-semibold text-zinc-900 dark:text-white">
            {{ transaction().note || transaction().category?.name || 'Transaction' }}
          </p>
          <p class="mt-0.5 text-xs text-zinc-500">{{ transaction().date | relativeDate }}</p>
        </div>
      </div>
      <p
        class="shrink-0 rounded-lg px-2 py-1 text-sm font-bold tabular-nums"
        [class.bg-success-soft]="transaction().type === 'income'"
        [class.text-custom-teal]="transaction().type === 'income'"
        [class.text-zinc-800]="transaction().type === 'expense'"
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
