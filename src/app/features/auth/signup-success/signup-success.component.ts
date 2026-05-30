import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';
import { AuthShellComponent } from '../../../shared/layout/auth-shell/auth-shell.component';

@Component({
  selector: 'app-signup-success',
  standalone: true,
  imports: [AuthShellComponent, RouterLink, MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-auth-shell>
      <div class="ww-auth-form text-center">
        <div class="mx-auto mb-2 flex h-16 w-16 items-center justify-center rounded-full bg-primary/10 text-primary">
          <mat-icon class="text-[28px]!">check_circle</mat-icon>
        </div>
        <h1 class="text-2xl font-semibold text-on-surface">Account created</h1>
        <p class="mx-auto mt-3 max-w-sm text-sm text-on-surface-variant">
          Sign in with your email and password to start using WalletWise.
        </p>
        <button type="button" class="ww-btn-primary mt-6" (click)="goSignIn()">Sign in</button>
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
