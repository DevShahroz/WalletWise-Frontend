import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex min-h-screen bg-slate-100 dark:bg-slate-950">
      <aside class="w-56 border-r bg-white p-4 dark:bg-slate-900">
        <p class="mb-4 text-sm font-bold text-[#7F77DD]">SuperAdmin Panel</p>
        <nav class="space-y-1">
          <a routerLink="/admin/dashboard" routerLinkActive="text-[#7F77DD]" class="block rounded-lg px-3 py-2">Dashboard</a>
          <a routerLink="/admin/users" routerLinkActive="text-[#7F77DD]" class="block rounded-lg px-3 py-2">Users</a>
          <a routerLink="/admin/invites" routerLinkActive="text-[#7F77DD]" class="block rounded-lg px-3 py-2">Invites</a>
        </nav>
        <a routerLink="/dashboard" class="mt-8 block text-sm text-slate-500">← Back to app</a>
      </aside>
      <main class="flex-1 p-8"><router-outlet /></main>
    </div>
  `
})
export class AdminLayoutComponent {}
