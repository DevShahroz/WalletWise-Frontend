import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { AuthStore } from '../../../store/auth.store';

@Component({
  selector: 'app-sidebar',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <aside class="hidden lg:flex lg:w-64 lg:flex-col lg:border-r lg:border-slate-200 lg:bg-white dark:lg:border-slate-800 dark:lg:bg-slate-900">
      <div class="p-6">
        <span class="text-xl font-bold text-[#1D9E75]">WalletWise</span>
      </div>
      <nav class="flex-1 space-y-1 px-4">
        @for (item of nav; track item.path) {
          <a
            [routerLink]="item.path"
            routerLinkActive="bg-[#1D9E75]/10 text-[#1D9E75]"
            class="flex items-center gap-3 rounded-xl px-4 py-3 text-slate-600 hover:bg-slate-50 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <mat-icon>{{ item.icon }}</mat-icon>
            <span>{{ item.label }}</span>
          </a>
        }
        @if (authStore.isAdmin()) {
          <a
            routerLink="/admin/dashboard"
            routerLinkActive="bg-[#7F77DD]/10 text-[#7F77DD]"
            class="flex items-center gap-3 rounded-xl px-4 py-3 text-slate-600"
          >
            <mat-icon>admin_panel_settings</mat-icon>
            <span>Admin</span>
          </a>
        }
      </nav>
      <div class="border-t border-slate-200 p-4 dark:border-slate-800">
        <p class="truncate text-sm font-medium text-slate-900 dark:text-white">
          {{ authStore.currentUser()?.full_name }}
        </p>
        <p class="truncate text-xs text-slate-500">{{ authStore.currentUser()?.email }}</p>
      </div>
    </aside>
  `
})
export class SidebarComponent {
  authStore = inject(AuthStore);
  nav = [
    { path: '/dashboard', label: 'Home', icon: 'home' },
    { path: '/transactions', label: 'Transactions', icon: 'receipt_long' },
    { path: '/savings', label: 'Savings', icon: 'savings' },
    { path: '/reports', label: 'Reports', icon: 'bar_chart' },
    { path: '/settings', label: 'Settings', icon: 'settings' }
  ];
}
