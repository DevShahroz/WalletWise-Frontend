import { Category } from '../models/category.model';

export function isOtherExpenseCategory(category: Pick<Category, 'name'>): boolean {
  return category.name.trim().toLowerCase() === 'other expense';
}

export function canSetCategoryBudgetLimit(category: Category): boolean {
  if (category.type !== 'expense' && category.type !== 'both') return false;
  return !isOtherExpenseCategory(category);
}
