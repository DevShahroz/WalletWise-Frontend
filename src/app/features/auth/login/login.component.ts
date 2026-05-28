import { ChangeDetectionStrategy, Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, RouterLink, MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="ww-auth-page">
      <div class="ww-auth-card">
        <div class="mb-8 flex flex-col items-center text-center">
          <div class="ww-logo-mark mb-4">W</div>
          <h1 class="text-2xl font-bold text-on-surface">WalletWise</h1>
          <p class="mt-1 text-sm text-on-surface-variant dark:text-[var(--ww-text-muted)]">
            <span class="dark:hidden">Your finances, simplified</span>
            <span class="hidden dark:inline">Secure financial management</span>
          </p>
        </div>

        <form class="space-y-4" (ngSubmit)="submit()">
          <div>
            <label class="ww-label" for="email">Email Address</label>
            <input
              id="email"
              type="email"
              class="ww-input"
              placeholder="you@example.com"
              [ngModel]="email()"
              (ngModelChange)="email.set($event)"
              name="email"
              required
              autocomplete="email"
            />
          </div>
          <div>
            <div class="mb-1.5 flex items-center justify-between">
              <label class="ww-label mb-0" for="password">Password</label>
              <a routerLink="/forgot-password" class="ww-link !text-xs">Forgot password?</a>
            </div>
            <input
              id="password"
              [type]="showPassword() ? 'text' : 'password'"
              class="ww-input"
              [class.ww-input-error]="error()"
              placeholder="••••••••"
              [ngModel]="password()"
              (ngModelChange)="password.set($event)"
              name="password"
              required
              autocomplete="current-password"
            />
            @if (error()) {
              <p class="mt-1.5 text-xs text-error">{{ error() }}</p>
            }
          </div>

          <button type="submit" class="ww-btn-primary mt-2" [disabled]="loading()">
            {{ loading() ? 'Signing in...' : 'Sign in' }}
          </button>
        </form>

        <div class="ww-or-divider">
          <span class="bg-surface-container-lowest px-2 dark:bg-[var(--ww-surface)]">OR</span>
        </div>

        <button type="button" class="ww-btn-secondary" disabled title="Coming soon">
          <mat-icon class="!text-[18px]">account_circle</mat-icon>
          Sign in with Google
        </button>

        <p class="mt-8 text-center text-sm text-on-surface-variant">
          Don't have an account?
          <a routerLink="/signup" class="ww-link ml-1">Create an account</a>
        </p>
      </div>
    </div>
  `
})
export class LoginComponent implements OnInit {
  private auth = inject(AuthService);
  private route = inject(ActivatedRoute);
  email = signal('');
  password = signal('');
  showPassword = signal(false);
  loading = signal(false);
  error = signal<string | null>(null);

  ngOnInit() {
    if (this.route.snapshot.queryParamMap.get('error') === 'disabled') {
      this.error.set('This account has been disabled. Contact support for help.');
    }
  }

  async submit() {
    this.error.set(null);
    this.loading.set(true);
    try {
      const res = await this.auth.login({ email: this.email(), password: this.password() });
      this.auth.navigateAfterLogin(res.user);
    } catch (e: unknown) {
      const err = e as { error?: { message?: string } };
      this.error.set(err.error?.message ?? 'The password you entered is incorrect. Please try again.');
    } finally {
      this.loading.set(false);
    }
  }
}
