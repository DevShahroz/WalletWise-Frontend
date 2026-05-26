import { ChangeDetectionStrategy, Component, inject, OnInit, signal } from '@angular/core';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MatIconModule } from '@angular/material/icon';
import { WalletStore } from '../../../store/wallet.store';
import { CategoryService } from '../../../core/services/category.service';
import { BudgetAlertService } from '../../../core/services/budget-alert.service';
import {
  budgetProgressLevel,
  budgetProgressPercent,
  BudgetProgressLevel
} from '../../../core/utils/budget.utils';
import { CurrencyRsPipe } from '../../../shared/pipes/currency-rs.pipe';
import { MobileHeaderComponent } from '../../../shared/layout/mobile-header/mobile-header.component';
import { PageHeaderComponent } from '../../../shared/layout/page-header/page-header.component';
import { Category } from '../../../core/models/category.model';
import { canSetCategoryBudgetLimit, isOtherExpenseCategory } from '../../../core/utils/category.utils';

@Component({
  selector: 'app-budget-settings',
  standalone: true,
  imports: [FormsModule, MatIconModule, CurrencyRsPipe, MobileHeaderComponent, PageHeaderComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-mobile-header title="Budget limits" [showBack]="true" />

    <div class="ww-page-narrow space-y-4 py-4 md:py-6 lg:py-8">
      <app-page-header title="Budget limits" subtitle="Monthly caps per category" class="hidden lg:contents" />

      @for (c of expenseCategories(); track c.id) {
        <div class="ww-card overflow-hidden" [class.ring-1]="isOverLimit(c)" [class.ring-error]="isOverLimit(c)">
          <button type="button" class="ww-budget-accordion-btn" (click)="toggleExpanded(c.id)">
            <span class="min-w-0 flex-1 truncate font-medium text-on-surface">{{ c.name }}</span>
            @if (isOverLimit(c)) {
              <span class="shrink-0 text-[10px] font-semibold uppercase tracking-wide text-error">Over limit</span>
            } @else if (isNearLimit(c)) {
              <span class="shrink-0 text-[10px] font-semibold uppercase tracking-wide text-amber-600">Near limit</span>
            }
            <mat-icon class="shrink-0 text-on-surface-variant">
              {{ isExpanded(c.id) ? 'expand_less' : 'expand_more' }}
            </mat-icon>
          </button>

          <div class="ww-budget-progress-block">
            <div class="mb-1.5 flex items-center justify-between gap-2 text-xs text-on-surface-variant">
              <span>This month</span>
              @if (hasLimit(c)) {
                <span class="tabular-nums font-medium text-on-surface">
                  {{ spentFor(c) | currencyRs }} / {{ effectiveLimit(c) | currencyRs }}
                  ({{ progressPercent(c) }}%)
                </span>
              } @else {
                <span class="tabular-nums font-medium text-on-surface">
                  {{ spentFor(c) | currencyRs }} spent · No limit set
                </span>
              }
            </div>
            <div class="ww-budget-progress">
              <div
                class="ww-budget-progress-fill"
                [class]="progressBarClass(c)"
                [style.width.%]="progressBarWidth(c)"
              ></div>
            </div>
          </div>

          @if (isExpanded(c.id)) {
            <div class="ww-budget-accordion-body">
              @if (isOtherExpenseCategory(c)) {
                <p class="text-xs text-on-surface-variant">Other Expense cannot have a monthly budget limit.</p>
              } @else if (!hasLimit(c)) {
                <p class="text-xs text-on-surface-variant">Set a monthly limit to track spending for this category.</p>
              }
              <div class="flex items-center gap-2">
                <span class="shrink-0 text-sm text-on-surface-variant">PKR</span>
                <input
                  type="number"
                  min="0"
                  class="ww-input py-2 tabular-nums"
                  placeholder="Monthly limit"
                  [disabled]="!canSetCategoryBudgetLimit(c)"
                  [ngModel]="limits()[c.id]"
                  (ngModelChange)="setLimit(c.id, $event)"
                />
              </div>
            </div>
          }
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
  private budgetAlert = inject(BudgetAlertService);
  private router = inject(Router);

  limits = signal<Record<string, number>>({});
  expanded = signal<Record<string, boolean>>({});
  monthlySpend = signal<Record<string, number>>({});

  expenseCategories = () =>
    this.walletStore.categories().filter((c) => c.type === 'expense' || c.type === 'both');

  ngOnInit() {
    void this.load();
  }

  private async load() {
    const cats = await this.categoryService.list();
    this.walletStore.setCategories(cats);
    const map: Record<string, number> = {};
    const expanded: Record<string, boolean> = {};
    cats.forEach((c) => {
      if (c.budget_limit != null) map[c.id] = Number(c.budget_limit);
      expanded[c.id] = false;
    });
    this.limits.set(map);
    this.expanded.set(expanded);
    this.monthlySpend.set(await this.budgetAlert.getCurrentMonthSpendByCategoryId());
  }

  isExpanded(id: string): boolean {
    return this.expanded()[id] ?? false;
  }

  toggleExpanded(id: string) {
    this.expanded.update((m) => ({ ...m, [id]: !this.isExpanded(id) }));
  }

  setLimit(id: string, v: number) {
    this.limits.update((m) => ({ ...m, [id]: v }));
  }

  spentFor(c: Category): number {
    return this.monthlySpend()[c.id] ?? 0;
  }

  canSetCategoryBudgetLimit = canSetCategoryBudgetLimit;
  isOtherExpenseCategory = isOtherExpenseCategory;

  hasLimit(c: Category): boolean {
    return this.effectiveLimit(c) > 0;
  }

  effectiveLimit(c: Category): number {
    const draft = this.limits()[c.id];
    if (draft != null && draft > 0) return draft;
    return Number(c.budget_limit ?? 0);
  }

  progressPercent(c: Category): number {
    return budgetProgressPercent(this.spentFor(c), this.effectiveLimit(c));
  }

  progressBarWidth(c: Category): number {
    const spent = this.spentFor(c);
    const limit = this.effectiveLimit(c);
    if (!limit) {
      return spent > 0 ? 8 : 0;
    }
    return Math.min(100, (spent / limit) * 100);
  }

  progressLevel(c: Category): BudgetProgressLevel {
    if (!this.hasLimit(c)) return 'none';
    return budgetProgressLevel(this.spentFor(c), this.effectiveLimit(c));
  }

  progressBarClass(c: Category): string {
    if (!this.hasLimit(c)) {
      return 'ww-budget-progress-fill ww-budget-progress-fill--neutral';
    }
    const level = this.progressLevel(c);
    if (level === 'danger') return 'ww-budget-progress-fill ww-budget-progress-fill--danger';
    if (level === 'warn') return 'ww-budget-progress-fill ww-budget-progress-fill--warn';
    return 'ww-budget-progress-fill ww-budget-progress-fill--safe';
  }

  isOverLimit(c: Category): boolean {
    const limit = this.effectiveLimit(c);
    return limit > 0 && this.spentFor(c) >= limit;
  }

  isNearLimit(c: Category): boolean {
    const limit = this.effectiveLimit(c);
    const spent = this.spentFor(c);
    return limit > 0 && spent >= limit * 0.8 && spent < limit;
  }

  async saveAll() {
    const cats = this.expenseCategories().filter((c) => canSetCategoryBudgetLimit(c));
    for (const c of cats) {
      const limit = this.limits()[c.id];
      if (limit != null) {
        await this.categoryService.update(c.id, { budgetLimit: limit });
      }
    }
    await this.load();
    await this.router.navigate(['/settings']);
  }
}
