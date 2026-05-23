import { Pipe, PipeTransform } from '@angular/core';
import { formatTransactionGroupLabel, normalizeTransactionDate } from '../../core/utils/date.utils';

@Pipe({ name: 'relativeDate', standalone: true })
export class RelativeDatePipe implements PipeTransform {
  transform(value: string | Date | null | undefined): string {
    const iso = normalizeTransactionDate(value);
    if (!iso) return '';
    return formatTransactionGroupLabel(iso);
  }
}
