import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatButtonModule } from '@angular/material/button';
import { AuthStore } from '../../../store/auth.store';
import { UserService } from '../../../core/services/user.service';

@Component({
  selector: 'app-profile-settings',
  standalone: true,
  imports: [FormsModule, MatButtonModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="mx-auto max-w-lg space-y-4">
      <h1 class="text-2xl font-bold">Profile</h1>
      <input class="w-full rounded-xl border border-slate-200 px-4 py-2 dark:border-slate-700 dark:bg-slate-900" [ngModel]="fullName()" (ngModelChange)="fullName.set($event)" placeholder="Full name" />
      <select class="w-full rounded-xl border border-slate-200 px-4 py-2 dark:border-slate-700 dark:bg-slate-900" [ngModel]="currency()" (ngModelChange)="currency.set($event)">
        @for (c of currencies; track c) {
          <option [value]="c">{{ c }}</option>
        }
      </select>
      <input type="file" accept="image/*" (change)="onAvatar($event)" />
      <button mat-flat-button class="!bg-[#1D9E75]" (click)="save()">Save</button>
    </div>
  `
})
export class ProfileSettingsComponent {
  private userService = inject(UserService);
  private authStore = inject(AuthStore);

  fullName = signal(this.authStore.currentUser()?.full_name ?? '');
  currency = signal(this.authStore.currentUser()?.currency ?? 'PKR');
  currencies = ['PKR', 'USD', 'EUR', 'GBP', 'SAR', 'AED'];

  onAvatar(ev: Event) {
    const f = (ev.target as HTMLInputElement).files?.[0];
    if (f) void this.userService.uploadAvatar(f).then((u) => this.authStore.setUser(u));
  }

  async save() {
    const u = await this.userService.updateProfile({
      fullName: this.fullName(),
      currency: this.currency()
    });
    this.authStore.setUser(u);
  }
}
