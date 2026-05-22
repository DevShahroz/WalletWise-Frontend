import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [FormsModule, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="min-h-screen flex items-center justify-center bg-slate-50 p-4 dark:bg-slate-950">
      <div class="w-full max-w-md rounded-3xl bg-white p-8 shadow-xl dark:bg-slate-900">
        <h1 class="text-3xl font-bold text-slate-900 dark:text-white">Welcome back</h1>
        <p class="mt-2 text-sm text-slate-500">Sign in to WalletWise</p>
        <form class="mt-8 space-y-4" (ngSubmit)="submit()">
          <input
            type="email"
            class="w-full rounded-2xl border border-slate-200 px-4 py-3 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            placeholder="Email"
            [ngModel]="email()"
            (ngModelChange)="email.set($event)"
            name="email"
            required
          />
          <input
            [type]="showPassword() ? 'text' : 'password'"
            class="w-full rounded-2xl border border-slate-200 px-4 py-3 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            placeholder="Password"
            [ngModel]="password()"
            (ngModelChange)="password.set($event)"
            name="password"
            required
          />
          <button type="button" class="text-sm text-[#1D9E75]" (click)="showPassword.update((v) => !v)">
            {{ showPassword() ? 'Hide' : 'Show' }} password
          </button>
          @if (error()) {
            <p class="text-sm text-[#E24B4A]">{{ error() }}</p>
          }
          <button
            type="submit"
            class="w-full rounded-2xl bg-[#1D9E75] py-3 font-medium text-white disabled:opacity-60"
            [disabled]="loading()"
          >
            @if (loading()) { Signing in... } @else { Sign in }
          </button>
        </form>
        <p class="mt-6 text-center text-sm text-slate-500">
          <a routerLink="/forgot-password" class="text-[#1D9E75]">Forgot password?</a>
          · <a routerLink="/signup" class="text-[#1D9E75]">Sign up</a>
        </p>
      </div>
    </div>
  `
})
export class LoginComponent {
  private auth = inject(AuthService);
  private router = inject(Router);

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
