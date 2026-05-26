import { ChangeDetectionStrategy, Component, inject, OnDestroy, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { WalletStore } from '../../../store/wallet.store';
import { CategoryService } from '../../../core/services/category.service';
import { TransactionService } from '../../../core/services/transaction.service';
import { ToastService } from '../../../core/services/toast.service';
import { BudgetAlertService } from '../../../core/services/budget-alert.service';
import { Transaction } from '../../../core/models/transaction.model';
import { AmountInputComponent } from '../../../shared/components/amount-input/amount-input.component';
import { MobileHeaderComponent } from '../../../shared/layout/mobile-header/mobile-header.component';
import { PageHeaderComponent } from '../../../shared/layout/page-header/page-header.component';

@Component({
  selector: 'app-add-edit-transaction',
  standalone: true,
  imports: [FormsModule, AmountInputComponent, MobileHeaderComponent, PageHeaderComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-mobile-header [title]="editId() ? 'Edit transaction' : 'Add transaction'" [showBack]="true" />

    <div class="ww-page-narrow space-y-5 py-4 md:py-6 lg:py-8">
      <app-page-header
        [title]="editId() ? 'Edit transaction' : 'Add transaction'"
        class="hidden lg:contents"
      />

      <div class="ww-segment">
        <button
          type="button"
          class="ww-segment-btn"
          [class.bg-danger-500]="type() === 'expense'"
          [class.text-white]="type() === 'expense'"
          [class.ww-segment-btn-inactive]="type() !== 'expense'"
          (click)="type.set('expense')"
        >
          Expense
        </button>
        <button
          type="button"
          class="ww-segment-btn"
          [class.bg-primary-500]="type() === 'income'"
          [class.text-white]="type() === 'income'"
          [class.ww-segment-btn-inactive]="type() !== 'income'"
          (click)="type.set('income')"
        >
          Income
        </button>
      </div>

      <app-amount-input [(amount)]="amount" />

      <div>
        <p class="ww-label">Category</p>
        <div class="grid grid-cols-2 gap-2 sm:grid-cols-3">
          @for (c of categories(); track c.id) {
            <button
              type="button"
              class="rounded-xl border px-3 py-2.5 text-xs font-medium transition"
              [class.border-primary-500]="categoryId() === c.id"
              [class.bg-primary-500/10]="categoryId() === c.id"
              [class.border-slate-200]="categoryId() !== c.id"
              (click)="categoryId.set(c.id)"
            >
              {{ c.name }}
            </button>
          }
        </div>
      </div>

      <div>
        <label class="ww-label" for="date">Date</label>
        <input id="date" type="date" class="ww-input" [ngModel]="date()" (ngModelChange)="date.set($event)" />
      </div>

      <div>
        <label class="ww-label" for="note">Note</label>
        <textarea
          id="note"
          class="ww-input min-h-[5rem] resize-y"
          placeholder="Optional description"
          [ngModel]="note()"
          (ngModelChange)="note.set($event)"
        ></textarea>
      </div>

      <div>
        <label class="ww-label" for="receipt">Receipt (optional)</label>
        <input
          id="receipt"
          type="file"
          accept="image/*"
          class="sr-only"
          (change)="onFile($event)"
        />
        <label
          for="receipt"
          class="ww-input flex cursor-pointer items-center justify-center text-center text-sm text-on-surface-variant"
        >
          {{ receiptFileName() || 'Choose a file' }}
        </label>
        @if (receiptPreviewUrl(); as preview) {
          <div class="mt-3 overflow-hidden rounded-lg border-[0.5px] border-outline-variant bg-surface-container-lowest p-2">
            <p class="mb-2 text-xs font-medium text-on-surface-variant">Receipt preview</p>
            <img [src]="preview" alt="Receipt preview" class="max-h-64 w-full rounded-md object-contain" />
          </div>
        }
      </div>

      <button type="button" class="ww-btn-primary" (click)="save()">Save transaction</button>
    </div>
  `
})
export class AddEditTransactionComponent implements OnInit, OnDestroy {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private categoryService = inject(CategoryService);
  private txService = inject(TransactionService);
  private walletStore = inject(WalletStore);
  private toast = inject(ToastService);
  private budgetAlert = inject(BudgetAlertService);

  editId = signal<string | null>(null);
  type = signal<'income' | 'expense'>('expense');
  amount = signal<number | null>(null);
  categoryId = signal<string | undefined>(undefined);
  date = signal(new Date().toISOString().slice(0, 10));
  note = signal('');
  receiptFile = signal<File | null>(null);
  receiptFileName = signal('');
  receiptPreviewUrl = signal<string | null>(null);
  originalTransaction = signal<Transaction | null>(null);
  private localPreviewUrl: string | null = null;

  categories = () =>
    this.walletStore.categories().filter((c) => c.type === this.type() || c.type === 'both');

  ngOnInit() {
    if (this.walletStore.categories().length === 0) {
      void this.categoryService.list().then((cats) => this.walletStore.setCategories(cats));
    }

    const id = this.route.snapshot.paramMap.get('id');
    if (id && id !== 'add') {
      this.editId.set(id);
      void this.txService.getById(id).then((t) => {
        this.originalTransaction.set(t);
        this.type.set(t.type);
        this.amount.set(Number(t.amount));
        this.categoryId.set(t.category_id ?? undefined);
        this.date.set(t.date);
        this.note.set(t.note ?? '');
        this.receiptPreviewUrl.set(t.receipt_url ?? null);
        if (t.receipt_url) this.receiptFileName.set('Current receipt attached');
      });
    }
  }

  ngOnDestroy() {
    this.revokeLocalPreview();
  }

  onFile(ev: Event) {
    const f = (ev.target as HTMLInputElement).files?.[0];
    if (!f) return;
    this.receiptFile.set(f);
    this.receiptFileName.set(f.name);
    this.revokeLocalPreview();
    this.localPreviewUrl = URL.createObjectURL(f);
    this.receiptPreviewUrl.set(this.localPreviewUrl);
  }

  async save() {
    const amount = Number(this.amount() ?? 0);
    if (!Number.isFinite(amount) || amount <= 0) {
      this.toast.error('Please enter a valid amount.');
      return;
    }
    if (this.type() === 'expense') {
      const maxExpense = await this.getAllowedExpenseAmount();
      if (amount > maxExpense) {
        this.toast.error('Insufficient balance. You cannot record this expense.');
        return;
      }
    }

    const body = {
      type: this.type(),
      amount,
      categoryId: this.categoryId(),
      date: this.date(),
      note: this.note() || undefined
    };
    try {
      let saved;
      if (this.editId()) {
        saved = await this.txService.update(this.editId()!, body);
      } else {
        saved = await this.txService.create(body);
      }
      if (this.receiptFile() && saved.id) {
        saved = await this.txService.uploadReceipt(saved.id, this.receiptFile()!);
      }
      this.walletStore.setBalance(await this.txService.getBalance());
      if (this.type() === 'expense') {
        await this.budgetAlert.notifyAfterExpense(this.categoryId(), this.date());
      }
      await this.router.navigate(['/transactions']);
    } catch {
      this.toast.error('Could not save transaction');
    }
  }

  private async getAllowedExpenseAmount(): Promise<number> {
    let currentBalance = Number(this.walletStore.currentBalance() ?? 0);
    if (!this.walletStore.balance()) {
      try {
        const latest = await this.txService.getBalance();
        this.walletStore.setBalance(latest);
        currentBalance = Number(latest.current_balance ?? 0);
      } catch {
        currentBalance = 0;
      }
    }

    const original = this.originalTransaction();
    const originalExpense = original?.type === 'expense' ? Number(original.amount ?? 0) : 0;
    const originalIncome = original?.type === 'income' ? Number(original.amount ?? 0) : 0;

    return Math.max(0, currentBalance + originalExpense - originalIncome);
  }

  private revokeLocalPreview() {
    if (!this.localPreviewUrl) return;
    URL.revokeObjectURL(this.localPreviewUrl);
    this.localPreviewUrl = null;
  }
}
