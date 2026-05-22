import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-auth-shell',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="ww-auth-shell">
      <aside class="ww-auth-panel">
        <div class="relative z-10">
          <div class="ww-logo-mark mb-8 !h-12 !w-12 !text-2xl">W</div>
          <h2 class="text-3xl font-bold tracking-tight">WalletWise</h2>
          <p class="mt-3 max-w-sm text-base text-white/85">{{ tagline() }}</p>
        </div>
        <ul class="relative z-10 space-y-4 text-sm text-white/80">
          <li class="flex items-center gap-3">
            <span class="flex h-8 w-8 items-center justify-center rounded-lg bg-white/15 text-lg">✓</span>
            Track income & expenses in PKR
          </li>
          <li class="flex items-center gap-3">
            <span class="flex h-8 w-8 items-center justify-center rounded-lg bg-white/15 text-lg">◎</span>
            Savings goals & monthly budgets
          </li>
          <li class="flex items-center gap-3">
            <span class="flex h-8 w-8 items-center justify-center rounded-lg bg-white/15 text-lg">◈</span>
            Clear reports & home-wallet insights
          </li>
        </ul>
      </aside>

      <div class="ww-auth-form-wrap">
        <ng-content />
      </div>
    </div>
  `
})
export class AuthShellComponent {
  tagline = input('Your personal home wallet — simple, secure, and built for Pakistan.');
}
