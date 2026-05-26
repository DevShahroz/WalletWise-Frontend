import { ChangeDetectionStrategy, Component, computed, inject, OnInit, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { WalletStore } from '../../../store/wallet.store';
import { TransactionService } from '../../../core/services/transaction.service';
import { TransactionRowComponent } from '../../../shared/components/transaction-row/transaction-row.component';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { Transaction } from '../../../core/models/transaction.model';
import { PageHeaderComponent } from '../../../shared/layout/page-header/page-header.component';
import {
  currentYearMonth,
  formatTransactionGroupLabel,
  formatYearMonthLabel,
  yearMonthFromDate
} from '../../../core/utils/date.utils';
import { sortTransactionsNewestFirst } from '../../../core/utils/transaction.utils';

@Component({
  selector: 'app-transaction-list',
  standalone: true,
  imports: [
    RouterLink,
    FormsModule,
    MatIconModule,
    TransactionRowComponent,
    EmptyStateComponent,
    PageHeaderComponent
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header
      class="sticky top-0 z-50 flex items-center justify-between border-b-[0.5px] border-outline-variant bg-background px-4 py-4 lg:hidden"
    >
      <div class="flex items-center gap-2">
        <mat-icon class="text-secondary">receipt_long</mat-icon>
        <h1 class="text-xl font-bold text-primary">Transactions</h1>
      </div>
      <button type="button" class="rounded-lg p-2 text-on-surface-variant" aria-label="Filters">
        <mat-icon>tune</mat-icon>
      </button>
    </header>

    <div class="ww-page space-y-4 py-4 md:py-7 lg:py-8">
      <app-page-header title="Transactions" subtitle="Your full history" class="hidden lg:contents">
        <a routerLink="/transactions/add" class="ww-btn-primary !h-10 !w-auto px-6 text-sm">Add</a>
      </app-page-header>

      <div class="ww-search-wrap">
        <mat-icon>search</mat-icon>
        <input
          class="ww-search-input"
          placeholder="Search transactions..."
          [ngModel]="search()"
          (ngModelChange)="onSearch($event)"
        />
      </div>

      <div class="flex gap-2 overflow-x-auto pb-1">
        @for (chip of filterChips; track chip.id) {
          <button
            type="button"
            class="ww-chip capitalize"
            [class.ww-chip-active]="filterType() === chip.id"
            [class.ww-chip-inactive]="filterType() !== chip.id"
            (click)="filterType.set(chip.id)"
          >
            {{ chip.label }}
          </button>
        }
      </div>

      <div class="ww-date-filter">
        <p class="ww-date-filter-title">
          <mat-icon class="text-secondary">calendar_month</mat-icon>
          Filter by date
        </p>
        <div class="ww-date-filter-grid">
          <div>
            <label class="ww-label" for="tx-filter-month">Month</label>
            <input
              id="tx-filter-month"
              type="month"
              class="ww-input ww-date-filter-input"
              [ngModel]="viewMonth()"
              (ngModelChange)="onMonthChange($event)"
            />
          </div>
          <div>
            <label class="ww-label" for="tx-filter-day">Specific day</label>
            <input
              id="tx-filter-day"
              type="date"
              class="ww-input ww-date-filter-input"
              [ngModel]="filterDay() ?? ''"
              (ngModelChange)="onDayChange($event)"
              [min]="dayMin()"
              [max]="dayMax()"
            />
          </div>
        </div>
        @if (filterDay()) {
          <button type="button" class="ww-date-filter-clear" (click)="clearDayFilter()">Clear day · show full month</button>
        }
      </div>

      @if (grouped().length === 0) {
        <app-empty-state
          icon="receipt_long"
          title="No transactions"
          description="Add your first transaction to get started"
          ctaLabel="Add transaction"
          (ctaAction)="goAdd()"
        />
      }

      @for (group of grouped(); track group.dateKey) {
        <div>
          <p class="ww-date-group">{{ group.label }}</p>
          <div class="ww-card overflow-hidden">
            @for (tx of group.items; track tx.id) {
              <app-transaction-row [transaction]="tx" variant="list" />
            }
          </div>
        </div>
      }

      <p class="flex items-center justify-center gap-2 py-4 text-center text-xs ww-muted">
        <mat-icon class="!text-[16px]">history</mat-icon>
        {{ filterSummary() }}
      </p>

      @if (hasMore()) {
        <button type="button" class="ww-btn-secondary" (click)="loadMore()">Load more</button>
      }
    </div>
  `
})
export class TransactionListComponent implements OnInit {
  walletStore = inject(WalletStore);
  private txService = inject(TransactionService);
  private router = inject(Router);

  filterChips = [
    { id: 'all' as const, label: 'All' },
    { id: 'income' as const, label: 'Income' },
    { id: 'expense' as const, label: 'Expenses' }
  ];

  filterType = signal<'all' | 'income' | 'expense'>('all');
  viewMonth = signal(currentYearMonth());
  filterDay = signal<string | null>(null);
  search = signal('');
  page = signal(1);
  hasMore = signal(false);

  monthLabel = computed(() => formatYearMonthLabel(this.viewMonth()));

  dayMin = computed(() => `${this.viewMonth()}-01`);

  dayMax = computed(() => {
    const [y, m] = this.viewMonth().split('-').map(Number);
    const last = new Date(y, m, 0).getDate();
    return `${this.viewMonth()}-${String(last).padStart(2, '0')}`;
  });

  filterSummary = computed(() => {
    if (this.filterDay()) {
      return `Showing transactions on ${formatTransactionGroupLabel(this.filterDay()!)}`;
    }
    return `Showing transactions for ${this.monthLabel()}`;
  });

  grouped = computed(() => {
    const ym = this.viewMonth();
    const day = this.filterDay();
    let list = this.walletStore.transactions().filter((x) => {
      const key = x.date.slice(0, 10);
      if (day) return key === day;
      return key.startsWith(ym);
    });
    const ft = this.filterType();
    if (ft === 'income' || ft === 'expense') {
      list = list.filter((x) => x.type === ft);
    }
    const q = this.search().toLowerCase();
    if (q) {
      list = list.filter(
        (x) =>
          (x.note ?? '').toLowerCase().includes(q) ||
          (x.category?.name ?? '').toLowerCase().includes(q)
      );
    }
    const map = new Map<string, Transaction[]>();
    list.forEach((tx) => {
      const dateKey = tx.date.slice(0, 10);
      if (!map.has(dateKey)) map.set(dateKey, []);
      map.get(dateKey)!.push(tx);
    });
    return [...map.entries()]
      .sort(([a], [b]) => b.localeCompare(a))
      .map(([dateKey, items]) => ({
        dateKey,
        label: formatTransactionGroupLabel(dateKey),
        items: sortTransactionsNewestFirst(items)
      }));
  });

  ngOnInit() {
    void this.reload();
  }

  onMonthChange(ym: string) {
    if (!ym) return;
    this.viewMonth.set(ym);
    const day = this.filterDay();
    if (day && !day.startsWith(ym)) {
      this.filterDay.set(null);
    }
  }

  onDayChange(value: string) {
    this.filterDay.set(value?.trim() ? value.slice(0, 10) : null);
    if (value) {
      this.viewMonth.set(yearMonthFromDate(value));
    }
  }

  clearDayFilter() {
    this.filterDay.set(null);
  }

  onSearch(v: string) {
    this.search.set(v);
  }

  goAdd() {
    void this.router.navigate(['/transactions/add']);
  }

  async reload(append = false) {
    const res = await this.txService.list({ page: this.page(), limit: 20 });
    if (append) {
      const byId = new Map(this.walletStore.transactions().map((t) => [t.id, t]));
      for (const t of res.transactions) {
        byId.set(t.id, t);
      }
      this.walletStore.setTransactions([...byId.values()]);
    } else {
      this.walletStore.setTransactions(res.transactions);
    }
    this.hasMore.set(this.walletStore.transactions().length < res.total);
  }

  loadMore() {
    this.page.update((p) => p + 1);
    void this.reload(true);
  }
}
