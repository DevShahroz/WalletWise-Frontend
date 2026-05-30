import { ChangeDetectionStrategy, ChangeDetectorRef, Component, effect, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { AuthStore } from '../../store/auth.store';
import { ThemeService } from '../../core/services/theme.service';
import { AuthService } from '../../core/services/auth.service';
import { MobileHeaderComponent } from '../../shared/layout/mobile-header/mobile-header.component';
import { PageHeaderComponent } from '../../shared/layout/page-header/page-header.component';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [RouterLink, MatIconModule, MobileHeaderComponent, PageHeaderComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-mobile-header variant="brand" />

    <div class="ww-page-narrow space-y-1 py-4 lg:max-w-2xl lg:py-8">
      <h1 class="ww-display-title px-1">Settings</h1>
      <app-page-header title="Settings" subtitle="Account & preferences" class="hidden lg:contents" />

      <a routerLink="/settings/profile" class="ww-card-padded mt-4 flex items-center gap-4">
        <div class="ww-user-avatar ww-user-avatar-xl">
          @if (authStore.currentUser()?.avatar_url) {
            <img [src]="authStore.currentUser()!.avatar_url!" alt="" class="h-full w-full object-cover" />
          } @else {
            {{ initials() }}
          }
        </div>
        <div class="min-w-0 flex-1">
          <p class="truncate font-semibold text-on-surface dark:text-[var(--ww-text)]">
            {{ authStore.currentUser()?.full_name }}
          </p>
          <p class="truncate text-sm text-on-surface-variant">{{ authStore.currentUser()?.email }}</p>
          <span class="mt-2 inline-block rounded-full bg-accent-purple px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white">
            Premium member
          </span>
        </div>
        <mat-icon class="text-on-surface-variant">chevron_right</mat-icon>
      </a>

      <p class="ww-settings-group-title">Preferences</p>
      <div class="ww-settings-list">
        <div class="ww-settings-row">
          <div class="ww-menu-icon ww-menu-icon-purple">
            <mat-icon>payments</mat-icon>
          </div>
          <span class="flex-1 text-sm font-medium text-on-surface">Currency</span>
          <span class="text-sm text-on-surface-variant">PKR (Rs)</span>
          <mat-icon class="!text-[20px] text-on-surface-variant">chevron_right</mat-icon>
        </div>
        <div class="ww-settings-row">
          <div class="ww-menu-icon ww-menu-icon-purple">
            <mat-icon>language</mat-icon>
          </div>
          <span class="flex-1 text-sm font-medium text-on-surface">Language</span>
          <span class="text-sm text-on-surface-variant">English</span>
          <mat-icon class="!text-[20px] text-on-surface-variant">chevron_right</mat-icon>
        </div>
        <button type="button" class="ww-settings-row" (click)="toggleTheme()" [attr.aria-pressed]="isDark()">
          <div class="ww-menu-icon ww-menu-icon-purple">
            <mat-icon>dark_mode</mat-icon>
          </div>
          <span class="flex-1 text-left text-sm font-medium text-on-surface">Dark mode</span>
          <span
            class="ww-theme-switch"
            [class.ww-theme-switch-on]="isDark()"
            aria-hidden="true"
          >
            <span class="ww-theme-switch-knob"></span>
          </span>
        </button>
      </div>

      <p class="ww-settings-group-title">Financial management</p>
      <div class="ww-settings-list">
        <a routerLink="/settings/categories" class="ww-settings-row">
          <div class="ww-menu-icon ww-menu-icon-teal">
            <mat-icon>category</mat-icon>
          </div>
          <span class="flex-1 text-sm font-medium text-on-surface">Manage categories</span>
          <mat-icon class="text-[20px]! text-on-surface-variant">chevron_right</mat-icon>
        </a>
        <a routerLink="/settings/budget" class="ww-settings-row">
          <div class="ww-menu-icon ww-menu-icon-teal">
            <mat-icon>show_chart</mat-icon>
          </div>
          <span class="flex-1 text-sm font-medium text-on-surface">Budget thresholds</span>
          <mat-icon class="!text-[20px] text-on-surface-variant">chevron_right</mat-icon>
        </a>
      </div>

      <p class="ww-settings-group-title">Account</p>
      <div class="ww-settings-list">
        <button type="button" class="ww-settings-row" (click)="signOut()">
          <div class="ww-menu-icon bg-danger-soft text-error">
            <mat-icon>logout</mat-icon>
          </div>
          <span class="flex-1 text-left text-sm font-medium text-error">Sign out</span>
        </button>
      </div>

      <p class="mt-8 text-center text-[10px] font-semibold uppercase tracking-widest text-on-surface-variant/70">
        WalletWise v0.0.1
      </p>
    </div>
  `
})
export class SettingsComponent {
  authStore = inject(AuthStore);
  private theme = inject(ThemeService);
  private auth = inject(AuthService);
  private cdr = inject(ChangeDetectorRef);

  /** Local alias so OnPush template tracks theme signal updates */
  readonly isDark = this.theme.isDark;

  constructor() {
    effect(() => {
      this.isDark();
      this.cdr.markForCheck();
    });
  }

  toggleTheme(): void {
    this.theme.toggle();
  }

  initials() {
    const name = this.authStore.currentUser()?.full_name ?? '?';
    return name
      .split(' ')
      .map((p) => p[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
  }

  signOut() {
    void this.auth.logout();
  }
}
