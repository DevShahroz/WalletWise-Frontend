import { ChangeDetectionStrategy, Component, effect, input, model, output } from '@angular/core';

@Component({
  selector: 'app-amount-input',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="text-center">
      <label class="text-sm text-slate-500">Amount (Rs)</label>
      <input
        type="text"
        inputmode="decimal"
        class="mt-2 w-full border-0 bg-transparent text-center text-4xl font-bold tabular-nums text-slate-900 outline-none dark:text-white"
        [placeholder]="placeholder()"
        [value]="displayValue()"
        (focus)="onFocus()"
        (blur)="onBlur()"
        (input)="onInput($event)"
      />
    </div>
  `
})
export class AmountInputComponent {
  placeholder = input('0');
  amount = model<number | null>(null);
  amountChange = output<number | null>();

  displayValue = model('');

  constructor() {
    effect(() => {
      const a = this.amount();
      if (a != null && document.activeElement?.tagName !== 'INPUT') {
        this.displayValue.set(this.format(a));
      }
    });
  }

  onFocus() {
    const a = this.amount();
    this.displayValue.set(a != null ? String(a) : '');
  }

  onBlur() {
    const raw = this.displayValue().replace(/,/g, '');
    const n = parseFloat(raw);
    if (!Number.isNaN(n) && n > 0) {
      this.amount.set(n);
      this.amountChange.emit(n);
      this.displayValue.set(this.format(n));
    } else {
      this.amount.set(null);
      this.amountChange.emit(null);
      this.displayValue.set('');
    }
  }

  onInput(ev: Event) {
    this.displayValue.set((ev.target as HTMLInputElement).value);
  }

  private format(n: number): string {
    return n.toLocaleString('en-PK', { maximumFractionDigits: 2 });
  }
}
