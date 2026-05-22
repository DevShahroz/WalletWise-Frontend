import { inject, Injectable } from '@angular/core';
import { ApiService } from './api.service';
import { SavingsGoal, SavingsSummary } from '../models/savings-goal.model';

@Injectable({ providedIn: 'root' })
export class SavingsService {
  private api = inject(ApiService);

  list() {
    return this.api.get<SavingsGoal[]>('/savings');
  }

  getById(id: string) {
    return this.api.get<SavingsGoal>(`/savings/${id}`);
  }

  create(body: Record<string, unknown>) {
    return this.api.post<SavingsGoal>('/savings', body);
  }

  update(id: string, body: Record<string, unknown>) {
    return this.api.patch<SavingsGoal>(`/savings/${id}`, body);
  }

  addFunds(id: string, amount: number) {
    return this.api.post<SavingsGoal>(`/savings/${id}/add-funds`, { amount });
  }

  delete(id: string) {
    return this.api.delete<{ message: string }>(`/savings/${id}`);
  }

  getSummary() {
    return this.api.get<SavingsSummary>('/savings/summary');
  }
}
