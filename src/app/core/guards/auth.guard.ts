import { inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { CanActivateFn, Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { authFeature } from '../../features/auth/store/auth.reducer';

export const authGuard: CanActivateFn = () => {
  const store = inject(Store);
  const router = inject(Router);
  const platformId = inject(PLATFORM_ID);

  if (!isPlatformBrowser(platformId)) {
    return true;
  }

  const storedToken = localStorage.getItem('token');
  const validStoredToken =
    storedToken && storedToken !== 'undefined' && storedToken !== 'null' ? storedToken : null;

  const token = store.selectSignal(authFeature.selectToken)() || validStoredToken;
  if (token) {
    return true;
  }

  localStorage.removeItem('token');
  localStorage.removeItem('user');
  return router.createUrlTree(['/auth/login']);
};
