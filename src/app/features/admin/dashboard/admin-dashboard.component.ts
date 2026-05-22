import { ChangeDetectionStrategy, Component, inject, OnInit, signal } from '@angular/core';
import { UserService } from '../../../core/services/user.service';
import { InviteService } from '../../../core/services/invite.service';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h1 class="text-2xl font-bold">Admin dashboard</h1>
    <div class="mt-6 grid gap-4 sm:grid-cols-4">
      <div class="rounded-2xl bg-white p-4 dark:bg-slate-900"><p class="text-sm text-slate-500">Total users</p><p class="text-2xl font-bold tabular-nums">{{ userStats()?.['total'] ?? 0 }}</p></div>
      <div class="rounded-2xl bg-white p-4 dark:bg-slate-900"><p class="text-sm text-slate-500">Active</p><p class="text-2xl font-bold tabular-nums text-[#1D9E75]">{{ userStats()?.['active'] ?? 0 }}</p></div>
      <div class="rounded-2xl bg-white p-4 dark:bg-slate-900"><p class="text-sm text-slate-500">Pending</p><p class="text-2xl font-bold tabular-nums">{{ userStats()?.['pending'] ?? 0 }}</p></div>
      <div class="rounded-2xl bg-white p-4 dark:bg-slate-900"><p class="text-sm text-slate-500">Invites total</p><p class="text-2xl font-bold tabular-nums">{{ inviteStats()?.['total'] ?? 0 }}</p></div>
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
