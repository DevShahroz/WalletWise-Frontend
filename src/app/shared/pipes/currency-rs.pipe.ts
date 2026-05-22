import { Pipe, PipeTransform } from '@angular/core';

@Pipe({ name: 'currencyRs', standalone: true })
export class CurrencyRsPipe implements PipeTransform {
  transform(value: number | null | undefined): string {
    if (value == null || Number.isNaN(value)) {
      return 'Rs 0';
    }
    const n = Math.round(value);
    const s = Math.abs(n).toString();
    let formatted: string;
    if (s.length <= 3) {
      formatted = s;
    } else {
      const lastThree = s.slice(-3);
      const rest = s.slice(0, -3);
      const withCommas = rest.replace(/\B(?=(\d{2})+(?!\d))/g, ',');
      formatted = `${withCommas},${lastThree}`;
    }
    return `Rs ${n < 0 ? '-' : ''}${formatted}`;
  }
}
