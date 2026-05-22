import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthStore } from '../../store/auth.store';

export const guestGuard: CanActivateFn = () => {
  const authStore = inject(AuthStore);
  const router = inject(Router);
  if (authStore.isLoggedIn()) {
    if (authStore.isPending()) {
      return router.createUrlTree(['/pending']);
    }
    return router.createUrlTree(['/dashboard']);
  }
  return true;
};
