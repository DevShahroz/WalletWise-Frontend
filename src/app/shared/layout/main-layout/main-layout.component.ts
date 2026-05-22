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
    <div class="ww-page-canvas min-h-screen min-h-dvh">
      <app-sidebar />
      <div class="flex min-h-screen min-h-dvh flex-col md:pl-[4.5rem] lg:pl-[280px]">
        <main class="flex-1 pb-24 md:pb-8 lg:pb-10">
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
    this.bottomSheet.open(QuickAddComponent, {
      panelClass: 'ww-quick-add-sheet',
      disableClose: false
    });
  }
}
