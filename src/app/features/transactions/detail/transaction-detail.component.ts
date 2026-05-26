import { ChangeDetectionStrategy, Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { TransactionService } from '../../../core/services/transaction.service';
import { Transaction } from '../../../core/models/transaction.model';
import { CategoryIconComponent } from '../../../shared/components/category-icon/category-icon.component';
import { CurrencyRsPipe } from '../../../shared/pipes/currency-rs.pipe';
import { TransactionDatePipe } from '../../../shared/pipes/transaction-date.pipe';
import { MobileHeaderComponent } from '../../../shared/layout/mobile-header/mobile-header.component';
import { PageHeaderComponent } from '../../../shared/layout/page-header/page-header.component';

@Component({
  selector: 'app-transaction-detail',
  standalone: true,
  imports: [
    RouterLink,
    MatIconModule,
    CategoryIconComponent,
    CurrencyRsPipe,
    TransactionDatePipe,
    MobileHeaderComponent,
    PageHeaderComponent
  ],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-mobile-header title="Transaction" [showBack]="true" />

    <div class="ww-page-narrow space-y-5 py-4 md:py-6 lg:py-8">
      @if (loading()) {
        <p class="ww-muted text-center py-12">Loading…</p>
      } @else if (tx(); as t) {
        <app-page-header title="Transaction details" class="hidden lg:contents">
          <a
            [routerLink]="['/transactions', t.id, 'edit']"
            class="rounded-lg p-2 text-on-surface-variant transition hover:bg-surface-container-low"
            aria-label="Edit transaction"
          >
            <mat-icon>edit</mat-icon>
          </a>
        </app-page-header>

        <div class="flex items-start justify-between gap-3 lg:hidden">
          <div class="min-w-0">
            <h1 class="ww-display-title">Transaction</h1>
            <p class="ww-muted mt-1 capitalize">{{ t.type }}</p>
          </div>
          <a
            [routerLink]="['/transactions', t.id, 'edit']"
            class="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border-[0.5px] border-outline-variant text-on-surface-variant"
            aria-label="Edit transaction"
          >
            <mat-icon>edit</mat-icon>
          </a>
        </div>

        <div class="ww-card-padded flex items-center gap-4">
          <div
            class="flex h-14 w-14 shrink-0 items-center justify-center rounded-full"
            [style.background]="(t.category?.color ?? '#1D9E75') + '18'"
          >
            <app-category-icon
              [icon]="t.category?.icon ?? 'circle'"
              [color]="t.category?.color ?? '#1D9E75'"
            />
          </div>
          <div class="min-w-0 flex-1">
            <p class="truncate text-lg font-semibold text-on-surface">
              {{ t.note || t.category?.name || 'Transaction' }}
            </p>
            <p
              class="mt-1 text-2xl font-bold tabular-nums"
              [class.text-custom-teal]="t.type === 'income'"
              [class.text-danger-500]="t.type === 'expense'"
            >
              {{ t.type === 'income' ? '+' : '−' }}{{ t.amount | currencyRs }}
            </p>
          </div>
        </div>

        <dl class="ww-detail-list ww-card-padded space-y-0">
          <div class="ww-detail-row">
            <dt>Type</dt>
            <dd class="capitalize">{{ t.type }}</dd>
          </div>
          <div class="ww-detail-row">
            <dt>Amount</dt>
            <dd class="tabular-nums">{{ t.amount | currencyRs }}</dd>
          </div>
          <div class="ww-detail-row">
            <dt>Category</dt>
            <dd>{{ t.category?.name ?? '—' }}</dd>
          </div>
          <div class="ww-detail-row">
            <dt>Date</dt>
            <dd>{{ t.date | transactionDate }}</dd>
          </div>
          <div class="ww-detail-row">
            <dt>Note</dt>
            <dd>{{ t.note?.trim() || '—' }}</dd>
          </div>
        </dl>

        @if (receiptUrl(t); as receipt) {
          <div class="ww-card-padded">
            <p class="ww-label mb-2">Receipt</p>
            @if (receiptVisible()) {
              <div class="flex w-full items-center justify-center rounded-lg border-[0.5px] border-outline-variant bg-surface-container-lowest p-2">
                <img
                  [src]="receipt"
                  alt="Receipt"
                  class="mx-auto max-h-80 max-w-full rounded-lg object-contain"
                  (error)="hideReceipt()"
                />
              </div>
            } @else {
              <p class="text-sm text-on-surface-variant">Receipt image could not be loaded.</p>
            }
          </div>
        }
      }
    </div>
  `
})
export class TransactionDetailComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private txService = inject(TransactionService);

  tx = signal<Transaction | null>(null);
  loading = signal(true);
  receiptVisible = signal(true);

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (!id) return;
    void this.txService.getById(id).then((t) => {
      this.tx.set(t);
      this.receiptVisible.set(true);
      this.loading.set(false);
    });
  }

  hideReceipt() {
    this.receiptVisible.set(false);
  }

  receiptUrl(t: Transaction): string | null {
    const fallback = t as Transaction & { receiptUrl?: string | null };
    return t.receipt_url ?? fallback.receiptUrl ?? null;
  }
}
