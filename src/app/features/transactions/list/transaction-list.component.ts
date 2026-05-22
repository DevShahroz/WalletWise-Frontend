import { ChangeDetectionStrategy, Component, computed, inject, OnInit, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { WalletStore } from '../../../store/wallet.store';
import { TransactionService } from '../../../core/services/transaction.service';
import { TransactionRowComponent } from '../../../shared/components/transaction-row/transaction-row.component';
import { EmptyStateComponent } from '../../../shared/components/empty-state/empty-state.component';
import { Transaction } from '../../../core/models/transaction.model';

@Component({
  selector: 'app-transaction-list',
  standalone: true,
  imports: [RouterLink, FormsModule, TransactionRowComponent, EmptyStateComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mx-auto max-w-3xl space-y-4">
      <div class="flex items-center justify-between">
        <h1 class="text-2xl font-bold">Transactions</h1>
        <a routerLink="/transactions/add" class="rounded-xl bg-[#1D9E75] px-4 py-2 text-sm text-white">Add</a>
      </div>
      <div class="flex gap-2">
        @for (t of filterOptions; track t) {
          <button
            type="button"
            class="rounded-full px-4 py-1 text-sm capitalize"
            [class.bg-[#1D9E75]]="filterType() === t"
            [class.text-white]="filterType() === t"
            (click)="filterType.set(t)"
          >
            {{ t }}
          </button>
        }
      </div>
      <input class="w-full rounded-xl border px-4 py-2 dark:border-slate-700 dark:bg-slate-900" placeholder="Search notes..." [ngModel]="search()" (ngModelChange)="onSearch($event)" />
      @if (grouped().length === 0) {
        <app-empty-state icon="receipt_long" title="No transactions" description="Add your first transaction" ctaLabel="Add transaction" (ctaAction)="goAdd()" />
      }
      @for (group of grouped(); track group.date) {
        <div>
          <p class="mb-2 text-sm font-medium text-slate-500">{{ group.date }}</p>
          <div class="space-y-2">
            @for (tx of group.items; track tx.id) {
              <app-transaction-row [transaction]="tx" />
            }
          </div>
        </div>
      }
      @if (hasMore()) {
        <button type="button" class="w-full rounded-xl border py-2" (click)="loadMore()">Load more</button>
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
  loading = signal(false);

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
    this.loading.set(true);
    const res = await this.txService.list({ page: this.page(), limit: 20 });
    this.walletStore.setTransactions(res.transactions);
    this.hasMore.set(res.transactions.length < res.total);
    this.loading.set(false);
  }

  loadMore() {
    this.page.update((p) => p + 1);
    void this.reload();
  }
}
