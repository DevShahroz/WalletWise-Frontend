import { ChangeDetectionStrategy, Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { WalletStore } from '../../../store/wallet.store';
import { TransactionService } from '../../../core/services/transaction.service';
import { AmountInputComponent } from '../../../shared/components/amount-input/amount-input.component';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { MatDialog } from '@angular/material/dialog';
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
          class="ww-input cursor-pointer file:mr-3 file:rounded-lg file:border-0 file:bg-primary-500/10 file:px-3 file:py-1 file:text-sm file:font-medium file:text-primary-600"
          (change)="onFile($event)"
        />
      </div>

      <button type="button" class="ww-btn-primary" (click)="save()">Save transaction</button>
      @if (editId()) {
        <button type="button" class="ww-btn-danger-outline w-full" (click)="remove()">Delete transaction</button>
      }
    </div>
  `
})
export class AddEditTransactionComponent implements OnInit {
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private txService = inject(TransactionService);
  private walletStore = inject(WalletStore);
  private dialog = inject(MatDialog);

  editId = signal<string | null>(null);
  type = signal<'income' | 'expense'>('expense');
  amount = signal<number | null>(null);
  categoryId = signal<string | undefined>(undefined);
  date = signal(new Date().toISOString().slice(0, 10));
  note = signal('');
  receiptFile = signal<File | null>(null);

  categories = () =>
    this.walletStore.categories().filter((c) => c.type === this.type() || c.type === 'both');

  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id && id !== 'add') {
      this.editId.set(id);
      void this.txService.getById(id).then((t) => {
        this.type.set(t.type);
        this.amount.set(Number(t.amount));
        this.categoryId.set(t.category_id ?? undefined);
        this.date.set(t.date);
        this.note.set(t.note ?? '');
      });
    }
  }

  onFile(ev: Event) {
    const f = (ev.target as HTMLInputElement).files?.[0];
    if (f) this.receiptFile.set(f);
  }

  async save() {
    const body = {
      type: this.type(),
      amount: this.amount(),
      categoryId: this.categoryId(),
      date: this.date(),
      note: this.note() || undefined
    };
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
    await this.router.navigate(['/transactions']);
  }

  async remove() {
    const ref = this.dialog.open(ConfirmDialogComponent, {
      data: { title: 'Delete transaction', message: 'This cannot be undone.' }
    });
    const ok = await ref.afterClosed().toPromise();
    if (ok && this.editId()) {
      await this.txService.delete(this.editId()!);
      await this.router.navigate(['/transactions']);
    }
  }
}
