import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthStore } from '../../store/auth.store';

/** Active (or legacy pending) accounts may access main app routes */
export const statusGuard: CanActivateFn = () => {
  const authStore = inject(AuthStore);
  const router = inject(Router);
  const status = authStore.status();
  if (status === 'active' || status === 'pending') {
    return true;
  }
  if (status === 'disabled') {
    return router.createUrlTree(['/login'], { queryParams: { error: 'disabled' } });
  }
  return router.createUrlTree(['/login']);
};
