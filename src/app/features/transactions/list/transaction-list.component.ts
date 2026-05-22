import { ChangeDetectionStrategy, Component, computed, inject, OnInit, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { WalletStore } from '../../../store/wallet.store';
import { TransactionService } from '../../../core/services/transaction.service';
import { TransactionRowComponent } from '../../../shared/components/transaction-row/transaction-row.component';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { Transaction } from '../../../core/models/transaction.model';
import { MobileHeaderComponent } from '../../../shared/layout/mobile-header/mobile-header.component';
import { PageHeaderComponent } from '../../../shared/layout/page-header/page-header.component';

@Component({
  selector: 'app-transaction-list',
  standalone: true,
  imports: [
    RouterLink,
    FormsModule,
    TransactionRowComponent,
    EmptyStateComponent,
    MobileHeaderComponent,
    PageHeaderComponent
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-mobile-header title="Transactions" [showBack]="true" />

    <div class="ww-page space-y-5 py-5 md:py-7 lg:py-8">
      <app-page-header title="Transactions" subtitle="Your full history" class="hidden lg:contents">
        <a routerLink="/transactions/add" class="ww-btn-primary !w-auto !py-2.5 px-6 text-sm">Add</a>
      </app-page-header>

      <a routerLink="/transactions/add" class="ww-btn-primary md:hidden">Add transaction</a>

      <div class="flex flex-wrap gap-2">
        @for (t of filterOptions; track t) {
          <button
            type="button"
            class="ww-chip capitalize"
            [class.ww-chip-active]="filterType() === t"
            [class.ww-chip-inactive]="filterType() !== t"
            (click)="filterType.set(t)"
          >
            {{ t }}
          </button>
        }
      </div>

      <input
        class="ww-input max-w-full sm:max-w-md"
        placeholder="Search notes..."
        [ngModel]="search()"
        (ngModelChange)="onSearch($event)"
      />

      @if (grouped().length === 0) {
        <app-empty-state
          icon="receipt_long"
          title="No transactions"
          description="Add your first transaction to get started"
          ctaLabel="Add transaction"
          (ctaAction)="goAdd()"
        />
      }

      @for (group of grouped(); track group.date) {
        <div>
          <p class="mb-2 px-1 text-xs font-semibold uppercase tracking-wide text-slate-500">{{ group.date }}</p>
          <div class="ww-card overflow-hidden">
            @for (tx of group.items; track tx.id) {
              <app-transaction-row [transaction]="tx" variant="list" />
            }
          </div>
        </div>
      }

      @if (hasMore()) {
        <button type="button" class="ww-btn-secondary w-full" (click)="loadMore()">Load more</button>
      }
    </div>
  `
})
export class TransactionListComponent implements OnInit {
  walletStore = inject(WalletStore);
  private txService = inject(TransactionService);
  private router = inject(Router);

  filterOptions = ['all', 'income', 'expense'] as const;
  filterType = signal<'all' | 'income' | 'expense'>('all');
  search = signal('');
  page = signal(1);
  hasMore = signal(false);

  grouped = computed(() => {
    let list = this.walletStore.transactions();
    const ft = this.filterType();
    if (ft !== 'all') list = list.filter((x) => x.type === ft);
    const q = this.search().toLowerCase();
    if (q) list = list.filter((x) => (x.note ?? '').toLowerCase().includes(q));
    const map = new Map<string, Transaction[]>();
    list.forEach((tx) => {
      const d = tx.date;
      if (!map.has(d)) map.set(d, []);
      map.get(d)!.push(tx);
    });
    return [...map.entries()].map(([date, items]) => ({ date, items }));
  });

  ngOnInit() {
    void this.reload();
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
