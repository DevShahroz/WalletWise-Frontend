import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-pending',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="min-h-screen flex items-center justify-center bg-slate-50 p-4 dark:bg-slate-950">
      <div class="max-w-md text-center">
        @if (disabled()) {
          <h1 class="text-2xl font-bold text-[#E24B4A]">Account disabled</h1>
          <p class="mt-4 text-slate-600">Contact support to restore access.</p>
        } @else {
          <h1 class="text-2xl font-bold text-slate-900 dark:text-white">Pending approval</h1>
          <p class="mt-4 text-slate-600 dark:text-slate-400">
            Your account is waiting for admin approval. You will be notified when it is active.
          </p>
        }
        <button
          type="button"
          class="mt-8 rounded-2xl border border-slate-300 px-6 py-3 text-sm font-medium"
          (click)="logout()"
        >
          Sign out
        </button>
      </div>
    </div>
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
