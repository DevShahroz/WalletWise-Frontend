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
    @if (variant() === 'brand') {
      <header class="ww-brand-bar">
        <div class="flex items-center gap-2">
          <div class="ww-logo-mark-purple">W</div>
          <span class="text-lg font-bold text-primary">WalletWise</span>
        </div>
        <button
          type="button"
          class="rounded-lg p-2 text-on-surface-variant"
          (click)="theme.toggle()"
          aria-label="Toggle theme"
        >
          <mat-icon>{{ theme.isDark() ? 'light_mode' : 'dark_mode' }}</mat-icon>
        </button>
      </header>
    } @else {
      <header
        class="sticky top-0 z-50 flex h-14 items-center justify-between border-b-[0.5px] border-outline-variant bg-background px-4 lg:hidden"
      >
        <div class="flex min-w-0 flex-1 items-center gap-3">
          @if (showBack()) {
            <a routerLink="/dashboard" class="flex items-center text-on-surface-variant">
              <mat-icon class="!h-5 !w-7">arrow_back</mat-icon>
            </a>
          } @else if (showAvatar()) {
            <div
              class="flex h-10 w-10 shrink-0 items-center justify-center overflow-hidden rounded-full bg-surface-container text-xs font-semibold text-secondary ring-[0.5px] ring-outline-variant"
            >
              @if (authStore.currentUser()?.avatar_url) {
                <img [src]="authStore.currentUser()!.avatar_url!" alt="" class="h-full w-full object-cover" />
              } @else {
                {{ initials() }}
              }
            </div>
          }
          <h1 class="truncate text-base font-semibold text-on-surface">{{ headerTitle() }}</h1>
        </div>
        <button
          type="button"
          class="rounded-lg p-2 text-on-surface-variant"
          (click)="theme.toggle()"
          aria-label="Toggle theme"
        >
          <mat-icon>{{ theme.isDark() ? 'light_mode' : 'dark_mode' }}</mat-icon>
        </button>
      </header>
    }
  `
})
export class MobileHeaderComponent {
  title = input('WalletWise');
  showBack = input(false);
  showAvatar = input(false);
  variant = input<'default' | 'brand'>('default');
  theme = inject(ThemeService);
  authStore = inject(AuthStore);

  headerTitle(): string {
    if (this.showAvatar()) {
      return this.authStore.currentUser()?.full_name?.trim() || this.title();
    }
    return this.title();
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
}
