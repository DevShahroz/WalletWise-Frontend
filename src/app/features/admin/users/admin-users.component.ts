import { ChangeDetectionStrategy, Component, inject, OnInit, signal } from '@angular/core';
import { User } from '../../../core/models/user.model';
import { UserService } from '../../../core/services/user.service';
import { ToastService } from '../../../core/services/toast.service';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';
import { MatDialog } from '@angular/material/dialog';

@Component({
  selector: 'app-admin-users',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6">
      <div>
        <h1 class="ww-section-title">Users</h1>
        <p class="ww-muted mt-1">Approve, disable, or re-enable accounts</p>
      </div>

      @if (pendingCount() > 0) {
        <div class="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/40 dark:text-amber-100">
          {{ pendingCount() }} user{{ pendingCount() === 1 ? '' : 's' }} pending approval
        </div>
      }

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
        @for (u of users(); track u.id) {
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
                <button type="button" class="ww-btn-primary !w-auto px-5 py-2 text-sm" (click)="setStatus(u, 'active')">Allow</button>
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

  users = signal<User[]>([]);
  filter = signal<string>('all');
  filters = ['all', 'pending', 'active', 'disabled'];
  pendingCount = () => this.users().filter((u) => u.status === 'pending').length;

  ngOnInit() {
    void this.load();
  }

  setFilter(f: string) {
    this.filter.set(f);
    void this.load();
  }

  async load() {
    const f = this.filter();
    const res = await this.userService.listUsers(f === 'all' ? undefined : f);
    this.users.set(res.users);
  }

  async setStatus(u: User, status: 'active' | 'disabled') {
    const ref = this.dialog.open(ConfirmDialogComponent, {
      data: { title: 'Update user', message: `Set ${u.full_name} to ${status}?`, confirmLabel: 'Update' }
    });
    const ok = await ref.afterClosed().toPromise();
    if (!ok) return;
    const prev = [...this.users()];
    this.users.update((list) => list.map((x) => (x.id === u.id ? { ...x, status } : x)));
    try {
      await this.userService.updateUserStatus(u.id, status);
      this.toast.success('User updated');
    } catch {
      this.users.set(prev);
      this.toast.error('Update failed');
    }
  }
}
