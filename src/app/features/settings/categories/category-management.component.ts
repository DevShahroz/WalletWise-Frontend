import { ChangeDetectionStrategy, Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { WalletStore } from '../../../store/wallet.store';
import { CategoryService } from '../../../core/services/category.service';

@Component({
  selector: 'app-category-management',
  standalone: true,
  imports: [FormsModule, MatButtonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mx-auto max-w-lg space-y-4">
      <h1 class="text-2xl font-bold">Categories</h1>
      @for (c of walletStore.categories(); track c.id) {
        <div class="flex items-center justify-between rounded-xl border p-3" [class.opacity-60]="!c.user_id">
          <span>{{ c.name }}</span>
          @if (c.user_id) {
            <button type="button" class="text-sm text-[#E24B4A]" (click)="remove(c.id)">Delete</button>
          } @else {
            <span class="text-xs text-slate-400">Global</span>
          }
        </div>
      }
      <div class="rounded-xl border p-4 space-y-2">
        <input class="w-full rounded-xl border border-slate-200 px-4 py-2 dark:border-slate-700 dark:bg-slate-900" placeholder="Name" [ngModel]="newName()" (ngModelChange)="newName.set($event)" />
        <button mat-flat-button class="!bg-[#1D9E75]" (click)="add()">Add category</button>
      </div>
    </div>
  `
})
export class CategoryManagementComponent implements OnInit {
  walletStore = inject(WalletStore);
  private categoryService = inject(CategoryService);
  newName = signal('');

  ngOnInit() {
    void this.categoryService.list().then((c) => this.walletStore.setCategories(c));
  }

  async add() {
    if (!this.newName()) return;
    await this.categoryService.create({ name: this.newName(), icon: 'circle', color: '#1D9E75', type: 'expense' });
    this.walletStore.setCategories(await this.categoryService.list());
    this.newName.set('');
  }

  async remove(id: string) {
    await this.categoryService.delete(id);
    this.walletStore.setCategories(await this.categoryService.list());
  }
}
