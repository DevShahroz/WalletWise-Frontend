export type CategoryType = 'income' | 'expense' | 'both';

export interface Category {
  id: string;
  user_id?: string | null;
  name: string;
  icon: string;
  color: string;
  type: CategoryType;
  budget_limit?: number | null;
  sort_order?: number;
  created_at?: string;
}
