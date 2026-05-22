import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-category-icon',
  standalone: true,
  imports: [MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <span
      class="inline-flex h-10 w-10 items-center justify-center rounded-full text-white"
      [style.background-color]="color()"
    >
      <mat-icon class="!text-[20px] !h-5 !w-5">{{ icon() }}</mat-icon>
    </span>
  `
})
export class CategoryIconComponent {
  icon = input('circle');
  color = input('#1D9E75');
}
