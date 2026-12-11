import { inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { CanActivateFn, Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { authFeature } from '../../features/auth/store/auth.reducer';
import { User } from '../models/auth.model';

const ADMIN_ROLES = new Set(['ADMIN', 'SUPER_ADMIN']);

export const adminGuard: CanActivateFn = () => {
  const store = inject(Store);
  const router = inject(Router);
  const platformId = inject(PLATFORM_ID);

  if (!isPlatformBrowser(platformId)) {
    return true;
  }

  let user: User | null = store.selectSignal(authFeature.selectUser)();
  if (!user) {
    const raw = localStorage.getItem('user');
    if (raw) {
      try {
        user = JSON.parse(raw) as User;
      } catch {
        user = null;
      }
    }
  }

  if (user && ADMIN_ROLES.has(user.role?.toUpperCase())) {
    return true;
  }

  return router.createUrlTree(['/diplomas']);
};
