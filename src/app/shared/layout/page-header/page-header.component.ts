import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-page-header',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="ww-section-header">
      <div class="min-w-0">
        @if (subtitle()) {
          <p class="text-sm font-medium text-custom-teal">{{ subtitle() }}</p>
        }
        <h1 class="ww-section-title" [class.mt-1]="subtitle()">{{ title() }}</h1>
      </div>
      <div class="flex shrink-0 flex-wrap items-center gap-2">
        <ng-content />
      </div>
    </div>
  `
})
export class PageHeaderComponent {
  title = input.required<string>();
  subtitle = input<string | undefined>(undefined);
}
