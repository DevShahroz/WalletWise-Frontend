import { inject, Injectable } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { SwUpdate, VersionReadyEvent } from '@angular/service-worker';
import { filter } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class PwaService {
  private swUpdate = inject(SwUpdate, { optional: true });
  private snackBar = inject(MatSnackBar);

  init() {
    if (!this.swUpdate?.isEnabled) return;

    this.swUpdate.versionUpdates
      .pipe(filter((evt): evt is VersionReadyEvent => evt.type === 'VERSION_READY'))
      .subscribe(() => {
        const ref = this.snackBar.open('A new version of WalletWise is available.', 'Refresh', {
          duration: 0,
          panelClass: ['ww-toast-warn']
        });
        ref.onAction().subscribe(() => {
          document.location.reload();
        });
      });
  }
}
