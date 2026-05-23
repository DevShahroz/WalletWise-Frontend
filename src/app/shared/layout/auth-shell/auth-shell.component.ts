import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-auth-shell',
  standalone: true,
  imports: [MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="ww-auth-shell">
      <aside class="ww-auth-panel">
        <div>
          <div class="ww-logo-mark mb-6">W</div>
          <h2 class="text-3xl font-bold tracking-tight">WalletWise</h2>
          <p class="mt-3 max-w-sm text-base text-white/90">{{ tagline() }}</p>
        </div>
        <ul class="space-y-3 text-sm text-white/85">
          <li class="flex items-center gap-3">
            <mat-icon class="!text-[18px]">check_circle</mat-icon>
            Track income & expenses in PKR
          </li>
          <li class="flex items-center gap-3">
            <mat-icon class="!text-[18px]">savings</mat-icon>
            Savings goals & monthly budgets
          </li>
          <li class="flex items-center gap-3">
            <mat-icon class="!text-[18px]">bar_chart</mat-icon>
            Clear reports & home-wallet insights
          </li>
        </ul>
      </aside>

      <div class="ww-auth-form-wrap">
        <ng-content />
      </div>
    </div>
  `
})
export class AuthShellComponent {
  tagline = input('Your finances, simplified');
}
