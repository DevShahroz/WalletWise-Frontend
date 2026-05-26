import { ChangeDetectionStrategy, Component, output } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-bottom-nav',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button
      type="button"
      class="ww-fab fixed bottom-[4.5rem] left-1/2 z-50 -translate-x-1/2 lg:hidden"
      (click)="fabClick.emit()"
      aria-label="Quick add transaction"
    >
      <mat-icon class="text-[26px]!">add</mat-icon>
    </button>

    <nav class="ww-bottom-nav" aria-label="Main navigation">
      @for (item of tabs; track item.path) {
        <a
          [routerLink]="item.path"
          routerLinkActive="ww-nav-active"
          [routerLinkActiveOptions]="{ exact: item.exact }"
          class="ww-bottom-nav-item"
        >
          <mat-icon class="!h-6 !w-6">{{ item.icon }}</mat-icon>
          <span class="ww-bottom-nav-label">{{ item.label }}</span>
        </a>
      }
    </nav>
  `
})
export class BottomNavComponent {
  fabClick = output<void>();

  tabs = [
    { path: '/dashboard', label: 'Home', icon: 'home', exact: true },
    { path: '/transactions', label: 'Transactions', icon: 'receipt_long', exact: false },
    { path: '/reports', label: 'Reports', icon: 'bar_chart', exact: false },
    { path: '/savings', label: 'Savings', icon: 'account_balance_wallet', exact: false },
    { path: '/settings', label: 'Settings', icon: 'settings', exact: false }
  ];
}
