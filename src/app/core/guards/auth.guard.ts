import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthStore } from '../../store/auth.store';

export const authGuard: CanActivateFn = () => {
  const authStore = inject(AuthStore);
  const router = inject(Router);

  if (!authStore.isLoggedIn()) {
    return router.createUrlTree(['/login']);
  }

  const status = authStore.status();
  if (status === 'pending') {
    return router.createUrlTree(['/pending']);
  }
  if (status === 'disabled') {
    return router.createUrlTree(['/login'], { queryParams: { error: 'disabled' } });
  }

  return true;
};
