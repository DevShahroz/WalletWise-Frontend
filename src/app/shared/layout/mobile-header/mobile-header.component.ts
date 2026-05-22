import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { ThemeService } from '../../../core/services/theme.service';
import { AuthStore } from '../../../store/auth.store';

@Component({
  selector: 'app-mobile-header',
  standalone: true,
  imports: [RouterLink, MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header
      class="sticky top-0 z-50 flex h-14 items-center justify-between border-b border-zinc-200/90 bg-white/90 px-4 backdrop-blur-lg lg:hidden dark:border-zinc-800 dark:bg-zinc-950/90"
    >
      <div class="flex min-w-0 items-center gap-3">
        @if (showBack()) {
          <a routerLink="/dashboard" class="flex items-center gap-1 rounded-lg px-1 text-xs font-medium text-zinc-500 hover:text-custom-teal">
            <mat-icon class="!h-4 !w-4 !text-[16px]">arrow_back</mat-icon>
            Back
          </a>
        } @else if (showAvatar()) {
          <div
            class="flex h-9 w-9 shrink-0 items-center justify-center overflow-hidden rounded-full bg-gradient-to-br from-custom-teal/20 to-accent-purple/20 text-xs font-bold text-custom-teal ring-2 ring-white dark:ring-zinc-900"
          >
            @if (authStore.currentUser()?.avatar_url) {
              <img [src]="authStore.currentUser()!.avatar_url!" alt="" class="h-full w-full object-cover" />
            } @else {
              {{ initials() }}
            }
          </div>
        }
        <h1 class="truncate text-base font-semibold text-zinc-900 dark:text-white">{{ title() }}</h1>
      </div>
      <button
        type="button"
        class="rounded-xl p-2 text-zinc-500 transition hover:bg-zinc-100 dark:hover:bg-zinc-800"
        (click)="theme.toggle()"
        aria-label="Toggle theme"
      >
        <mat-icon>{{ theme.isDark() ? 'light_mode' : 'dark_mode' }}</mat-icon>
      </button>
    </header>
  `
})
export class MobileHeaderComponent {
  title = input('WalletWise');
  showBack = input(false);
  showAvatar = input(false);
  theme = inject(ThemeService);
  authStore = inject(AuthStore);

  initials() {
    const name = this.authStore.currentUser()?.full_name ?? '?';
    return name.split(' ').map((p) => p[0]).join('').slice(0, 2).toUpperCase();
  }
}
