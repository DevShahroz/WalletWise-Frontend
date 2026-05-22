import { ChangeDetectionStrategy, Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { AuthShellComponent } from '../../../shared/layout/auth-shell/auth-shell.component';

@Component({
  selector: 'app-reset-password',
  standalone: true,
  imports: [FormsModule, RouterLink, AuthShellComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-auth-shell tagline="Choose a strong new password for your account.">
      <div class="ww-auth-card">
        <h1 class="text-2xl font-bold text-slate-900 sm:text-3xl dark:text-white">Set new password</h1>
        <p class="ww-muted mt-2">Enter your new password below</p>

        <form class="mt-8 space-y-5" (ngSubmit)="submit()">
          <div>
            <label class="ww-label" for="password">New password</label>
            <input
              id="password"
              class="ww-input"
              type="password"
              placeholder="••••••••"
              [ngModel]="password()"
              (ngModelChange)="password.set($event)"
              name="password"
              required
              autocomplete="new-password"
            />
          </div>
          @if (message()) {
            <div
              class="rounded-2xl px-4 py-3 text-sm"
              [class.border]="true"
              [class.border-primary-500/30]="ok()"
              [class.bg-primary-500/10]="ok()"
              [class.text-primary-600]="ok()"
              [class.border-danger-500/30]="!ok()"
              [class.bg-danger-50]="!ok()"
              [class.text-danger-500]="!ok()"
            >
              {{ message() }}
            </div>
          }
          <button type="submit" class="ww-btn-primary" [disabled]="loading()">
            {{ loading() ? 'Updating...' : 'Update password' }}
          </button>
        </form>

        <p class="mt-8 text-center text-sm text-slate-500">
          <a routerLink="/login" class="ww-link">Back to sign in</a>
        </p>
      </div>
    </app-auth-shell>
  `
})
export class ResetPasswordComponent implements OnInit {
  private auth = inject(AuthService);
  private route = inject(ActivatedRoute);
  token = signal('');
  password = signal('');
  loading = signal(false);
  message = signal<string | null>(null);
  ok = signal(false);

  ngOnInit() {
    const t = this.route.snapshot.queryParamMap.get('token');
    if (t) this.token.set(t);
  }

  async submit() {
    this.loading.set(true);
    try {
      const res = await this.auth.resetPassword(this.token(), this.password());
      this.message.set(res.message);
      this.ok.set(true);
    } catch {
      this.message.set('Reset failed. The link may have expired.');
      this.ok.set(false);
    } finally {
      this.loading.set(false);
    }
  }
}
