import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthStore } from '../../../store/auth.store';
import { UserService } from '../../../core/services/user.service';
import { MobileHeaderComponent } from '../../../shared/layout/mobile-header/mobile-header.component';
import { PageHeaderComponent } from '../../../shared/layout/page-header/page-header.component';

@Component({
  selector: 'app-profile-settings',
  standalone: true,
  imports: [FormsModule, MobileHeaderComponent, PageHeaderComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <app-mobile-header title="Profile" [showBack]="true" />

    <div class="ww-page-narrow space-y-5 py-4 md:py-6 lg:py-8">
      <app-page-header title="Profile" subtitle="Name, currency, and avatar" class="hidden lg:contents" />

      <div class="ww-card-padded flex flex-col items-center gap-4 sm:flex-row sm:items-start">
        <div class="flex h-20 w-20 shrink-0 items-center justify-center rounded-2xl bg-primary-500/15 text-2xl font-bold text-primary-500">
          @if (authStore.currentUser()?.avatar_url) {
            <img [src]="authStore.currentUser()!.avatar_url!" alt="" class="h-full w-full rounded-2xl object-cover" />
          } @else {
            {{ initials() }}
          }
        </div>
        <div class="flex-1 text-center sm:text-left">
          <label class="ww-label" for="avatar">Profile photo</label>
          <input
            id="avatar"
            type="file"
            accept="image/*"
            class="ww-input cursor-pointer file:mr-3 file:rounded-lg file:border-0 file:bg-primary-500/10 file:px-3 file:py-1 file:text-sm file:font-medium file:text-primary-600"
            (change)="onAvatar($event)"
          />
        </div>
      </div>

      <div>
        <label class="ww-label" for="fullName">Full name</label>
        <input id="fullName" class="ww-input" [ngModel]="fullName()" (ngModelChange)="fullName.set($event)" />
      </div>

      <div>
        <label class="ww-label" for="currency">Default currency</label>
        <select id="currency" class="ww-input" [ngModel]="currency()" (ngModelChange)="currency.set($event)">
          @for (c of currencies; track c) {
            <option [value]="c">{{ c }}</option>
          }
        </select>
      </div>

      <button type="button" class="ww-btn-primary" (click)="save()">Save changes</button>
    </div>
  `
})
export class ProfileSettingsComponent {
  private userService = inject(UserService);
  authStore = inject(AuthStore);

  fullName = signal(this.authStore.currentUser()?.full_name ?? '');
  currency = signal(this.authStore.currentUser()?.currency ?? 'PKR');
  currencies = ['PKR', 'USD', 'EUR', 'GBP', 'SAR', 'AED'];

  initials() {
    const name = this.authStore.currentUser()?.full_name ?? '?';
    return name
      .split(' ')
      .map((p) => p[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
  }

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
