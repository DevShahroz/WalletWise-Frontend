import { ChangeDetectionStrategy, Component, inject, OnInit, signal } from '@angular/core';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog } from '@angular/material/dialog';
import { User } from '../../../core/models/user.model';
import { UserService } from '../../../core/services/user.service';
import { ToastService } from '../../../core/services/toast.service';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-admin-users',
  standalone: true,
  imports: [MatButtonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <h1 class="text-2xl font-bold">Users</h1>
    @if (pendingCount() > 0) {
      <div class="mt-4 rounded-xl bg-amber-50 p-4 text-amber-900">{{ pendingCount() }} users pending approval</div>
    }
    <div class="mt-4 flex gap-2">
      @for (f of filters; track f) {
        <button type="button" class="rounded-full px-3 py-1 text-sm capitalize" [class.bg-[#1D9E75]]="filter()===f" [class.text-white]="filter()===f" (click)="setFilter(f)">{{ f }}</button>
      }
    </div>
    <div class="mt-6 space-y-3">
      @for (u of users(); track u.id) {
        <div class="flex flex-wrap items-center justify-between gap-2 rounded-2xl border bg-white p-4 dark:bg-slate-900">
          <div>
            <p class="font-medium">{{ u.full_name }}</p>
            <p class="text-sm text-slate-500">{{ u.email }}</p>
            <span class="mt-1 inline-block rounded-full px-2 py-0.5 text-xs" [class.bg-amber-100]="u.status==='pending'" [class.bg-green-100]="u.status==='active'">{{ u.status }}</span>
          </div>
          <div class="flex gap-2">
            @if (u.status === 'pending') {
              <button mat-flat-button class="!bg-[#1D9E75]" (click)="setStatus(u, 'active')">Allow</button>
              <button mat-stroked-button (click)="setStatus(u, 'disabled')">Disable</button>
            } @else if (u.status === 'active') {
              <button mat-stroked-button (click)="setStatus(u, 'disabled')">Disable</button>
            } @else {
              <button mat-flat-button class="!bg-[#1D9E75]" (click)="setStatus(u, 'active')">Re-enable</button>
            }
          </div>
        </div>
      }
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
