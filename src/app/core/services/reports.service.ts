import { inject, Injectable } from '@angular/core';
import { ApiService } from './api.service';

@Injectable({ providedIn: 'root' })
export class ReportsService {
  private api = inject(ApiService);

  monthlySummary(year: number, month: number) {
    return this.api.get<Record<string, unknown>>('/reports/monthly-summary', { year, month });
  }

  categoryBreakdown(startDate: string, endDate: string) {
    return this.api.get<unknown[]>('/reports/category-breakdown', { startDate, endDate });
  }

  incomeVsExpense(groupBy: 'week' | 'month', months: number) {
    return this.api.get<unknown[]>('/reports/income-vs-expense', { groupBy, months });
  }

  monthlyComparison(month1: string, month2: string) {
    return this.api.get<unknown>('/reports/monthly-comparison', { month1, month2 });
  }

  exportData(format: 'csv' | 'json', startDate: string, endDate: string) {
    return this.api.get<string | unknown>('/reports/export', { format, startDate, endDate });
  }
}
