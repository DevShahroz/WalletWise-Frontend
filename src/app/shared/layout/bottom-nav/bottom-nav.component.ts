import { ChangeDetectionStrategy, Component, output } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';
import { MatIconModule } from '@angular/material/icon';

@Component({
  selector: 'app-bottom-nav',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, MatIconModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <nav class="fixed bottom-0 left-0 right-0 z-40 border-t border-slate-200 bg-white pb-safe lg:hidden dark:border-slate-800 dark:bg-slate-900">
      <div class="relative mx-auto flex max-w-lg items-center justify-around px-2 py-2">
        <a routerLink="/dashboard" routerLinkActive="text-[#1D9E75]" class="flex flex-col items-center p-2 text-slate-500">
          <mat-icon>home</mat-icon>
          <span class="text-xs">Home</span>
        </a>
        <a routerLink="/transactions" routerLinkActive="text-[#1D9E75]" class="flex flex-col items-center p-2 text-slate-500">
          <mat-icon>receipt_long</mat-icon>
          <span class="text-xs">Txns</span>
        </a>
        <button
          type="button"
          class="absolute left-1/2 top-0 flex h-14 w-14 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-[#1D9E75] text-white shadow-lg"
          (click)="fabClick.emit()"
        >
          <mat-icon>add</mat-icon>
        </button>
        <a routerLink="/savings" routerLinkActive="text-[#1D9E75]" class="flex flex-col items-center p-2 text-slate-500">
          <mat-icon>savings</mat-icon>
          <span class="text-xs">Goals</span>
        </a>
        <a routerLink="/settings" routerLinkActive="text-[#1D9E75]" class="flex flex-col items-center p-2 text-slate-500">
          <mat-icon>more_horiz</mat-icon>
          <span class="text-xs">More</span>
        </a>
      </div>
    </nav>
  `
})
export class BottomNavComponent {
  fabClick = output<void>();
}
