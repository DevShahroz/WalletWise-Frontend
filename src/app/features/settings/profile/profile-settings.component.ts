import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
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
      <app-page-header title="Profile" subtitle="Name and avatar" class="hidden lg:contents" />

      <div class="ww-card-padded flex flex-col items-center gap-4 sm:flex-row sm:items-start">
        <div class="ww-user-avatar ww-user-avatar-2xl">
          @if (authStore.currentUser()?.avatar_url) {
            <img [src]="authStore.currentUser()!.avatar_url!" alt="" class="h-full w-full object-cover" />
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
            class="sr-only"
            (change)="onAvatar($event)"
          />
          <label
            for="avatar"
            class="ww-input flex h-11 cursor-pointer items-center justify-center text-center text-sm text-on-surface-variant"
          >
            {{ avatarFileName() || 'Choose profile photo' }}
          </label>
        </div>
      </div>

      <div>
        <label class="ww-label" for="fullName">Full name</label>
        <input id="fullName" class="ww-input" [ngModel]="fullName()" (ngModelChange)="fullName.set($event)" />
      </div>

      <button type="button" class="ww-btn-primary" (click)="save()">Save changes</button>
    </div>
  `
})
export class ProfileSettingsComponent {
  private userService = inject(UserService);
  private router = inject(Router);
  authStore = inject(AuthStore);

  fullName = signal(this.authStore.currentUser()?.full_name ?? '');
  avatarFileName = signal('');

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
    if (!f) return;
    this.avatarFileName.set(f.name);
    void this.userService.uploadAvatar(f).then((u) => this.authStore.setUser(u));
  }

  async save() {
    const u = await this.userService.updateProfile({
      fullName: this.fullName(),
      currency: 'PKR'
    });
    this.authStore.setUser(u);
    await this.router.navigate(['/settings']);
  }
}
