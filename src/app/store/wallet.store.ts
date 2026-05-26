import { computed, Injectable, signal } from '@angular/core';
import { Balance, Transaction } from '../core/models/transaction.model';
import { sortTransactionsNewestFirst } from '../core/utils/transaction.utils';
import { Category } from '../core/models/category.model';
import { SavingsGoal } from '../core/models/savings-goal.model';

export interface MonthlySummary {
  income: number;
  expense: number;
  net: number;
  count: number;
}

@Injectable({ providedIn: 'root' })
export class WalletStore {
  balance = signal<Balance | null>(null);
  transactions = signal<Transaction[]>([]);
  transactionsLoading = signal(false);
  goals = signal<SavingsGoal[]>([]);
  categories = signal<Category[]>([]);
  monthlySummary = signal<MonthlySummary | null>(null);

  totalIncome = computed(() => Number(this.balance()?.total_income ?? 0));
  totalExpenses = computed(() => Number(this.balance()?.total_expenses ?? 0));
  currentBalance = computed(() => Number(this.balance()?.current_balance ?? 0));
  activeGoalsCount = computed(() => this.goals().filter((g) => !g.completed).length);
  completedGoalsCount = computed(() => this.goals().filter((g) => g.completed).length);

  setBalance(b: Balance | null) {
    this.balance.set(b);
  }

  setTransactions(list: Transaction[]) {
    this.transactions.set(sortTransactionsNewestFirst(list));
  }

  addTransaction(t: Transaction) {
    this.transactions.update((list) => sortTransactionsNewestFirst([t, ...list]));
  }

  updateTransaction(t: Transaction) {
    this.transactions.update((list) => list.map((x) => (x.id === t.id ? t : x)));
  }

  removeTransaction(id: string) {
    this.transactions.update((list) => list.filter((x) => x.id !== id));
  }

  setGoals(list: SavingsGoal[]) {
    this.goals.set(list);
  }

  addGoal(g: SavingsGoal) {
    this.goals.update((list) => [...list, g]);
  }

  updateGoal(g: SavingsGoal) {
    this.goals.update((list) => list.map((x) => (x.id === g.id ? g : x)));
  }

  removeGoal(id: string) {
    this.goals.update((list) => list.filter((x) => x.id !== id));
  }

  setCategories(list: Category[]) {
    this.categories.set(dedupeCategories(list));
  }

  addCategory(c: Category) {
    this.categories.update((list) => [...list, c]);
  }

  updateCategory(c: Category) {
    this.categories.update((list) => list.map((x) => (x.id === c.id ? c : x)));
  }

  removeCategory(id: string) {
    this.categories.update((list) => list.filter((x) => x.id !== id));
  }

  setMonthlySummary(s: MonthlySummary | null) {
    this.monthlySummary.set(s);
  }

  resetAll() {
    this.balance.set(null);
    this.transactions.set([]);
    this.goals.set([]);
    this.categories.set([]);
    this.monthlySummary.set(null);
  }
}

/** Collapse duplicate global seed rows (same name + type, different ids). Prefer global over user copy. */
function dedupeCategories(list: Category[]): Category[] {
  const byKey = new Map<string, Category>();
  for (const c of list) {
    const key = `${c.name.trim().toLowerCase()}|${c.type}`;
    const existing = byKey.get(key);
    if (!existing) {
      byKey.set(key, c);
      continue;
    }
    const existingGlobal = existing.user_id == null;
    const nextGlobal = c.user_id == null;
    if (!existingGlobal && nextGlobal) {
      byKey.set(key, c);
    }
  }
  return [...byKey.values()].sort((a, b) => (a.sort_order ?? 0) - (b.sort_order ?? 0));
}
