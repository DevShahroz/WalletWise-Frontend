import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthStore } from '../../store/auth.store';

/** Only active accounts may access main app routes */
export const statusGuard: CanActivateFn = () => {
  const authStore = inject(AuthStore);
  const router = inject(Router);
  if (authStore.status() === 'active') {
    return true;
  }
  if (authStore.isPending()) {
    return router.createUrlTree(['/pending']);
  }
  return router.createUrlTree(['/login']);
};
