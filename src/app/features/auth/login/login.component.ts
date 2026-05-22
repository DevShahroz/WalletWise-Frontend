import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { AuthShellComponent } from '../../../shared/layout/auth-shell/auth-shell.component';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, RouterLink, AuthShellComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-auth-shell>
      <div class="ww-auth-card lg:shadow-2xl">
        <div class="mb-8 flex flex-col items-center text-center lg:items-start lg:text-left">
          <div class="ww-logo-mark mb-4 lg:hidden">W</div>
          <h1 class="text-2xl font-bold tracking-tight text-zinc-900 dark:text-white">Sign in</h1>
          <p class="ww-muted mt-1">Welcome back — manage your home wallet</p>
        </div>

        <form class="space-y-5" (ngSubmit)="submit()">
          <div>
            <label class="ww-label normal-case" for="email">Email</label>
            <input id="email" type="email" class="ww-input" placeholder="you@example.com" [ngModel]="email()" (ngModelChange)="email.set($event)" name="email" required autocomplete="email" />
          </div>
          <div>
            <div class="mb-1.5 flex items-center justify-between">
              <label class="ww-label mb-0 normal-case" for="password">Password</label>
              <a routerLink="/forgot-password" class="ww-link !text-xs !font-medium !normal-case">Forgot?</a>
            </div>
            <input id="password" [type]="showPassword() ? 'text' : 'password'" class="ww-input" placeholder="••••••••" [ngModel]="password()" (ngModelChange)="password.set($event)" name="password" required autocomplete="current-password" />
          </div>

          @if (error()) {
            <div class="rounded-xl border border-danger-500/30 bg-danger-soft px-4 py-3 text-sm text-danger-500">{{ error() }}</div>
          }

          <button type="submit" class="ww-btn-primary" [disabled]="loading()">
            {{ loading() ? 'Signing in...' : 'Sign in' }}
          </button>
        </form>

        <p class="mt-8 text-center text-sm text-zinc-500">
          No account?
          <a routerLink="/signup" class="ww-link ml-1 !normal-case">Create one</a>
        </p>
      </div>
    </app-auth-shell>
  `
})
export class LoginComponent {
  private auth = inject(AuthService);
  email = signal('');
  password = signal('');
  showPassword = signal(false);
  loading = signal(false);
  error = signal<string | null>(null);

  async submit() {
    this.error.set(null);
    this.loading.set(true);
    try {
      const res = await this.auth.login({ email: this.email(), password: this.password() });
      this.auth.navigateAfterLogin(res.user);
    } catch (e: unknown) {
      const err = e as { error?: { message?: string } };
      this.error.set(err.error?.message ?? 'Sign in failed');
    } finally {
      this.loading.set(false);
    }
  }
}
