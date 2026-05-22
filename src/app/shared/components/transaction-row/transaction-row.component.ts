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
      class="flex items-center gap-4 rounded-2xl border border-slate-100 bg-white p-4 transition hover:border-slate-200 dark:border-slate-800 dark:bg-slate-900"
    >
      <app-category-icon
        [icon]="transaction().category?.icon ?? 'circle'"
        [color]="transaction().category?.color ?? '#1D9E75'"
      />
      <div class="min-w-0 flex-1">
        <p class="truncate font-medium text-slate-900 dark:text-white">
          {{ transaction().note || transaction().category?.name || 'Transaction' }}
        </p>
        <p class="text-sm text-slate-500">{{ transaction().category?.name }} · {{ transaction().date | relativeDate }}</p>
      </div>
      <p
        class="shrink-0 font-semibold tabular-nums"
        [class.text-[#1D9E75]]="transaction().type === 'income'"
        [class.text-[#E24B4A]]="transaction().type === 'expense'"
      >
        {{ transaction().type === 'income' ? '+' : '-' }}{{ transaction().amount | currencyRs }}
      </p>
    </a>
  `
})
export class TransactionRowComponent {
  transaction = input.required<Transaction>();
}
