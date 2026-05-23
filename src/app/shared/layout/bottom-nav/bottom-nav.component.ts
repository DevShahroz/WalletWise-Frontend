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
      class="ww-fab fixed bottom-[4.5rem] left-1/2 z-50 -translate-x-1/2 md:hidden"
      (click)="fabClick.emit()"
      aria-label="Quick add transaction"
    >
      <mat-icon class="!text-[28px]">add</mat-icon>
    </button>

    <nav class="ww-bottom-nav">
      @for (item of nav; track item.path) {
        @if (item.fab) {
          <div class="w-14" aria-hidden="true"></div>
        } @else {
          <a
            [routerLink]="item.path"
            routerLinkActive="ww-nav-active"
            [routerLinkActiveOptions]="{ exact: item.exact }"
            class="flex min-w-[4.5rem] flex-col items-center gap-0.5 py-1.5 text-on-surface-variant"
          >
            <mat-icon class="!h-6 !w-6">{{ item.icon }}</mat-icon>
            <span class="text-[10px] font-medium">{{ item.label }}</span>
          </a>
        }
      }
    </nav>
  `
})
export class BottomNavComponent {
  fabClick = output<void>();

  nav = [
    { path: '/dashboard', label: 'Home', icon: 'home', exact: true, fab: false },
    { path: '/transactions', label: 'Transactions', icon: 'receipt_long', exact: false, fab: false },
    { path: '', label: '', icon: '', exact: false, fab: true },
    { path: '/savings', label: 'Savings', icon: 'account_balance_wallet', exact: false, fab: false },
    { path: '/settings', label: 'More', icon: 'more_horiz', exact: false, fab: false }
  ];
}
