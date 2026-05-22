import { ChangeDetectionStrategy, Component, inject, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { MatDialog, MatDialogModule } from '@angular/material/dialog';
import { InviteToken } from '../../../core/models/invite.model';
import { InviteService } from '../../../core/services/invite.service';
import { ToastService } from '../../../core/services/toast.service';
import { ConfirmDialogComponent } from '../../../shared/components/confirm-dialog/confirm-dialog.component';

@Component({
  selector: 'app-admin-invites',
  standalone: true,
  imports: [FormsModule, MatButtonModule, MatDialogModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex items-center justify-between">
      <h1 class="text-2xl font-bold">Invites</h1>
      <button mat-flat-button class="!bg-[#1D9E75]" (click)="showCreate.set(true)">Generate invite</button>
    </div>
    @if (showCreate()) {
      <div class="mt-4 rounded-2xl border bg-white p-4 space-y-3 dark:bg-slate-900">
        <select class="w-full rounded-xl border border-slate-200 px-4 py-2 dark:border-slate-700 dark:bg-slate-950" [ngModel]="expiresIn()" (ngModelChange)="expiresIn.set($event)">
          <option value="24h">24 hours</option>
          <option value="7d">7 days</option>
          <option value="30d">30 days</option>
          <option value="never">Never</option>
        </select>
        <input class="w-full rounded-xl border border-slate-200 px-4 py-2 dark:border-slate-700 dark:bg-slate-950" type="number" placeholder="Max uses" [ngModel]="maxUses()" (ngModelChange)="maxUses.set(+$event)" />
        <input class="w-full rounded-xl border border-slate-200 px-4 py-2 dark:border-slate-700 dark:bg-slate-950" placeholder="Label" [ngModel]="label()" (ngModelChange)="label.set($event)" />
        <button mat-flat-button class="!bg-[#1D9E75]" (click)="generate()">Generate</button>
      </div>
    }
    @if (lastUrl()) {
      <div class="mt-4 rounded-xl bg-[#1D9E75]/10 p-4">
        <p class="text-sm font-medium">Invite link</p>
        <input class="mt-2 w-full rounded-lg border px-3 py-2 text-sm" [value]="lastUrl()" readonly />
        <button type="button" class="mt-2 text-sm text-[#1D9E75]" (click)="copy()">Copy link</button>
      </div>
    }
    <div class="mt-6 space-y-3">
      @for (inv of invites(); track inv.id) {
        <div class="flex items-center justify-between rounded-2xl border bg-white p-4 dark:bg-slate-900">
          <div>
            <p class="font-mono text-sm">{{ inv.token.slice(0, 8) }}…</p>
            <p class="text-xs text-slate-500">{{ inv.used_count }}/{{ inv.max_uses }} · {{ inv.status }}</p>
          </div>
          <div class="flex gap-2">
            <button type="button" class="text-sm text-[#1D9E75]" (click)="copyInvite(inv)">Copy</button>
            @if (inv.status === 'active') {
              <button type="button" class="text-sm text-[#E24B4A]" (click)="revoke(inv)">Revoke</button>
            }
          </div>
        </div>
      }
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
