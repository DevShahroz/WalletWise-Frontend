import { DecimalPipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, computed, effect, inject, signal } from '@angular/core';
import { MatBottomSheetRef } from '@angular/material/bottom-sheet';
import { MatIconModule } from '@angular/material/icon';
import { FormsModule } from '@angular/forms';
import { WalletStore } from '../../../store/wallet.store';
import { TransactionService } from '../../../core/services/transaction.service';
import { ToastService } from '../../../core/services/toast.service';
import { BudgetAlertService } from '../../../core/services/budget-alert.service';
import { CategoryService } from '../../../core/services/category.service';
import { Category } from '../../../core/models/category.model';

@Component({
  selector: 'app-quick-add',
  standalone: true,
  imports: [FormsModule, MatIconModule, DecimalPipe],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mx-auto w-full px-4 pb-8 pt-2 sm:px-6 lg:max-w-[600px]">
      <div class="mx-auto mb-3 h-1 w-10 rounded-full bg-outline-variant" aria-hidden="true"></div>
      <div class="mb-5 flex items-center justify-between border-b-[0.5px] border-outline-variant pb-4">
        <h2 class="text-lg font-semibold text-on-surface">Add transaction</h2>
        <button type="button" class="p-1 text-on-surface-variant" (click)="sheetRef.dismiss()" aria-label="Close">
          <mat-icon>close</mat-icon>
        </button>
      </div>

      <p class="ww-label">Amount</p>
      <p class="text-3xl font-semibold tabular-nums text-primary">Rs {{ (amount() ?? 0) | number: '1.2-2' }}</p>
      <input
        type="number"
        class="ww-input mt-2"
        placeholder="0.00"
        [ngModel]="amount()"
        (ngModelChange)="amount.set($event ? +$event : null)"
      />

      <div class="ww-segment mt-5">
        <button
          type="button"
          class="ww-segment-btn"
          [class.ww-segment-btn-active-purple]="type() === 'expense'"
          [class.ww-segment-btn-inactive]="type() !== 'expense'"
          (click)="type.set('expense')"
        >
          Expense
        </button>
        <button
          type="button"
          class="ww-segment-btn"
          [class.ww-segment-btn-active-purple]="type() === 'income'"
          [class.ww-segment-btn-inactive]="type() !== 'income'"
          (click)="type.set('income')"
        >
          Income
        </button>
      </div>

      <p class="ww-label mt-5">Category</p>
      <div class="flex flex-wrap gap-2">
        @for (cat of filteredCategories(); track cat.id) {
          <button
            type="button"
            class="rounded-full border-[0.5px] px-3 py-1.5 text-xs font-medium transition"
            [class.border-primary]="selectedCategory()?.id === cat.id"
            [class.bg-purple-soft]="selectedCategory()?.id === cat.id"
            [class.text-primary]="selectedCategory()?.id === cat.id"
            [class.border-outline-variant]="selectedCategory()?.id !== cat.id"
            [class.bg-surface-container-low]="selectedCategory()?.id !== cat.id"
            [class.text-on-surface-variant]="selectedCategory()?.id !== cat.id"
            (click)="selectedCategory.set(cat)"
          >
            {{ cat.name }}
          </button>
        }
      </div>

      <label class="ww-label mt-4" for="note">Note (optional)</label>
      <input
        id="note"
        class="ww-input"
        placeholder="Add a note (optional)"
        [ngModel]="note()"
        (ngModelChange)="note.set($event)"
      />

      <button type="button" class="ww-btn-primary mt-6 gap-2" [disabled]="saving() || !amount()" (click)="save()">
        <mat-icon class="!text-[20px]">check_circle</mat-icon>
        {{ saving() ? 'Saving...' : 'Save transaction' }}
      </button>
    </div>
  `
})
export class QuickAddComponent {
  sheetRef = inject(MatBottomSheetRef);
  private walletStore = inject(WalletStore);
  private categoryService = inject(CategoryService);
  private txService = inject(TransactionService);
  private toast = inject(ToastService);
  private budgetAlert = inject(BudgetAlertService);

  amount = signal<number | null>(null);
  type = signal<'expense' | 'income'>('expense');
  selectedCategory = signal<Category | null>(null);
  note = signal('');
  saving = signal(false);

  filteredCategories = computed(() => {
    const txnType = this.type();
    const seen = new Set<string>();
    return this.walletStore.categories().filter((c) => {
      if (c.type !== txnType && c.type !== 'both') return false;
      if (seen.has(c.id)) return false;
      seen.add(c.id);
      return true;
    });
  });

  constructor() {
    if (this.walletStore.categories().length === 0) {
      void this.categoryService.list().then((cats) => this.walletStore.setCategories(cats));
    }

    effect(() => {
      const selected = this.selectedCategory();
      if (!selected) return;
      const stillValid = this.filteredCategories().some((c) => c.id === selected.id);
      if (!stillValid) this.selectedCategory.set(null);
    });
  }

  async save() {
    const amt = this.amount();
    if (!amt) return;
    if (this.type() === 'expense') {
      const balance = await this.ensureCurrentBalance();
      if (amt > balance) {
        this.toast.error('Insufficient balance. You cannot record this expense.');
        return;
      }
    }
    this.saving.set(true);
    try {
      const created = await this.txService.create({
        type: this.type(),
        amount: amt,
        categoryId: this.selectedCategory()?.id,
        note: this.note() || undefined,
        date: new Date().toISOString().slice(0, 10)
      });
      this.walletStore.addTransaction(created);
      const now = new Date();
      const [balance, stats] = await Promise.all([
        this.txService.getBalance(),
        this.txService.getMonthlyStats(now.getFullYear(), now.getMonth() + 1)
      ]);
      this.walletStore.setBalance(balance);
      this.walletStore.setMonthlySummary(stats);
      this.toast.success('Transaction saved');
      if (this.type() === 'expense') {
        const txDate = new Date().toISOString().slice(0, 10);
        await this.budgetAlert.notifyAfterExpense(this.selectedCategory()?.id, txDate);
      }
      this.sheetRef.dismiss();
    } catch {
      this.toast.error('Could not save transaction');
    } finally {
      this.saving.set(false);
    }
  }

  private async ensureCurrentBalance(): Promise<number> {
    if (this.walletStore.balance()) {
      return Number(this.walletStore.currentBalance() ?? 0);
    }
    try {
      const latest = await this.txService.getBalance();
      this.walletStore.setBalance(latest);
      return Number(latest.current_balance ?? 0);
    } catch {
      return Number(this.walletStore.currentBalance() ?? 0);
    }
  }
}
