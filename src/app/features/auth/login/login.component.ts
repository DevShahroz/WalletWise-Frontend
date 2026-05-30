import { ChangeDetectionStrategy, Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '../../../core/services/auth.service';
import { AuthShellComponent } from '../../../shared/layout/auth-shell/auth-shell.component';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, RouterLink, MatIconModule, AuthShellComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-auth-shell>
      <div class="ww-auth-form">
        <div class="flex flex-col gap-1">
          <h1 class="text-2xl font-semibold tracking-tight text-on-surface">Welcome back</h1>
          <p class="text-sm text-on-surface-variant">Sign in to your WalletWise account</p>
        </div>

        <form class="flex flex-col gap-4" (ngSubmit)="submit()">
          <div class="flex flex-col gap-1.5">
            <label class="ww-label mb-0" for="email">Email</label>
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

          <div class="flex flex-col gap-1.5">
            <div class="flex items-center justify-between">
              <label class="ww-label mb-0" for="password">Password</label>
              <a routerLink="/forgot-password" class="ww-link text-xs!">Forgot password?</a>
            </div>
            <div class="relative">
              <input
                id="password"
                [type]="showPassword() ? 'text' : 'password'"
                class="ww-input pr-10"
                [class.ww-input-error]="error()"
                placeholder="Enter your password"
                [ngModel]="password()"
                (ngModelChange)="password.set($event)"
                name="password"
                required
                autocomplete="current-password"
              />
              <button
                type="button"
                class="absolute right-3 top-1/2 -translate-y-1/2 text-on-surface-variant"
                (click)="showPassword.set(!showPassword())"
                tabindex="-1"
                aria-label="Toggle password visibility"
              >
                <mat-icon class="text-[22px]!">{{ showPassword() ? 'visibility' : 'visibility_off' }}</mat-icon>
              </button>
            </div>
            @if (error()) {
              <p class="text-xs text-error">{{ error() }}</p>
            }
          </div>

          <button type="submit" class="ww-btn-primary mt-1" [disabled]="loading()">
            <mat-icon class="text-[22px]!">login</mat-icon>
            {{ loading() ? 'Signing in...' : 'Sign in' }}
          </button>
        </form>

        <p class="text-center text-sm text-on-surface-variant">
          Don't have an account?
          <a routerLink="/signup" class="ww-link ml-1">Create one</a>
        </p>
      </div>
    </app-auth-shell>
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
