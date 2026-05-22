import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { MatButtonModule } from '@angular/material/button';

@Component({
  selector: 'app-empty-state',
  standalone: true,
  imports: [MatIconModule, MatButtonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex flex-col items-center justify-center py-16 text-center">
      <mat-icon class="!h-16 !w-16 text-slate-300">{{ icon() }}</mat-icon>
      <h3 class="mt-4 text-lg font-semibold text-slate-900 dark:text-white">{{ title() }}</h3>
      <p class="mt-2 max-w-sm text-sm text-slate-500">{{ description() }}</p>
      @if (ctaLabel()) {
        <button mat-flat-button color="primary" class="mt-6 !bg-[#1D9E75]" (click)="ctaAction.emit()">
          {{ ctaLabel() }}
        </button>
      }
    </div>
  `
})
export class EmptyStateComponent {
  icon = input('inbox');
  title = input('Nothing here yet');
  description = input('');
  ctaLabel = input('');
  ctaAction = output<void>();
}
