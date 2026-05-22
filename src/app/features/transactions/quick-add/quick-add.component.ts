import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { MatBottomSheetRef } from '@angular/material/bottom-sheet';
import { FormsModule } from '@angular/forms';
import { WalletStore } from '../../../store/wallet.store';
import { TransactionService } from '../../../core/services/transaction.service';
import { ToastService } from '../../../core/services/toast.service';
import { AmountInputComponent } from '../../../shared/components/amount-input/amount-input.component';
import { Category } from '../../../core/models/category.model';

@Component({
  selector: 'app-quick-add',
  standalone: true,
  imports: [FormsModule, AmountInputComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="px-4 pb-8 pt-2 sm:px-6">
      <div class="mx-auto mb-4 h-1 w-10 rounded-full bg-slate-300 dark:bg-slate-600" aria-hidden="true"></div>
      <h2 class="text-xl font-semibold text-slate-900 dark:text-white">Quick add</h2>
      <p class="ww-muted mt-1">Log income or expense in seconds</p>

      <div class="ww-segment mt-5">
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

      <div class="mt-6">
        <app-amount-input [(amount)]="amount" />
      </div>

      <p class="ww-label mt-5">Category</p>
      <div class="flex flex-wrap gap-2">
        @for (cat of filteredCategories(); track cat.id) {
          <button
            type="button"
            class="rounded-full px-3 py-1.5 text-xs font-medium transition"
            [class.ring-2]="selectedCategory()?.id === cat.id"
            [class.ring-primary-500]="selectedCategory()?.id === cat.id"
            [style.background-color]="cat.color + '22'"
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
        placeholder="What was this for?"
        [ngModel]="note()"
        (ngModelChange)="note.set($event)"
      />

      <button
        type="button"
        class="ww-btn-primary mt-6"
        [disabled]="saving() || !amount()"
        (click)="save()"
      >
        {{ saving() ? 'Saving...' : 'Save transaction' }}
      </button>
    </div>
  `
})
export class QuickAddComponent {
  private sheetRef = inject(MatBottomSheetRef);
  private walletStore = inject(WalletStore);
  private txService = inject(TransactionService);
  private toast = inject(ToastService);

  amount = signal<number | null>(null);
  type = signal<'expense' | 'income'>('expense');
  selectedCategory = signal<Category | null>(null);
  note = signal('');
  saving = signal(false);

  filteredCategories = computed(() =>
    this.walletStore.categories().filter((c) => c.type === this.type() || c.type === 'both')
  );

  async save() {
    const amt = this.amount();
    if (!amt) return;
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
      const balance = await this.txService.getBalance();
      this.walletStore.setBalance(balance);
      this.toast.success('Transaction saved');
      this.sheetRef.dismiss();
    } catch {
      this.toast.error('Could not save transaction');
    } finally {
      this.saving.set(false);
    }
  }
}
