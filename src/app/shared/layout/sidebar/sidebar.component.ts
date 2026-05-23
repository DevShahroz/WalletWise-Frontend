import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { AuthStore } from '../../../store/auth.store';
import { ThemeService } from '../../../core/services/theme.service';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <aside
      class="fixed inset-y-0 left-0 z-40 hidden w-[280px] flex-col border-r-[0.5px] border-outline-variant bg-surface-container-lowest lg:flex"
    >
      <div class="flex h-16 items-center gap-3 border-b-[0.5px] border-outline-variant px-6">
        <div class="ww-logo-mark-purple">W</div>
        <span class="text-xl font-bold text-primary">WalletWise</span>
      </div>

      <nav class="flex-1 space-y-0.5 overflow-y-auto p-4">
        @for (item of nav; track item.path) {
          <a
            [routerLink]="item.path"
            routerLinkActive="bg-custom-teal/10 font-semibold text-custom-teal"
            [routerLinkActiveOptions]="{ exact: item.exact }"
            class="flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium text-on-surface-variant transition hover:bg-surface-container-low"
          >
            <mat-icon class="h-5! w-7!">{{ item.icon }}</mat-icon>
            <span>{{ item.label }}</span>
          </a>
        }
        @if (authStore.isAdmin()) {
          <a
            routerLink="/admin/dashboard"
            routerLinkActive="bg-purple-soft font-semibold text-accent-purple"
            class="flex items-center gap-3 rounded-lg px-4 py-3 text-sm font-medium text-on-surface-variant"
          >
            <mat-icon class="!h-5 !w-7">admin_panel_settings</mat-icon>
            <span>Admin</span>
          </a>
        }
      </nav>

      <div class="space-y-2 border-t-[0.5px] border-outline-variant p-4">
        <button
          type="button"
          class="flex w-full items-center gap-3 rounded-lg px-4 py-2.5 text-sm text-on-surface-variant hover:bg-surface-container-low"
          (click)="theme.toggle()"
        >
          <mat-icon class="!h-5 !w-7">{{ theme.isDark() ? 'light_mode' : 'dark_mode' }}</mat-icon>
          <span>Theme</span>
        </button>
        <div class="rounded-lg border-[0.5px] border-outline-variant bg-surface-container-low p-3">
          <p class="truncate text-sm font-semibold text-on-surface">{{ authStore.currentUser()?.full_name }}</p>
          <p class="truncate text-xs text-on-surface-variant">{{ authStore.currentUser()?.email }}</p>
        </div>
      </div>
    </aside>

    <aside
      class="fixed inset-y-0 left-0 z-40 hidden w-[4.5rem] flex-col border-r-[0.5px] border-outline-variant bg-surface-container-lowest md:flex lg:hidden"
    >
      <div class="flex h-16 items-center justify-center border-b-[0.5px] border-outline-variant">
        <div class="ww-logo-mark-purple">W</div>
      </div>
      <nav class="flex-1 space-y-1 p-2">
        @for (item of nav; track item.path) {
          <a
            [routerLink]="item.path"
            routerLinkActive="bg-custom-teal/10 text-custom-teal"
            [routerLinkActiveOptions]="{ exact: item.exact }"
            class="flex flex-col items-center gap-1 rounded-lg py-3 text-on-surface-variant"
            [title]="item.label"
          >
            <mat-icon class="!h-6 !w-6">{{ item.icon }}</mat-icon>
          </a>
        }
      </nav>
    </aside>
  `
})
export class SidebarComponent {
  authStore = inject(AuthStore);
  theme = inject(ThemeService);

  nav = [
    { path: '/dashboard', label: 'Home', icon: 'home', exact: true },
    { path: '/transactions', label: 'Transactions', icon: 'receipt_long', exact: false },
    { path: '/savings', label: 'Savings', icon: 'savings', exact: false },
    { path: '/reports', label: 'Reports', icon: 'bar_chart', exact: false },
    { path: '/settings', label: 'Settings', icon: 'settings', exact: false }
  ];
}
