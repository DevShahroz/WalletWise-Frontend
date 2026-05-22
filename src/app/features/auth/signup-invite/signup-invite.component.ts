import { ChangeDetectionStrategy, Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-signup-invite',
  standalone: true,
  imports: [FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="min-h-screen flex items-center justify-center bg-slate-50 p-4 dark:bg-slate-950">
      <div class="w-full max-w-md rounded-3xl bg-white p-8 shadow-xl dark:bg-slate-900">
        <h1 class="text-3xl font-bold text-slate-900 dark:text-white">Join with invite</h1>
        @if (validating()) {
          <p class="mt-2 text-sm text-slate-500">Checking invite...</p>
        } @else if (inviteValid() === true) {
          <p class="mt-2 text-sm text-[#1D9E75]">Invite code is valid</p>
        } @else if (inviteValid() === false) {
          <p class="mt-2 text-sm text-[#E24B4A]">{{ validateMessage() }}</p>
        }
        <form class="mt-8 space-y-4" (ngSubmit)="submit()">
          <input class="w-full rounded-2xl border border-slate-200 px-4 py-3 dark:border-slate-700 dark:bg-slate-950 dark:text-white" placeholder="Invite code" [ngModel]="inviteCode()" (ngModelChange)="onCodeChange($event)" name="code" required />
          <input class="w-full rounded-2xl border border-slate-200 px-4 py-3 dark:border-slate-700 dark:bg-slate-950 dark:text-white" placeholder="Full name" [ngModel]="fullName()" (ngModelChange)="fullName.set($event)" name="fullName" required />
          <input class="w-full rounded-2xl border border-slate-200 px-4 py-3 dark:border-slate-700 dark:bg-slate-950 dark:text-white" type="email" placeholder="Email" [ngModel]="email()" (ngModelChange)="email.set($event)" name="email" required />
          <input class="w-full rounded-2xl border border-slate-200 px-4 py-3 dark:border-slate-700 dark:bg-slate-950 dark:text-white" type="password" placeholder="Password" [ngModel]="password()" (ngModelChange)="password.set($event)" name="password" required />
          @if (error()) { <p class="text-sm text-[#E24B4A]">{{ error() }}</p> }
          <button type="submit" class="w-full rounded-2xl bg-[#1D9E75] py-3 font-medium text-white disabled:opacity-60" [disabled]="loading() || inviteValid() === false">Join WalletWise</button>
        </form>
      </div>
    </div>
  `
})
export class SignupInviteComponent implements OnInit {
  private auth = inject(AuthService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);

  inviteCode = signal('');
  fullName = signal('');
  email = signal('');
  password = signal('');
  loading = signal(false);
  error = signal<string | null>(null);
  validating = signal(false);
  inviteValid = signal<boolean | null>(null);
  validateMessage = signal('');

  ngOnInit() {
    const code = this.route.snapshot.queryParamMap.get('code');
    if (code) {
      this.inviteCode.set(code);
      void this.validateCode(code);
    }
  }

  onCodeChange(code: string) {
    this.inviteCode.set(code);
    void this.validateCode(code);
  }

  async validateCode(code: string) {
    if (!code?.trim()) {
      this.inviteValid.set(null);
      return;
    }
    this.validating.set(true);
    try {
      const res = await this.auth.validateInvite(code.trim());
      this.inviteValid.set(res.valid);
      this.validateMessage.set(res.message);
    } catch {
      this.inviteValid.set(false);
      this.validateMessage.set('Invalid invite code');
    } finally {
      this.validating.set(false);
    }
  }

  async submit() {
    this.error.set(null);
    this.loading.set(true);
    try {
      await this.auth.signupWithInvite({
        fullName: this.fullName(),
        email: this.email(),
        password: this.password(),
        inviteCode: this.inviteCode()
      });
      const loginRes = await this.auth.login({ email: this.email(), password: this.password() });
      this.auth.navigateAfterLogin(loginRes.user);
    } catch (e: unknown) {
      const err = e as { error?: { message?: string } };
      this.error.set(err.error?.message ?? 'Signup failed');
    } finally {
      this.loading.set(false);
    }
  }
}
