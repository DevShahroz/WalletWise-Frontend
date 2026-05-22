import { ChangeDetectionStrategy, Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { WalletStore } from '../../../store/wallet.store';
import { CategoryService } from '../../../core/services/category.service';
import { MobileHeaderComponent } from '../../../shared/layout/mobile-header/mobile-header.component';
import { PageHeaderComponent } from '../../../shared/layout/page-header/page-header.component';

@Component({
  selector: 'app-budget-settings',
  standalone: true,
  imports: [FormsModule, MobileHeaderComponent, PageHeaderComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-mobile-header title="Budget limits" [showBack]="true" />

    <div class="ww-page-narrow space-y-4 py-4 md:py-6 lg:py-8">
      <app-page-header title="Budget limits" subtitle="Monthly caps per category" class="hidden lg:contents" />

      @for (c of expenseCategories(); track c.id) {
        <div class="ww-card flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
          <span class="min-w-0 flex-1 truncate font-medium">{{ c.name }}</span>
          <div class="flex items-center gap-2 sm:w-40">
            <span class="text-sm text-slate-500 shrink-0">PKR</span>
            <input
              type="number"
              min="0"
              class="ww-input py-2 tabular-nums"
              [ngModel]="limits()[c.id]"
              (ngModelChange)="setLimit(c.id, $event)"
            />
          </div>
        </div>
      } @empty {
        <div class="ww-card-padded text-center">
          <p class="ww-muted">No expense categories available.</p>
        </div>
      }

      <button type="button" class="ww-btn-primary" (click)="saveAll()">Save all limits</button>
    </div>
  `
})
export class BudgetSettingsComponent implements OnInit {
  walletStore = inject(WalletStore);
  private categoryService = inject(CategoryService);
  limits = signal<Record<string, number>>({});

  expenseCategories = () =>
    this.walletStore.categories().filter((c) => c.type === 'expense' || c.type === 'both');

  ngOnInit() {
    void this.categoryService.list().then((cats) => {
      this.walletStore.setCategories(cats);
      const map: Record<string, number> = {};
      cats.forEach((c) => {
        if (c.budget_limit != null) map[c.id] = Number(c.budget_limit);
      });
      this.limits.set(map);
    });
  }

  setLimit(id: string, v: number) {
    this.limits.update((m) => ({ ...m, [id]: v }));
  }

  async saveAll() {
    const cats = this.expenseCategories().filter((c) => c.user_id);
    for (const c of cats) {
      const limit = this.limits()[c.id];
      if (limit != null) {
        await this.categoryService.update(c.id, { budgetLimit: limit });
      }
    }
    this.walletStore.setCategories(await this.categoryService.list());
  }
}
