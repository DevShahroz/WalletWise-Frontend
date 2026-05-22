import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { AuthStore } from '../../store/auth.store';
import { ThemeService } from '../../core/services/theme.service';

@Component({
  selector: 'app-settings',
  standalone: true,
  imports: [RouterLink, MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mx-auto max-w-lg space-y-2">
      <h1 class="text-2xl font-bold mb-6">Settings</h1>
      <div class="rounded-2xl border bg-white p-4 dark:bg-slate-900">
        <p class="font-semibold">{{ authStore.currentUser()?.full_name }}</p>
        <p class="text-sm text-slate-500">{{ authStore.currentUser()?.email }}</p>
        <a routerLink="/settings/profile" class="mt-2 inline-block text-sm text-[#1D9E75]">Edit profile</a>
      </div>
      <a routerLink="/settings/categories" class="flex items-center justify-between rounded-2xl border bg-white p-4 dark:bg-slate-900">
        <span>Categories</span><mat-icon>chevron_right</mat-icon>
      </a>
      <a routerLink="/settings/budget" class="flex items-center justify-between rounded-2xl border bg-white p-4 dark:bg-slate-900">
        <span>Budget limits</span><mat-icon>chevron_right</mat-icon>
      </a>
      <button type="button" class="flex w-full items-center justify-between rounded-2xl border bg-white p-4 dark:bg-slate-900" (click)="theme.toggle()">
        <span>{{ theme.isDark() ? 'Dark' : 'Light' }} mode</span>
        <mat-icon>{{ theme.isDark() ? 'dark_mode' : 'light_mode' }}</mat-icon>
      </button>
    </div>
  `
})
export class SettingsComponent {
  authStore = inject(AuthStore);
  theme = inject(ThemeService);
}
