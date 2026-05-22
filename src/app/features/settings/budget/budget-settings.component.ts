import { ChangeDetectionStrategy, Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { WalletStore } from '../../../store/wallet.store';
import { CategoryService } from '../../../core/services/category.service';
import { Category } from '../../../core/models/category.model';

@Component({
  selector: 'app-budget-settings',
  standalone: true,
  imports: [FormsModule, MatButtonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mx-auto max-w-lg space-y-4">
      <h1 class="text-2xl font-bold">Budget limits</h1>
      @for (c of expenseCategories(); track c.id) {
        <div class="flex items-center gap-3 rounded-xl border p-3">
          <span class="flex-1">{{ c.name }}</span>
          <input type="number" class="w-28 rounded-lg border px-2 py-1 tabular-nums dark:bg-slate-900" [ngModel]="limits()[c.id]" (ngModelChange)="setLimit(c.id, $event)" />
        </div>
      }
      <button mat-flat-button class="!bg-[#1D9E75] w-full" (click)="saveAll()">Save all</button>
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
