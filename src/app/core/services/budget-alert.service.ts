import { inject, Injectable } from '@angular/core';
import { ReportsService } from './reports.service';
import { ToastService } from './toast.service';
import { WalletStore } from '../../store/wallet.store';
import { Category } from '../models/category.model';
import {
  budgetProgressLevel,
  currentMonthDateRange,
  formatRsCompact,
  monthDateRangeFromIso
} from '../utils/budget.utils';

interface CategoryBreakdownRow {
  category: string;
  category_name?: string;
  total: number;
}

@Injectable({ providedIn: 'root' })
export class BudgetAlertService {
  private reports = inject(ReportsService);
  private toast = inject(ToastService);
  private walletStore = inject(WalletStore);

  /** Call after a successful expense create/update. */
  async notifyAfterExpense(categoryId: string | null | undefined, txDate: string): Promise<void> {
    if (!categoryId) return;
    const category = this.walletStore.categories().find((c) => c.id === categoryId);
    if (!category) return;

    const limit = Number(category.budget_limit ?? 0);
    if (!limit || limit <= 0) return;

    const spent = await this.getCategorySpendForMonth(category, txDate);
    this.notifyForSpend(category, spent, limit);
  }

  notifyForSpend(category: Category, spent: number, limit: number): void {
    if (!limit || limit <= 0) return;

    const name = category.name;
    if (spent >= limit) {
      this.toast.error(
        `Budget limit reached for ${name}. Limit: ${formatRsCompact(limit)} · Spent: ${formatRsCompact(spent)}`
      );
      return;
    }

    if (spent >= limit * 0.8) {
      const pct = Math.round((spent / limit) * 100);
      this.toast.warn(
        `Budget limit warning for ${name}: ${pct}% used (${formatRsCompact(spent)} of ${formatRsCompact(limit)}).`
      );
    }
  }

  async getCategorySpendForMonth(category: Category, txDate: string): Promise<number> {
    const { start, end } = monthDateRangeFromIso(txDate);
    const breakdown = await this.fetchBreakdown(start, end);
    const key = category.name.trim().toLowerCase();
    const row = breakdown.find(
      (b) => (b.category_name ?? b.category).trim().toLowerCase() === key
    );
    return Number(row?.total ?? 0);
  }

  /** category id -> amount spent in current calendar month */
  async getCurrentMonthSpendByCategoryId(): Promise<Record<string, number>> {
    const { start, end } = currentMonthDateRange();
    const breakdown = await this.fetchBreakdown(start, end);
    const byName = new Map(
      breakdown.map((b) => [(b.category_name ?? b.category).trim().toLowerCase(), Number(b.total ?? 0)])
    );
    const result: Record<string, number> = {};
    for (const cat of this.walletStore.categories()) {
      result[cat.id] = byName.get(cat.name.trim().toLowerCase()) ?? 0;
    }
    return result;
  }

  private async fetchBreakdown(start: string, end: string): Promise<CategoryBreakdownRow[]> {
    try {
      return (await this.reports.categoryBreakdown(start, end)) as CategoryBreakdownRow[];
    } catch {
      return [];
    }
  }
}
