import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { AuthStore } from '../../store/auth.store';
import { ThemeService } from '../../core/services/theme.service';
import { MobileHeaderComponent } from '../../shared/layout/mobile-header/mobile-header.component';
import { PageHeaderComponent } from '../../shared/layout/page-header/page-header.component';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [RouterLink, MatIconModule, MobileHeaderComponent, PageHeaderComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-mobile-header title="Settings" />

    <div class="ww-page-narrow space-y-4 py-5 md:py-7 lg:max-w-2xl">
      <app-page-header title="Settings" subtitle="Account & preferences" class="hidden lg:contents" />

      <div class="ww-card-padded flex items-center gap-4">
        <div
          class="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-custom-teal to-accent-purple text-xl font-bold text-white shadow-md"
        >
          {{ initials() }}
        </div>
        <div class="min-w-0 flex-1">
          <p class="truncate text-lg font-semibold text-zinc-900 dark:text-white">{{ authStore.currentUser()?.full_name }}</p>
          <p class="truncate text-sm text-zinc-500">{{ authStore.currentUser()?.email }}</p>
          <a routerLink="/settings/profile" class="ww-link mt-2 inline-block !text-sm !normal-case">Edit profile →</a>
        </div>
      </div>

      @for (item of menu; track item.path) {
        <a [routerLink]="item.path" class="ww-card-interactive">
          <div class="flex items-center gap-4">
            <div class="ww-menu-icon" [class]="item.iconClass">
              <mat-icon>{{ item.icon }}</mat-icon>
            </div>
            <div>
              <p class="font-semibold text-zinc-900 dark:text-white">{{ item.label }}</p>
              <p class="text-sm text-zinc-500">{{ item.desc }}</p>
            </div>
          </div>
          <mat-icon class="text-zinc-400">chevron_right</mat-icon>
        </a>
      }

      <button type="button" class="ww-card-interactive w-full text-left" (click)="theme.toggle()">
        <div class="flex items-center gap-4">
          <div class="ww-menu-icon ww-menu-icon-amber">
            <mat-icon>{{ theme.isDark() ? 'dark_mode' : 'light_mode' }}</mat-icon>
          </div>
          <div>
            <p class="font-semibold text-zinc-900 dark:text-white">Appearance</p>
            <p class="text-sm text-zinc-500">{{ theme.isDark() ? 'Dark mode on' : 'Light mode on' }}</p>
          </div>
        </div>
        <span class="rounded-full bg-zinc-100 px-3 py-1 text-xs font-medium text-zinc-600 dark:bg-zinc-800">Toggle</span>
      </button>
    </div>
  `
})
export class SettingsComponent {
  authStore = inject(AuthStore);
  theme = inject(ThemeService);

  menu = [
    { path: '/settings/categories', label: 'Categories', desc: 'Labels for income & expenses', icon: 'category', iconClass: 'ww-menu-icon-teal' },
    { path: '/settings/budget', label: 'Budget limits', desc: 'Monthly caps per category', icon: 'account_balance_wallet', iconClass: 'ww-menu-icon-purple' }
  ];

  initials() {
    const name = this.authStore.currentUser()?.full_name ?? '?';
    return name.split(' ').map((p) => p[0]).join('').slice(0, 2).toUpperCase();
  }
}
