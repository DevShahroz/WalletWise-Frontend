import { ChangeDetectionStrategy, Component, inject, OnInit, signal } from '@angular/core';
import { UserService } from '../../../core/services/user.service';
import { InviteService } from '../../../core/services/invite.service';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6">
      <div>
        <h1 class="ww-section-title">Admin dashboard</h1>
        <p class="ww-muted mt-1">Overview of users and invites</p>
      </div>
      <div class="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div class="ww-card-padded">
          <p class="ww-muted">Total users</p>
          <p class="mt-2 text-2xl font-bold tabular-nums sm:text-3xl">{{ userStats()?.['total'] ?? 0 }}</p>
        </div>
        <div class="ww-card-padded">
          <p class="ww-muted">Active</p>
          <p class="mt-2 text-2xl font-bold tabular-nums text-primary-500 sm:text-3xl">{{ userStats()?.['active'] ?? 0 }}</p>
        </div>
        <div class="ww-card-padded">
          <p class="ww-muted">Pending</p>
          <p class="mt-2 text-2xl font-bold tabular-nums text-secondary-500 sm:text-3xl">{{ userStats()?.['pending'] ?? 0 }}</p>
        </div>
        <div class="ww-card-padded">
          <p class="ww-muted">Invites total</p>
          <p class="mt-2 text-2xl font-bold tabular-nums sm:text-3xl">{{ inviteStats()?.['total'] ?? 0 }}</p>
        </div>
      </div>
    </div>
  `
})
export class AdminDashboardComponent implements OnInit {
  private users = inject(UserService);
  private invites = inject(InviteService);
  userStats = signal<Record<string, number> | null>(null);
  inviteStats = signal<Record<string, number> | null>(null);

  async ngOnInit() {
    this.userStats.set(await this.users.getUserStats());
    this.inviteStats.set(await this.invites.getStats());
  }
}
