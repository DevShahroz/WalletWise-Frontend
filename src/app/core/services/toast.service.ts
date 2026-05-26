import { inject, Injectable } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';

@Injectable({ providedIn: 'root' })
export class ToastService {
  private snackBar = inject(MatSnackBar);

  success(message: string): void {
    this.snackBar.open(message, 'Close', { duration: 3000, panelClass: ['ww-toast-success'] });
  }

  error(message: string): void {
    this.snackBar.open(message, 'Close', { duration: 4000, panelClass: ['ww-toast-error'] });
  }

  warn(message: string): void {
    this.snackBar.open(message, 'Close', { duration: 4500, panelClass: ['ww-toast-warn'] });
  }
}
