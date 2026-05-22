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
    <!-- Desktop sidebar 280px -->
    <aside
      class="fixed inset-y-0 left-0 z-40 hidden w-[280px] flex-col border-r border-zinc-200/90 bg-white/95 backdrop-blur-md lg:flex dark:border-zinc-800 dark:bg-zinc-950/95"
    >
      <div class="flex h-16 items-center gap-3 border-b border-zinc-200/80 px-6 dark:border-zinc-800">
        <div class="ww-logo-mark-sm">W</div>
        <span class="text-xl font-bold tracking-tight text-zinc-900 dark:text-white">WalletWise</span>
      </div>

      <nav class="flex-1 space-y-1 overflow-y-auto p-4">
        @for (item of nav; track item.path) {
          <a
            [routerLink]="item.path"
            routerLinkActive="bg-custom-teal/10 font-semibold text-custom-teal shadow-sm ring-1 ring-custom-teal/20"
            [routerLinkActiveOptions]="{ exact: item.exact }"
            class="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-zinc-600 transition hover:bg-zinc-50 dark:text-zinc-400 dark:hover:bg-zinc-900"
          >
            <mat-icon class="!h-5 !w-5">{{ item.icon }}</mat-icon>
            <span>{{ item.label }}</span>
          </a>
        }
        @if (authStore.isAdmin()) {
          <a
            routerLink="/admin/dashboard"
            routerLinkActive="bg-accent-purple/10 font-semibold text-accent-purple ring-1 ring-accent-purple/20"
            class="flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-zinc-600 dark:text-zinc-400"
          >
            <mat-icon class="!h-5 !w-5">admin_panel_settings</mat-icon>
            <span>Admin</span>
          </a>
        }
      </nav>

      <div class="space-y-2 border-t border-zinc-200/80 p-4 dark:border-zinc-800">
        <button
          type="button"
          class="flex w-full items-center gap-3 rounded-xl px-4 py-2.5 text-sm text-zinc-600 transition hover:bg-zinc-50 dark:text-zinc-400"
          (click)="theme.toggle()"
        >
          <mat-icon class="!h-5 !w-5">{{ theme.isDark() ? 'light_mode' : 'dark_mode' }}</mat-icon>
          <span>Theme</span>
        </button>
        <div class="rounded-xl bg-gradient-to-br from-zinc-50 to-surface-container-low p-3 dark:from-zinc-900 dark:to-zinc-900">
          <p class="truncate text-sm font-semibold text-zinc-900 dark:text-white">
            {{ authStore.currentUser()?.full_name }}
          </p>
          <p class="truncate text-xs text-zinc-500">{{ authStore.currentUser()?.email }}</p>
        </div>
      </div>
    </aside>

    <!-- Tablet icon rail -->
    <aside
      class="fixed inset-y-0 left-0 z-40 hidden w-[4.5rem] flex-col border-r border-zinc-200/90 bg-white/95 md:flex lg:hidden dark:border-zinc-800 dark:bg-zinc-950/95"
    >
      <div class="flex h-16 items-center justify-center border-b border-zinc-200/80 dark:border-zinc-800">
        <div class="ww-logo-mark-sm">W</div>
      </div>
      <nav class="flex-1 space-y-1 p-2">
        @for (item of nav; track item.path) {
          <a
            [routerLink]="item.path"
            routerLinkActive="bg-custom-teal/10 text-custom-teal"
            [routerLinkActiveOptions]="{ exact: item.exact }"
            class="flex flex-col items-center gap-1 rounded-xl py-3 text-zinc-500"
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
