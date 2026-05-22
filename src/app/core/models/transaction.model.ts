export type TransactionType = 'income' | 'expense';

export interface Transaction {
  id: string;
  user_id: string;
  type: TransactionType;
  amount: number;
  category_id?: string | null;
  note?: string | null;
  date: string;
  receipt_url?: string | null;
  created_at?: string;
  updated_at?: string;
  category?: {
    name: string;
    icon: string;
    color: string;
  } | null;
}

export interface Balance {
  user_id: string;
  total_income: number;
  total_expenses: number;
  current_balance: number;
}

export interface PaginatedTransactions {
  transactions: Transaction[];
  total: number;
}
