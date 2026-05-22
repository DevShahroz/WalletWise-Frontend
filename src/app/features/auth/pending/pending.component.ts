import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';
import { AuthShellComponent } from '../../../shared/layout/auth-shell/auth-shell.component';

@Component({
  selector: 'app-pending',
  standalone: true,
  imports: [AuthShellComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-auth-shell tagline="We're reviewing your account.">
      <div class="ww-auth-card text-center">
        @if (disabled()) {
          <div class="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-danger-500/10 text-danger-500">
            <span class="text-2xl">!</span>
          </div>
          <h1 class="text-2xl font-bold text-danger-500">Account disabled</h1>
          <p class="ww-muted mt-4">Contact support to restore access.</p>
        } @else {
          <div class="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-primary-500/10 text-primary-500">
            <span class="text-2xl">⏳</span>
          </div>
          <h1 class="text-2xl font-bold">Pending approval</h1>
          <p class="ww-muted mt-4 max-w-sm mx-auto">
            Your account is waiting for admin approval. You'll get access once an administrator activates it.
          </p>
        }
        <button type="button" class="ww-btn-secondary mt-8 w-full max-w-xs mx-auto" (click)="logout()">Sign out</button>
      </div>
    </app-auth-shell>
  `
})
export class PendingComponent {
  private auth = inject(AuthService);
  private route = inject(ActivatedRoute);
  disabled = signal(this.route.snapshot.queryParamMap.get('reason') === 'disabled');

  logout() {
    void this.auth.logout();
  }
}
