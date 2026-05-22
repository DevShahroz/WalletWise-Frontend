import { ChangeDetectionStrategy, Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { InviteToken } from '../../../core/models/invite.model';
import { InviteService } from '../../../core/services/invite.service';
import { ToastService } from '../../../core/services/toast.service';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-admin-invites',
  standalone: true,
  imports: [FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="space-y-6">
      <div class="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 class="ww-section-title">Invites</h1>
          <p class="ww-muted mt-1">Generate and manage signup links</p>
        </div>
        <button type="button" class="ww-btn-primary !w-full sm:!w-auto sm:min-w-[10rem]" (click)="showCreate.set(true)">
          Generate invite
        </button>
      </div>

      @if (showCreate()) {
        <div class="ww-card-padded space-y-4">
          <h2 class="font-semibold">New invite</h2>
          <div>
            <label class="ww-label">Expires</label>
            <select class="ww-input" [ngModel]="expiresIn()" (ngModelChange)="expiresIn.set($event)">
              <option value="24h">24 hours</option>
              <option value="7d">7 days</option>
              <option value="30d">30 days</option>
              <option value="never">Never</option>
            </select>
          </div>
          <div>
            <label class="ww-label">Max uses</label>
            <input class="ww-input tabular-nums" type="number" min="1" [ngModel]="maxUses()" (ngModelChange)="maxUses.set(+$event)" />
          </div>
          <div>
            <label class="ww-label">Label (optional)</label>
            <input class="ww-input" placeholder="Family invite" [ngModel]="label()" (ngModelChange)="label.set($event)" />
          </div>
          <div class="flex flex-col gap-2 sm:flex-row">
            <button type="button" class="ww-btn-primary flex-1" (click)="generate()">Generate</button>
            <button type="button" class="ww-btn-secondary flex-1" (click)="showCreate.set(false)">Cancel</button>
          </div>
        </div>
      }

      @if (lastUrl()) {
        <div class="rounded-2xl border border-primary-500/25 bg-primary-500/10 p-4 sm:p-5">
          <p class="text-sm font-semibold text-primary-700 dark:text-primary-400">Invite link ready</p>
          <input class="ww-input mt-3 text-sm" [value]="lastUrl()" readonly />
          <button type="button" class="ww-link mt-3" (click)="copy()">Copy link</button>
        </div>
      }

      <div class="space-y-3">
        @for (inv of invites(); track inv.id) {
          <div class="ww-card-padded flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div class="min-w-0">
              <p class="font-mono text-sm font-medium">{{ inv.token.slice(0, 8) }}…</p>
              <p class="mt-1 text-xs text-slate-500">
                {{ inv.used_count }}/{{ inv.max_uses }} uses · {{ inv.status }}
                @if (inv.label) { · {{ inv.label }} }
              </p>
            </div>
            <div class="flex gap-4 sm:shrink-0">
              <button type="button" class="ww-link" (click)="copyInvite(inv)">Copy</button>
              @if (inv.status === 'active') {
                <button type="button" class="text-sm font-medium text-danger-500" (click)="revoke(inv)">Revoke</button>
              }
            </div>
          </div>
        } @empty {
          <div class="ww-card-padded text-center">
            <p class="ww-muted">No invites yet.</p>
          </div>
        }
      </div>
    </div>
  `
})
export class AdminInvitesComponent implements OnInit {
  private inviteService = inject(InviteService);
  private dialog = inject(MatDialog);
  private toast = inject(ToastService);

  invites = signal<InviteToken[]>([]);
  showCreate = signal(false);
  expiresIn = signal('7d');
  maxUses = signal(1);
  label = signal('');
  lastUrl = signal('');

  ngOnInit() {
    void this.load();
  }

  async load() {
    const res = await this.inviteService.list();
    this.invites.set(res.invites);
  }

  async generate() {
    const created = await this.inviteService.create({
      maxUses: this.maxUses(),
      expiresIn: this.expiresIn(),
      label: this.label() || undefined
    });
    this.lastUrl.set(created.url ?? `${window.location.origin}/signup/invite?code=${created.token}`);
    this.showCreate.set(false);
    await this.load();
  }

  copy() {
    void navigator.clipboard.writeText(this.lastUrl());
    this.toast.success('Copied');
  }

  copyInvite(inv: InviteToken) {
    const url = `${window.location.origin}/signup/invite?code=${inv.token}`;
    void navigator.clipboard.writeText(url);
    this.toast.success('Copied');
  }

  async revoke(inv: InviteToken) {
    const ref = this.dialog.open(ConfirmDialogComponent, {
      data: { title: 'Revoke invite', message: 'This invite will no longer work.' }
    });
    if (await ref.afterClosed().toPromise()) {
      await this.inviteService.revoke(inv.id);
      await this.load();
    }
  }
}
