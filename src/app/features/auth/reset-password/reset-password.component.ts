import { ChangeDetectionStrategy, Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-reset-password',
  standalone: true,
  imports: [FormsModule, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="min-h-screen flex items-center justify-center bg-slate-50 p-4 dark:bg-slate-950">
      <div class="w-full max-w-md rounded-3xl bg-white p-8 shadow-xl dark:bg-slate-900">
        <h1 class="text-3xl font-bold">Set new password</h1>
        <form class="mt-8 space-y-4" (ngSubmit)="submit()">
          <input class="w-full rounded-2xl border border-slate-200 px-4 py-3 dark:border-slate-700 dark:bg-slate-950 dark:text-white" type="password" placeholder="New password" [ngModel]="password()" (ngModelChange)="password.set($event)" name="password" required />
          @if (message()) { <p class="text-sm" [class.text-[#1D9E75]]="ok()" [class.text-[#E24B4A]]="!ok()">{{ message() }}</p> }
          <button type="submit" class="w-full rounded-2xl bg-[#1D9E75] py-3 text-white" [disabled]="loading()">Update password</button>
        </form>
        <p class="mt-6 text-center text-sm"><a routerLink="/login" class="text-[#1D9E75]">Login</a></p>
      </div>
    </div>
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
      this.message.set('Reset failed');
      this.ok.set(false);
    } finally {
      this.loading.set(false);
    }
  }
}
