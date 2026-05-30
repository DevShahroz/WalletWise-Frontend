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
    <app-auth-shell>
      <div class="ww-auth-form">
        <div class="flex flex-col gap-1">
          <h1 class="text-2xl font-semibold tracking-tight text-on-surface">Set new password</h1>
          <p class="text-sm text-on-surface-variant">Enter your new password below</p>
        </div>

        <form class="flex flex-col gap-4" (ngSubmit)="submit()">
          <div class="flex flex-col gap-1.5">
            <label class="ww-label mb-0" for="password">New password</label>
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
              class="rounded-md px-4 py-3 text-sm"
              [class.border]="true"
              [class.border-primary/30]="ok()"
              [class.bg-primary/10]="ok()"
              [class.text-primary]="ok()"
              [class.border-danger-500/30]="!ok()"
              [class.bg-danger-soft]="!ok()"
              [class.text-danger-500]="!ok()"
            >
              {{ message() }}
            </div>
          }
          <button type="submit" class="ww-btn-primary" [disabled]="loading()">
            {{ loading() ? 'Updating...' : 'Update password' }}
          </button>
        </form>

        <p class="text-center text-sm text-on-surface-variant">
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
