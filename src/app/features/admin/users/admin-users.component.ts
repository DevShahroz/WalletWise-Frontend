import { ChangeDetectionStrategy, Component, computed, inject, OnInit, signal } from '@angular/core';
import { User } from '../../../core/models/user.model';
import { UserService } from '../../../core/services/user.service';
import { ToastService } from '../../../core/services/toast.service';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { MatDialog } from '@angular/material/dialog';

type UserFilter = 'all' | 'active' | 'disabled';

@Component({
  selector: 'app-admin-users',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6">
      <div>
        <h1 class="ww-section-title">Control Panel</h1>
        <p class="ww-muted mt-1">Manage registered accounts</p>
      </div>

      <div class="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div class="ww-card-padded">
          <p class="ww-muted">Total users</p>
          <p class="mt-2 text-2xl font-bold tabular-nums sm:text-3xl">{{ userStats().total }}</p>
        </div>
        <div class="ww-card-padded">
          <p class="ww-muted">Active</p>
          <p class="mt-2 text-2xl font-bold tabular-nums text-primary-500 sm:text-3xl">{{ userStats().active }}</p>
        </div>
        <div class="ww-card-padded">
          <p class="ww-muted">Disabled</p>
          <p class="mt-2 text-2xl font-bold tabular-nums text-secondary-500 sm:text-3xl">{{ userStats().disabled }}</p>
        </div>
      </div>

      <div class="flex flex-wrap gap-2">
        @for (f of filters; track f) {
          <button
            type="button"
            class="ww-chip capitalize"
            [class.ww-chip-active]="filter() === f"
            [class.ww-chip-inactive]="filter() !== f"
            (click)="setFilter(f)"
          >
            {{ f }}
          </button>
        }
      </div>

      <div class="space-y-3">
        @for (u of filteredUsers(); track u.id) {
          <div class="ww-card-padded flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div class="min-w-0">
              <p class="truncate font-semibold">{{ u.full_name }}</p>
              <p class="truncate text-sm text-slate-500">{{ u.email }}</p>
              <span
                class="mt-2 inline-block rounded-full px-2.5 py-0.5 text-xs font-medium capitalize"
                [class.bg-amber-100]="u.status === 'pending'"
                [class.text-amber-800]="u.status === 'pending'"
                [class.bg-primary-500/15]="u.status === 'active'"
                [class.text-primary-600]="u.status === 'active'"
                [class.bg-slate-100]="u.status === 'disabled'"
                [class.text-slate-600]="u.status === 'disabled'"
              >
                {{ u.status }}
              </span>
            </div>
            <div class="flex flex-wrap gap-2 sm:shrink-0">
              @if (u.status === 'pending') {
                <button type="button" class="ww-btn-primary !w-auto px-5 py-2 text-sm" (click)="setStatus(u, 'active')">Activate</button>
                <button type="button" class="ww-btn-secondary !w-auto px-5 py-2" (click)="setStatus(u, 'disabled')">Disable</button>
              } @else if (u.status === 'active') {
                <button type="button" class="ww-btn-secondary !w-auto px-5 py-2" (click)="setStatus(u, 'disabled')">Disable</button>
              } @else {
                <button type="button" class="ww-btn-primary !w-auto px-5 py-2 text-sm" (click)="setStatus(u, 'active')">Re-enable</button>
              }
            </div>
          </div>
        } @empty {
          <div class="ww-card-padded text-center">
            <p class="ww-muted">No users match this filter.</p>
          </div>
        }
      </div>
    </div>
  `
})
export class AdminUsersComponent implements OnInit {
  private userService = inject(UserService);
  private dialog = inject(MatDialog);
  private toast = inject(ToastService);

  private allUsers = signal<User[]>([]);
  filter = signal<UserFilter>('all');
  filters: UserFilter[] = ['all', 'active', 'disabled'];

  userStats = computed(() => {
    const users = this.manageableUsers();
    return {
      total: users.length,
      active: users.filter((u) => u.status === 'active').length,
      disabled: users.filter((u) => u.status === 'disabled').length
    };
  });

  filteredUsers = computed(() => {
    const f = this.filter();
    const list = this.manageableUsers();
    if (f === 'all') return list;
    return list.filter((u) => u.status === f);
  });

  ngOnInit() {
    void this.load();
  }

  setFilter(f: UserFilter) {
    this.filter.set(f);
  }

  private manageableUsers() {
    return this.allUsers().filter((u) => u.role !== 'superadmin');
  }

  async load() {
    const res = await this.userService.listUsers();
    this.allUsers.set(res.users ?? []);
  }

  async setStatus(u: User, status: 'active' | 'disabled') {
    const ref = this.dialog.open(ConfirmDialogComponent, {
      data: { title: 'Update user', message: `Set ${u.full_name} to ${status}?`, confirmLabel: 'Update' }
    });
    const ok = await ref.afterClosed().toPromise();
    if (!ok) return;
    const prev = [...this.allUsers()];
    this.allUsers.update((list) => list.map((x) => (x.id === u.id ? { ...x, status } : x)));
    try {
      await this.userService.updateUserStatus(u.id, status);
      this.toast.success('User updated');
    } catch {
      this.allUsers.set(prev);
      this.toast.error('Update failed');
    }
  }
}
