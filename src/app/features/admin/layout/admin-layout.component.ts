import { ChangeDetectionStrategy, Component } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [RouterOutlet, RouterLink, RouterLinkActive, MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="min-h-screen min-h-dvh">
      <div class="flex min-h-screen flex-col lg:flex-row">
        <aside
          class="border-b border-zinc-200/90 bg-white/95 px-4 py-5 backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-950/95 lg:w-64 lg:border-b-0 lg:border-r"
        >
          <div class="flex items-center gap-2">
            <div class="ww-logo-mark-sm">W</div>
            <div>
              <p class="text-xs font-bold uppercase tracking-widest text-accent-purple">Super Admin</p>
              <p class="text-sm font-semibold text-zinc-900 dark:text-white">Control panel</p>
            </div>
          </div>
          <nav class="mt-6 flex gap-2 overflow-x-auto lg:flex-col lg:gap-1 lg:overflow-visible">
            @for (link of links; track link.path) {
              <a
                [routerLink]="link.path"
                routerLinkActive="bg-accent-purple/10 font-semibold text-accent-purple ring-1 ring-accent-purple/20"
                class="flex shrink-0 items-center gap-2 rounded-xl px-4 py-3 text-sm font-medium text-zinc-600 transition hover:bg-zinc-50 lg:w-full dark:text-zinc-400"
              >
                <mat-icon class="!h-5 !w-5">{{ link.icon }}</mat-icon>
                {{ link.label }}
              </a>
            }
          </nav>
          <a routerLink="/dashboard" class="ww-link mt-6 hidden lg:inline-flex">← Back to app</a>
        </aside>
        <main class="flex-1 p-4 sm:p-6 lg:p-10">
          <a routerLink="/dashboard" class="ww-link mb-5 inline-flex lg:hidden">← Back to app</a>
          <router-outlet />
        </main>
      </div>
    </div>
  `
})
export class AdminLayoutComponent {
  links = [
    { path: '/admin/dashboard', label: 'Dashboard', icon: 'dashboard' },
    { path: '/admin/users', label: 'Users', icon: 'group' },
    { path: '/admin/invites', label: 'Invites', icon: 'link' }
  ];
}
