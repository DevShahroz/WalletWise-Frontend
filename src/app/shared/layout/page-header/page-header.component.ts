import { ChangeDetectionStrategy, Component, inject, input } from '@angular/core';
import { MatIconModule } from '@angular/material/icon';
import { AuthStore } from '../../../store/auth.store';
import { ThemeService } from '../../../core/services/theme.service';

@Component({
  selector: 'app-page-header',
  standalone: true,
  imports: [MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="ww-section-header">
      <div class="flex min-w-0 flex-1 items-center gap-3">
        @if (showAvatar()) {
          <div
            class="flex h-11 w-11 shrink-0 items-center justify-center overflow-hidden rounded-full bg-surface-container text-sm font-semibold text-secondary ring-[0.5px] ring-outline-variant"
          >
            @if (authStore.currentUser()?.avatar_url) {
              <img [src]="authStore.currentUser()!.avatar_url!" alt="" class="h-full w-full object-cover" />
            } @else {
              {{ initials() }}
            }
          </div>
        }
        <div class="min-w-0">
          @if (subtitle()) {
            <p class="text-sm font-medium text-custom-teal">{{ subtitle() }}</p>
          }
          <h1 class="ww-section-title" [class.mt-1]="subtitle()">{{ title() }}</h1>
        </div>
      </div>

      <div class="flex shrink-0 flex-wrap items-center gap-2">
        @if (showThemeToggle()) {
          <button
            type="button"
            class="rounded-lg p-2 text-on-surface-variant transition hover:bg-surface-container-low"
            (click)="theme.toggle()"
            aria-label="Toggle theme"
          >
            <mat-icon>{{ theme.isDark() ? 'light_mode' : 'dark_mode' }}</mat-icon>
          </button>
        }
        <ng-content />
      </div>
    </div>
  `
})
export class PageHeaderComponent {
  title = input.required<string>();
  subtitle = input<string | undefined>(undefined);
  showAvatar = input(false);
  showThemeToggle = input(false);

  authStore = inject(AuthStore);
  theme = inject(ThemeService);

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
