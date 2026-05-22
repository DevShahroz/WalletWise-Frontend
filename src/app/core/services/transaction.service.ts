import { inject, Injectable } from '@angular/core';
import { ApiService } from './api.service';
import { Balance, PaginatedTransactions, Transaction } from '../models/transaction.model';
import { MonthlySummary } from '../../store/wallet.store';

@Injectable({ providedIn: 'root' })
export class TransactionService {
  private api = inject(ApiService);

  list(filters: Record<string, string | number | undefined> = {}) {
    return this.api.get<PaginatedTransactions>('/transactions', filters);
  }

  getById(id: string) {
    return this.api.get<Transaction>(`/transactions/${id}`);
  }

  create(body: Record<string, unknown>) {
    return this.api.post<Transaction>('/transactions', body);
  }

  update(id: string, body: Record<string, unknown>) {
    return this.api.patch<Transaction>(`/transactions/${id}`, body);
  }

  delete(id: string) {
    return this.api.delete<{ message: string }>(`/transactions/${id}`);
  }

  getBalance() {
    return this.api.get<Balance>('/transactions/balance');
  }

  getMonthlyStats(year: number, month: number) {
    return this.api.get<MonthlySummary>('/transactions/monthly-stats', { year, month });
  }

  uploadReceipt(id: string, file: File) {
    return this.api.upload<Transaction>(`/transactions/${id}/receipt`, file);
  }
}
