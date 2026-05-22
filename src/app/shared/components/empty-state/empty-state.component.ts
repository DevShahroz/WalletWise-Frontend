import { ChangeDetectionStrategy, Component, input, output } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-empty-state',
  standalone: true,
  imports: [MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="ww-empty">
      <div class="ww-empty-icon">
        <mat-icon class="!h-8 !w-8">{{ icon() }}</mat-icon>
      </div>
      <h3 class="text-lg font-semibold text-zinc-900 dark:text-white">{{ title() }}</h3>
      <p class="mt-2 max-w-sm text-sm text-zinc-500">{{ description() }}</p>
      @if (ctaLabel()) {
        <button type="button" class="ww-btn-primary mt-6 !w-auto min-w-[10rem] px-8" (click)="ctaAction.emit()">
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
