import { ChangeDetectionStrategy, Component, computed, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-signup',
  standalone: true,
  imports: [FormsModule, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="min-h-screen flex items-center justify-center bg-slate-50 p-4 dark:bg-slate-950">
      <div class="w-full max-w-md rounded-3xl bg-white p-8 shadow-xl dark:bg-slate-900">
        <h1 class="text-3xl font-bold text-slate-900 dark:text-white">Create account</h1>
        <p class="mt-2 text-sm text-slate-500">Open registration — admin approval required</p>
        <form class="mt-8 space-y-4" (ngSubmit)="submit()">
          <input class="w-full rounded-2xl border border-slate-200 px-4 py-3 dark:border-slate-700 dark:bg-slate-950 dark:text-white" placeholder="Full name" [ngModel]="fullName()" (ngModelChange)="fullName.set($event)" name="fullName" required />
          <input class="w-full rounded-2xl border border-slate-200 px-4 py-3 dark:border-slate-700 dark:bg-slate-950 dark:text-white" type="email" placeholder="Email" [ngModel]="email()" (ngModelChange)="email.set($event)" name="email" required />
          <input class="w-full rounded-2xl border border-slate-200 px-4 py-3 dark:border-slate-700 dark:bg-slate-950 dark:text-white" type="password" placeholder="Password" [ngModel]="password()" (ngModelChange)="password.set($event)" name="password" required />
          <input class="w-full rounded-2xl border border-slate-200 px-4 py-3 dark:border-slate-700 dark:bg-slate-950 dark:text-white" type="password" placeholder="Confirm password" [ngModel]="confirmPassword()" (ngModelChange)="confirmPassword.set($event)" name="confirm" required />
          <div class="h-1 rounded-full bg-slate-200"><div class="h-1 rounded-full bg-[#1D9E75]" [style.width.%]="strength() * 25"></div></div>
          @if (error()) { <p class="text-sm text-[#E24B4A]">{{ error() }}</p> }
          <button type="submit" class="w-full rounded-2xl bg-[#1D9E75] py-3 font-medium text-white disabled:opacity-60" [disabled]="loading()">Create account</button>
        </form>
        <p class="mt-6 text-center text-sm"><a routerLink="/login" class="text-[#1D9E75]">Already have an account?</a></p>
      </div>
    </div>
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
      await this.router.navigate(['/pending']);
    } catch (e: unknown) {
      const err = e as { error?: { message?: string } };
      this.error.set(err.error?.message ?? 'Unable to create account');
    } finally {
      this.loading.set(false);
    }
  }
}
