import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { AuthService } from '../../../core/services/auth.service';
import { AuthShellComponent } from '../../../shared/layout/auth-shell/auth-shell.component';

@Component({
  selector: 'app-signup',
  standalone: true,
  imports: [FormsModule, RouterLink, AuthShellComponent, MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-auth-shell>
      <div class="ww-auth-form">
        <div class="flex flex-col gap-1">
          <h1 class="text-2xl font-semibold tracking-tight text-on-surface">Create your account</h1>
          <p class="text-sm text-on-surface-variant">Start managing your money smarter</p>
        </div>

        <form class="flex flex-col gap-4" (ngSubmit)="submit()">
          <div class="flex gap-3">
            <div class="flex flex-1 flex-col gap-1.5">
              <label class="ww-label mb-0">First name</label>
              <input class="ww-input" [ngModel]="firstName()" (ngModelChange)="firstName.set($event)" name="firstName" required />
            </div>
            <div class="flex flex-1 flex-col gap-1.5">
              <label class="ww-label mb-0">Last name</label>
              <input class="ww-input" [ngModel]="lastName()" (ngModelChange)="lastName.set($event)" name="lastName" required />
            </div>
          </div>

          <div class="flex flex-col gap-1.5">
            <label class="ww-label mb-0">Email</label>
            <input class="ww-input" type="email" placeholder="you@example.com" [ngModel]="email()" (ngModelChange)="email.set($event)" name="email" required />
          </div>

          <div class="flex flex-col gap-1.5">
            <label class="ww-label mb-0">Password</label>
            <input class="ww-input" [type]="showPassword() ? 'text' : 'password'" placeholder="Create a strong password" [ngModel]="password()" (ngModelChange)="password.set($event)" name="password" required />
            <div class="flex gap-1 mt-1">
              @for (segment of [0, 1, 2, 3]; track segment) {
                <div
                  class="h-1 flex-1 rounded-sm bg-surface-container transition-colors"
                  [class.!bg-error]="strength() >= 1 && segment === 0 && strength() < 2"
                  [class.!bg-warning]="strength() >= 2 && segment <= 1 && strength() < 3"
                  [class.!bg-accent]="strength() >= 3 && segment <= 2 && strength() < 4"
                  [class.!bg-primary]="strength() >= 4"
                ></div>
              }
            </div>
          </div>

          <div class="flex flex-col gap-1.5">
            <label class="ww-label mb-0">Confirm password</label>
            <input class="ww-input" [type]="showPassword() ? 'text' : 'password'" placeholder="Repeat your password" [ngModel]="confirmPassword()" (ngModelChange)="confirmPassword.set($event)" name="confirm" required />
          </div>

          @if (error()) {
            <div class="rounded-md border border-danger-500/30 bg-danger-soft px-4 py-3 text-sm text-danger-500">{{ error() }}</div>
          }

          <button type="submit" class="ww-btn-primary mt-1" [disabled]="loading()">
            <mat-icon class="text-[22px]!">person_add</mat-icon>
            {{ loading() ? 'Creating account...' : 'Create account' }}
          </button>
        </form>

        <p class="text-center text-sm text-on-surface-variant">
          Already have an account?
          <a routerLink="/login" class="ww-link ml-1">Sign in</a>
        </p>
      </div>
    </app-auth-shell>
  `
})
export class SignupComponent {
  private auth = inject(AuthService);
  private router = inject(Router);

  firstName = signal('');
  lastName = signal('');
  email = signal('');
  password = signal('');
  confirmPassword = signal('');
  showPassword = signal(false);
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
    const fullName = `${this.firstName().trim()} ${this.lastName().trim()}`.trim();
    if (!fullName) {
      this.error.set('Please enter your name');
      return;
    }
    this.loading.set(true);
    this.error.set(null);
    try {
      await this.auth.signup({
        fullName,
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
