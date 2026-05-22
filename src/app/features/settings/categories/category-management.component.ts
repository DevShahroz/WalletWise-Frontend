import { ChangeDetectionStrategy, Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { WalletStore } from '../../../store/wallet.store';
import { CategoryService } from '../../../core/services/category.service';
import { MobileHeaderComponent } from '../../../shared/layout/mobile-header/mobile-header.component';
import { PageHeaderComponent } from '../../../shared/layout/page-header/page-header.component';

@Component({
  selector: 'app-category-management',
  standalone: true,
  imports: [FormsModule, MobileHeaderComponent, PageHeaderComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-mobile-header title="Categories" [showBack]="true" />

    <div class="ww-page-narrow space-y-4 py-4 md:py-6 lg:py-8">
      <app-page-header title="Categories" subtitle="Custom labels for transactions" class="hidden lg:contents" />

      <div class="space-y-2">
        @for (c of walletStore.categories(); track c.id) {
          <div
            class="ww-card flex items-center justify-between gap-3 p-4"
            [class.opacity-60]="!c.user_id"
          >
            <div class="flex items-center gap-3 min-w-0">
              <span class="h-3 w-3 shrink-0 rounded-full" [style.background-color]="c.color"></span>
              <span class="truncate font-medium">{{ c.name }}</span>
            </div>
            @if (c.user_id) {
              <button type="button" class="shrink-0 text-sm font-medium text-danger-500" (click)="remove(c.id)">Delete</button>
            } @else {
              <span class="shrink-0 text-xs text-slate-400">Global</span>
            }
          </div>
        }
      </div>

      <div class="ww-card-padded space-y-3">
        <h2 class="font-semibold">Add category</h2>
        <input class="ww-input" placeholder="Category name" [ngModel]="newName()" (ngModelChange)="newName.set($event)" />
        <button type="button" class="ww-btn-primary" (click)="add()">Add category</button>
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
