import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { AuthShellComponent } from '../../../shared/layout/auth-shell/auth-shell.component';

@Component({
  selector: 'app-signup',
  standalone: true,
  imports: [FormsModule, RouterLink, AuthShellComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-auth-shell>
      <div class="ww-auth-card">
        <div class="mb-8 flex flex-col items-center text-center lg:items-start lg:text-left">
          <div class="ww-logo-mark mb-4 lg:hidden">W</div>
          <h1 class="text-2xl font-bold tracking-tight">Create account</h1>
          <p class="ww-muted mt-1">Sign up and start managing your finances</p>
        </div>

        <form class="w-full space-y-4" (ngSubmit)="submit()">
          <div>
            <label class="ww-label">Full name</label>
            <input class="ww-input" [ngModel]="fullName()" (ngModelChange)="fullName.set($event)" name="fullName" required />
          </div>
          <div>
            <label class="ww-label">Email</label>
            <input class="ww-input" type="email" [ngModel]="email()" (ngModelChange)="email.set($event)" name="email" required />
          </div>
          <div>
            <label class="ww-label">Password</label>
            <input class="ww-input" type="password" [ngModel]="password()" (ngModelChange)="password.set($event)" name="password" required />
            <div class="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700">
              <div class="h-full rounded-full bg-custom-teal transition-all" [style.width.%]="strength() * 25"></div>
            </div>
          </div>
          <div>
            <label class="ww-label">Confirm password</label>
            <input class="ww-input" type="password" [ngModel]="confirmPassword()" (ngModelChange)="confirmPassword.set($event)" name="confirm" required />
          </div>
          @if (error()) {
            <div class="rounded-xl border border-danger-500/30 bg-danger-soft px-4 py-3 text-sm text-danger-500">{{ error() }}</div>
          }
          <button type="submit" class="ww-btn-primary" [disabled]="loading()">Create account</button>
        </form>
        <p class="mt-8 text-center text-sm text-slate-500">
          <a routerLink="/login" class="ww-link">Already have an account?</a>
        </p>
      </div>
    </app-auth-shell>
  `
})
export class SignupComponent {
  private auth = inject(AuthService);
  private router = inject(Router);

  fullName = signal('');
  email = signal('');
  password = signal('');
  confirmPassword = signal('');
  loading = signal(false);
  error = signal<string | null>(null);

  strength = computed(() => {
    const p = this.password();
    let s = 0;
    if (p.length >= 8) s++;
    if (/[A-Z]/.test(p)) s++;
    if (/[0-9]/.test(p)) s++;
    if (/[^A-Za-z0-9]/.test(p)) s++;
    return s;
  });

  async submit() {
    if (this.password() !== this.confirmPassword()) {
      this.error.set('Passwords do not match');
      return;
    }
    this.loading.set(true);
    try {
      await this.auth.signup({
        fullName: this.fullName(),
        email: this.email(),
        password: this.password()
      });
      await this.router.navigate(['/signup/success']);
    } catch (e: unknown) {
      const err = e as { error?: { message?: string } };
      this.error.set(err.error?.message ?? 'Unable to create account');
    } finally {
      this.loading.set(false);
    }
  }
}
