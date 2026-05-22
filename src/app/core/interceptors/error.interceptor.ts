import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { AuthService } from '../services/auth.service';

export const errorInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);
  const authService = inject(AuthService);

  return next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      if (error.status === 401) {
        authService.logout();
      }

      if (error.status === 403 && error.error?.code === 'ACCOUNT_PENDING') {
        router.navigate(['/pending']);
      }

      if (error.status === 403 && error.error?.code === 'ACCOUNT_DISABLED') {
        authService.logout();
        router.navigate(['/login'], { queryParams: { error: 'disabled' } });
      }

      return throwError(() => error);
    })
  );
};
