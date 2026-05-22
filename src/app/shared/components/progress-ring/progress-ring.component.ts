import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

@Component({
  selector: 'app-progress-ring',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <svg [attr.width]="size()" [attr.height]="size()" class="-rotate-90">
      <circle
        [attr.cx]="half()"
        [attr.cy]="half()"
        [attr.r]="radius()"
        fill="none"
        stroke="currentColor"
        class="text-slate-200 dark:text-slate-700"
        [attr.stroke-width]="stroke()"
      />
      <circle
        [attr.cx]="half()"
        [attr.cy]="half()"
        [attr.r]="radius()"
        fill="none"
        [attr.stroke]="color()"
        [attr.stroke-width]="stroke()"
        stroke-linecap="round"
        [attr.stroke-dasharray]="circumference()"
        [attr.stroke-dashoffset]="dashOffset()"
      />
      <text
        [attr.x]="half()"
        [attr.y]="half()"
        text-anchor="middle"
        dominant-baseline="central"
        class="rotate-90 fill-slate-900 text-sm font-semibold dark:fill-white"
        [attr.font-size]="size() / 5"
      >
        {{ pct() }}%
      </text>
    </svg>
  `
})
export class ProgressRingComponent {
  percentage = input(0);
  size = input(72);
  color = input('#1D9E75');
  stroke = input(6);

  half = computed(() => this.size() / 2);
  radius = computed(() => (this.size() - this.stroke()) / 2);
  circumference = computed(() => 2 * Math.PI * this.radius());
  pct = computed(() => Math.min(100, Math.round(this.percentage())));
  dashOffset = computed(() => {
    const p = this.pct() / 100;
    return this.circumference() * (1 - p);
  });
}
