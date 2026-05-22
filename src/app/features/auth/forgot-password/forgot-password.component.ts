import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { AuthShellComponent } from '../../../shared/layout/auth-shell/auth-shell.component';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [FormsModule, RouterLink, AuthShellComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-auth-shell tagline="We'll send you a link to reset your password.">
      <div class="ww-auth-card">
        <h1 class="text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">Reset password</h1>
        <p class="ww-muted mt-2">Enter the email linked to your account</p>

        <form class="mt-8 space-y-5" (ngSubmit)="submit()">
          <div>
            <label class="ww-label" for="email">Email</label>
            <input
              id="email"
              class="ww-input"
              type="email"
              placeholder="you@example.com"
              [ngModel]="email()"
              (ngModelChange)="email.set($event)"
              name="email"
              required
              autocomplete="email"
            />
          </div>
          @if (error()) {
            <div class="rounded-2xl border border-danger-500/30 bg-danger-50 px-4 py-3 text-sm text-danger-500 dark:bg-danger-950/40">
              {{ error() }}
            </div>
          }
          @if (success()) {
            <div class="rounded-2xl border border-primary-500/30 bg-primary-500/10 px-4 py-3 text-sm text-primary-600">
              {{ success() }}
            </div>
          }
          <button type="submit" class="ww-btn-primary" [disabled]="loading()">
            {{ loading() ? 'Sending...' : 'Send reset link' }}
          </button>
        </form>

        <p class="mt-8 text-center text-sm text-slate-500">
          <a routerLink="/login" class="ww-link">Back to sign in</a>
        </p>
      </div>
    </app-auth-shell>
  `
})
export class ForgotPasswordComponent {
  private auth = inject(AuthService);
  email = signal('');
  loading = signal(false);
  error = signal<string | null>(null);
  success = signal<string | null>(null);

  async submit() {
    this.loading.set(true);
    this.error.set(null);
    this.success.set(null);
    try {
      const res = await this.auth.forgotPassword(this.email());
      this.success.set(res.message);
    } catch {
      this.error.set('Unable to send reset email');
    } finally {
      this.loading.set(false);
    }
  }
}
