import { Transaction } from '../models/transaction.model';

/** Newest first: transaction date, then created_at. */
export function compareTransactionsNewestFirst(a: Transaction, b: Transaction): number {
  const dateCmp = b.date.localeCompare(a.date);
  if (dateCmp !== 0) return dateCmp;
  return (b.created_at ?? '').localeCompare(a.created_at ?? '');
}

export function sortTransactionsNewestFirst(list: Transaction[]): Transaction[] {
  return [...list].sort(compareTransactionsNewestFirst);
}
