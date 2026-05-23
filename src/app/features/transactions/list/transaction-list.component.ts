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

      @if (grouped().length === 0) {
        <app-empty-state
          icon="receipt_long"
          title="No transactions"
          description="Add your first transaction to get started"
          ctaLabel="Add transaction"
          (ctaAction)="goAdd()"
        />
      }

      @for (group of grouped(); track group.label) {
        <div>
          <p class="ww-date-group">{{ group.label }}</p>
          <div class="ww-card overflow-hidden">
            @for (tx of group.items; track tx.id) {
              <app-transaction-row [transaction]="tx" variant="list" />
            }
          </div>
        </div>
      }

      <p class="flex items-center justify-center gap-2 py-4 text-center text-xs text-on-surface-variant">
        <mat-icon class="!text-[16px]">history</mat-icon>
        Viewing transactions from the last 30 days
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
    { id: 'month' as const, label: 'This month' },
    { id: 'income' as const, label: 'Income' },
    { id: 'expense' as const, label: 'Expenses' }
  ];

  filterType = signal<'all' | 'month' | 'income' | 'expense'>('all');
  search = signal('');
  page = signal(1);
  hasMore = signal(false);

  grouped = computed(() => {
    let list = this.walletStore.transactions();
    const ft = this.filterType();
    if (ft === 'income' || ft === 'expense') {
      list = list.filter((x) => x.type === ft);
    } else if (ft === 'month') {
      const now = new Date();
      const ym = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
      list = list.filter((x) => x.date.startsWith(ym));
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
      const label = this.groupLabel(tx.date);
      if (!map.has(label)) map.set(label, []);
      map.get(label)!.push(tx);
    });
    return [...map.entries()].map(([label, items]) => ({ label, items }));
  });

  ngOnInit() {
    void this.reload();
  }

  groupLabel(isoDate: string): string {
    const today = new Date().toISOString().slice(0, 10);
    const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
    if (isoDate === today) return 'Today';
    if (isoDate === yesterday) return 'Yesterday';
    return new Date(isoDate + 'T12:00:00').toLocaleDateString('en-PK', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  }

  onSearch(v: string) {
    this.search.set(v);
  }

  goAdd() {
    void this.router.navigate(['/transactions/add']);
  }

  async reload() {
    const res = await this.txService.list({ page: this.page(), limit: 20 });
    this.walletStore.setTransactions(res.transactions);
    this.hasMore.set(res.transactions.length < res.total);
  }

  loadMore() {
    this.page.update((p) => p + 1);
    void this.reload();
  }
}
