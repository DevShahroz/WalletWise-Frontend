import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { AuthShellComponent } from '../../../shared/layout/auth-shell/auth-shell.component';

@Component({
  selector: 'app-signup-success',
  standalone: true,
  imports: [AuthShellComponent, RouterLink],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-auth-shell tagline="Your account is ready.">
      <div class="ww-auth-card text-center">
        <div class="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary-500/10 text-primary-500">
          <span class="text-2xl">✓</span>
        </div>
        <h1 class="text-2xl font-bold">Account created</h1>
        <p class="ww-muted mx-auto mt-4 max-w-sm">
          Sign in with your email and password to start using WalletWise.
        </p>
        <button type="button" class="ww-btn-primary mx-auto mt-8 w-full max-w-xs" (click)="goSignIn()">
          Sign in
        </button>
        <p class="mt-6 text-center text-sm text-on-surface-variant">
          <a routerLink="/login" class="ww-link">Back to sign in</a>
        </p>
      </div>
    </app-auth-shell>
  `
})
export class SignupSuccessComponent {
  private router = inject(Router);

  goSignIn() {
    void this.router.navigate(['/login']);
  }
}
