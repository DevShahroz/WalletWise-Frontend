import { Pipe, PipeTransform } from '@angular/core';
import { formatTransactionDisplayDate, normalizeTransactionDate } from '../../core/utils/date.utils';

@Pipe({ name: 'transactionDate', standalone: true })
export class TransactionDatePipe implements PipeTransform {
  transform(value: string | Date | null | undefined): string {
    const iso = normalizeTransactionDate(value);
    if (!iso) return '';
    return formatTransactionDisplayDate(iso);
  }
}
