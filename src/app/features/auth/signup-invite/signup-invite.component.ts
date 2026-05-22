import { ChangeDetectionStrategy, Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { AuthShellComponent } from '../../../shared/layout/auth-shell/auth-shell.component';

@Component({
  selector: 'app-signup-invite',
  standalone: true,
  imports: [FormsModule, AuthShellComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-auth-shell tagline="You've been invited to join WalletWise.">
      <div class="ww-auth-card">
        <h1 class="text-2xl font-bold sm:text-3xl">Join with invite</h1>
        @if (validating()) {
          <p class="ww-muted mt-2">Checking invite code…</p>
        } @else if (inviteValid() === true) {
          <p class="mt-2 text-sm font-medium text-primary-500">Invite code is valid</p>
        } @else if (inviteValid() === false) {
          <p class="mt-2 text-sm text-danger-500">{{ validateMessage() }}</p>
        }

        <form class="mt-8 space-y-4" (ngSubmit)="submit()">
          <div>
            <label class="ww-label">Invite code</label>
            <input class="ww-input" [ngModel]="inviteCode()" (ngModelChange)="onCodeChange($event)" name="code" required />
          </div>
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
          </div>
          @if (error()) {
            <div class="rounded-2xl border border-danger-500/30 bg-danger-50 px-4 py-3 text-sm text-danger-500">{{ error() }}</div>
          }
          <button type="submit" class="ww-btn-primary" [disabled]="loading() || inviteValid() === false">Join WalletWise</button>
        </form>
      </div>
    </app-auth-shell>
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
