import { ChangeDetectionStrategy, Component, inject, OnInit, signal } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { WalletStore } from '../../../store/wallet.store';
import { TransactionService } from '../../../core/services/transaction.service';
import { AmountInputComponent } from '../../../shared/components/amount-input/amount-input.component';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { Category } from '../../../core/models/category.model';

@Component({
  selector: 'app-add-edit-transaction',
  standalone: true,
  imports: [FormsModule, MatButtonModule, AmountInputComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mx-auto max-w-lg space-y-4">
      <h1 class="text-2xl font-bold">{{ editId() ? 'Edit' : 'Add' }} transaction</h1>
      <div class="flex gap-2">
        <button type="button" (click)="type.set('expense')" [class.bg-[#E24B4A]]="type()==='expense'" [class.text-white]="type()==='expense'" class="flex-1 rounded-xl py-2">Expense</button>
        <button type="button" (click)="type.set('income')" [class.bg-[#1D9E75]]="type()==='income'" [class.text-white]="type()==='income'" class="flex-1 rounded-xl py-2">Income</button>
      </div>
      <app-amount-input [(amount)]="amount" />
      <div class="grid grid-cols-3 gap-2">
        @for (c of categories(); track c.id) {
          <button type="button" class="rounded-xl p-2 text-xs" [class.ring-2]="categoryId()===c.id" (click)="categoryId.set(c.id)">{{ c.name }}</button>
        }
      </div>
      <input type="date" class="w-full rounded-xl border px-4 py-2 dark:bg-slate-900" [ngModel]="date()" (ngModelChange)="date.set($event)" />
      <textarea class="w-full rounded-xl border px-4 py-2 dark:bg-slate-900" placeholder="Note" [ngModel]="note()" (ngModelChange)="note.set($event)"></textarea>
      <input type="file" accept="image/*" (change)="onFile($event)" />
      <button mat-flat-button class="!bg-[#1D9E75] w-full" (click)="save()">Save</button>
      @if (editId()) {
        <button mat-stroked-button class="w-full !text-[#E24B4A]" (click)="remove()">Delete</button>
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
