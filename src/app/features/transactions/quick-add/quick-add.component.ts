import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { MatBottomSheetRef } from '@angular/material/bottom-sheet';
import { MatButtonModule } from '@angular/material/button';
import { FormsModule } from '@angular/forms';
import { WalletStore } from '../../../store/wallet.store';
import { TransactionService } from '../../../core/services/transaction.service';
import { ToastService } from '../../../core/services/toast.service';
import { AmountInputComponent } from '../../../shared/components/amount-input/amount-input.component';
import { Category } from '../../../core/models/category.model';

@Component({
  selector: 'app-quick-add',
  standalone: true,
  imports: [MatButtonModule, FormsModule, AmountInputComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="p-6 pb-8">
      <h2 class="text-xl font-semibold text-slate-900 dark:text-white">Quick add</h2>
      <div class="mt-4 flex gap-2">
        <button
          type="button"
          class="flex-1 rounded-xl py-2 text-sm font-medium"
          [class.bg-[#E24B4A]]="type() === 'expense'"
          [class.text-white]="type() === 'expense'"
          [class.bg-slate-100]="type() !== 'expense'"
          (click)="type.set('expense')"
        >
          Expense
        </button>
        <button
          type="button"
          class="flex-1 rounded-xl py-2 text-sm font-medium"
          [class.bg-[#1D9E75]]="type() === 'income'"
          [class.text-white]="type() === 'income'"
          [class.bg-slate-100]="type() !== 'income'"
          (click)="type.set('income')"
        >
          Income
        </button>
      </div>
      <div class="mt-6">
        <app-amount-input [(amount)]="amount" />
      </div>
      <div class="mt-4 flex flex-wrap gap-2">
        @for (cat of filteredCategories(); track cat.id) {
          <button
            type="button"
            class="rounded-full px-3 py-1 text-xs"
            [class.ring-2]="selectedCategory()?.id === cat.id"
            [class.ring-[#1D9E75]]="selectedCategory()?.id === cat.id"
            [style.background-color]="cat.color + '22'"
            (click)="selectedCategory.set(cat)"
          >
            {{ cat.name }}
          </button>
        }
      </div>
      <input
        class="mt-4 w-full rounded-xl border border-slate-200 px-4 py-2 dark:border-slate-700 dark:bg-slate-900"
        placeholder="Note (optional)"
        [ngModel]="note()"
        (ngModelChange)="note.set($event)"
      />
      <button
        mat-flat-button
        class="mt-6 w-full !bg-[#1D9E75]"
        [disabled]="saving() || !amount()"
        (click)="save()"
      >
        Save transaction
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
