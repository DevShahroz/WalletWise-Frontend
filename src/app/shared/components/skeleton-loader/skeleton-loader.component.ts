import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-skeleton-loader',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (type() === 'card') {
      <div class="animate-pulse rounded-3xl bg-slate-200 h-40 dark:bg-slate-800"></div>
    } @else if (type() === 'chart') {
      <div class="animate-pulse rounded-3xl bg-slate-200 h-64 dark:bg-slate-800"></div>
    } @else {
      <div class="space-y-3">
        @for (i of [1, 2, 3]; track i) {
          <div class="animate-pulse flex gap-4 rounded-2xl bg-slate-200 h-16 dark:bg-slate-800"></div>
        }
      </div>
    }
  `
})
export class SkeletonLoaderComponent {
  type = input<'card' | 'list' | 'chart'>('list');
}
