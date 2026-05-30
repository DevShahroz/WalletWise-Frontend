import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '../../../core/services/auth.service';
import { AuthShellComponent } from '../../../shared/layout/auth-shell/auth-shell.component';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [FormsModule, RouterLink, AuthShellComponent, MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-auth-shell>
      <div class="ww-auth-form">
        <div class="flex flex-col gap-1">
          <h1 class="text-2xl font-semibold tracking-tight text-on-surface">Reset password</h1>
          <p class="text-sm text-on-surface-variant">Enter the email linked to your account</p>
        </div>

        <form class="flex flex-col gap-4" (ngSubmit)="submit()">
          <div class="flex flex-col gap-1.5">
            <label class="ww-label mb-0" for="email">Email</label>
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
            <div class="rounded-md border border-danger-500/30 bg-danger-soft px-4 py-3 text-sm text-danger-500">{{ error() }}</div>
          }
          @if (success()) {
            <div class="rounded-md border border-primary/30 bg-primary/10 px-4 py-3 text-sm text-primary">{{ success() }}</div>
          }
          <button type="submit" class="ww-btn-primary" [disabled]="loading()">
            {{ loading() ? 'Sending...' : 'Send reset link' }}
          </button>
        </form>

        <p class="text-center text-sm text-on-surface-variant">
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
