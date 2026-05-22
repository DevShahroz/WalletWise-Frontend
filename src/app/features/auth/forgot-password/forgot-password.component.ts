import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-forgot-password',
  standalone: true,
  imports: [FormsModule, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="min-h-screen flex items-center justify-center bg-slate-50 p-4 dark:bg-slate-950">
      <div class="w-full max-w-md rounded-3xl bg-white p-8 shadow-xl dark:bg-slate-900">
        <h1 class="text-3xl font-bold text-slate-900 dark:text-white">Reset password</h1>
        <form class="mt-8 space-y-4" (ngSubmit)="submit()">
          <input class="w-full rounded-2xl border border-slate-200 px-4 py-3 dark:border-slate-700 dark:bg-slate-950 dark:text-white" type="email" placeholder="Email" [ngModel]="email()" (ngModelChange)="email.set($event)" name="email" required />
          @if (error()) { <p class="text-sm text-[#E24B4A]">{{ error() }}</p> }
          @if (success()) { <p class="text-sm text-[#1D9E75]">{{ success() }}</p> }
          <button type="submit" class="w-full rounded-2xl bg-[#1D9E75] py-3 font-medium text-white" [disabled]="loading()">Send reset link</button>
        </form>
        <p class="mt-6 text-center text-sm"><a routerLink="/login" class="text-[#1D9E75]">Back to login</a></p>
      </div>
    </div>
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
