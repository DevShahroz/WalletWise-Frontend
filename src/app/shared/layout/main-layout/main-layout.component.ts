import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { MatBottomSheet } from '@angular/material/bottom-sheet';
import { SidebarComponent } from '../sidebar/sidebar.component';
import { BottomNavComponent } from '../bottom-nav/bottom-nav.component';
import { QuickAddComponent } from '../../../features/transactions/quick-add/quick-add.component';

@Component({
  selector: 'app-main-layout',
  standalone: true,
  imports: [RouterOutlet, SidebarComponent, BottomNavComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="flex min-h-screen bg-slate-50 dark:bg-slate-950">
      <app-sidebar />
      <div class="flex flex-1 flex-col pb-24 lg:pb-0">
        <main class="flex-1 p-4 lg:p-8">
          <router-outlet />
        </main>
      </div>
      <app-bottom-nav (fabClick)="openQuickAdd()" />
    </div>
  `
})
export class MainLayoutComponent {
  private bottomSheet = inject(MatBottomSheet);

  openQuickAdd() {
    this.bottomSheet.open(QuickAddComponent, { panelClass: 'ww-quick-add-sheet' });
  }
}
