import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { ThemeService } from '../../../core/services/theme.service';

@Component({
  selector: 'app-auth-shell',
  standalone: true,
  imports: [MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="ww-auth-shell">
      <button
        type="button"
        class="ww-auth-theme-toggle"
        (click)="theme.toggle()"
        [attr.aria-label]="theme.isDark() ? 'Switch to light mode' : 'Switch to dark mode'"
      >
        <mat-icon class="text-[20px]!">{{ theme.isDark() ? 'light_mode' : 'dark_mode' }}</mat-icon>
        <span class="hidden sm:inline">{{ theme.isDark() ? 'Light mode' : 'Dark mode' }}</span>
      </button>

      <aside class="ww-auth-panel">        <div class="ww-brand-lockup">
          <img src="/logo.png" alt="" class="ww-brand-logo-img" width="32" height="32" />
          <span class="ww-brand-name">WalletWise</span>
        </div>

        <div class="flex flex-col gap-6">
          <div class="flex flex-col gap-3">
            <h2 class="text-3xl font-semibold leading-tight tracking-tight text-on-surface">Manage your money with clarity</h2>
            <p class="text-sm leading-relaxed text-on-surface-variant">
              Track spending, grow savings, and understand your finances — all in one clean dashboard.
            </p>
          </div>
          <ul class="flex flex-col gap-3">
            @for (feature of features; track feature) {
              <li class="flex items-center gap-2 text-sm text-secondary-foreground">
                <span class="ww-auth-feature-icon">
                  <mat-icon class="text-[22px]!">check</mat-icon>
                </span>
                {{ feature }}
              </li>
            }
          </ul>
        </div>

        <p class="text-xs text-on-surface-variant">© {{ year }} WalletWise. All rights reserved.</p>
      </aside>

      <div class="ww-auth-form-wrap">
        <div class="ww-auth-mobile-brand">
          <img src="/logo.png" alt="" class="ww-brand-logo-img" width="32" height="32" />
          <span class="ww-brand-name">WalletWise</span>
        </div>
        <ng-content />
      </div>
    </div>
  `
})
export class AuthShellComponent {
  theme = inject(ThemeService);
  year = new Date().getFullYear();  features = [
    'Real-time transaction tracking',
    'Smart savings goals',
    'Spending insights & reports'
  ];
}
