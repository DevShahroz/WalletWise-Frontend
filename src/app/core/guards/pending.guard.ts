import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthStore } from '../../store/auth.store';

/** Pending page: logged-in users with pending status, or guests after open signup */
export const pendingGuard: CanActivateFn = () => {
  const authStore = inject(AuthStore);
  const router = inject(Router);
  if (!authStore.isLoggedIn()) {
    return true;
  }
  if (authStore.isPending()) {
    return true;
  }
  if (authStore.status() === 'active') {
    return router.createUrlTree(['/dashboard']);
  }
  return router.createUrlTree(['/login'], { queryParams: { error: 'disabled' } });
};
