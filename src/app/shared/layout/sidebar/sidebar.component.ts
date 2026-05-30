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
      class="ww-sidebar fixed inset-y-0 left-0 z-40 hidden w-[280px] flex-col border-r-[0.5px] lg:flex"
    >
      <div class="flex h-16 items-center gap-3 border-b-[0.5px] border-outline-variant px-6">
        <img src="/logo.png" alt="" class="ww-logo-mark-purple" width="32" height="32" />
        <span class="text-xl font-semibold tracking-tight text-on-surface dark:text-[var(--ww-text)]">WalletWise</span>
      </div>

      <nav class="flex-1 space-y-0.5 overflow-y-auto p-4">
        @for (item of nav; track item.path) {
          <a
            [routerLink]="item.path"
            routerLinkActive="ww-sidebar-nav-link-active"
            [routerLinkActiveOptions]="{ exact: item.exact }"
            class="ww-sidebar-nav-link"
          >
            <mat-icon class="h-5! w-7!">{{ item.icon }}</mat-icon>
            <span>{{ item.label }}</span>
          </a>
        }
        @if (authStore.isAdmin()) {
          <a
            routerLink="/admin/users"
            routerLinkActive="ww-sidebar-nav-link-active"
            class="ww-sidebar-nav-link"
          >
            <mat-icon class="!h-5 !w-7">admin_panel_settings</mat-icon>
            <span>Admin</span>
          </a>
        }
      </nav>

      <div class="ww-sidebar-footer space-y-2 border-t-[0.5px] p-4">
        <button type="button" class="ww-sidebar-action" (click)="theme.toggle()">
          <mat-icon class="!h-5 !w-7">{{ theme.isDark() ? 'light_mode' : 'dark_mode' }}</mat-icon>
          <span>{{ theme.isDark() ? 'Light mode' : 'Dark mode' }}</span>
        </button>
        <div class="ww-sidebar-user-card">
          <p class="ww-sidebar-user-name">{{ authStore.currentUser()?.full_name }}</p>
          <p class="ww-sidebar-user-email">{{ authStore.currentUser()?.email }}</p>
        </div>
      </div>
    </aside>

    <aside
      class="ww-sidebar fixed inset-y-0 left-0 z-40 hidden w-[4.5rem] flex-col border-r-[0.5px] md:flex lg:hidden"
    >
      <div class="flex h-16 items-center justify-center border-b-[0.5px] border-outline-variant">
        <img src="/logo.png" alt="" class="ww-logo-mark-purple" width="32" height="32" />
      </div>
      <nav class="flex-1 space-y-1 p-2">
        @for (item of nav; track item.path) {
          <a
            [routerLink]="item.path"
            routerLinkActive="ww-sidebar-nav-link-icon-active"
            [routerLinkActiveOptions]="{ exact: item.exact }"
            class="ww-sidebar-nav-link-icon"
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
