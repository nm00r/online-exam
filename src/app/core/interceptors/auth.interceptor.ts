import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Store } from '@ngrx/store';
import { catchError, throwError } from 'rxjs';
import { AuthActions } from '../../features/auth/store/auth.actions';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const platformId = inject(PLATFORM_ID);
  const store = inject(Store);

  if (!isPlatformBrowser(platformId)) {
    return next(req);
  }

  const storedToken = localStorage.getItem('token');
  const token =
    storedToken && storedToken !== 'undefined' && storedToken !== 'null' ? storedToken : null;

  const authReq = token
    ? req.clone({
        setHeaders: {
          Authorization: `Bearer ${token}`,
        },
      })
    : req;

  return next(authReq).pipe(
    catchError((err: HttpErrorResponse) => {
      if (err.status === 401 && !req.url.includes('/auth/login')) {
        store.dispatch(AuthActions.logout());
      }
      return throwError(() => err);
    })
  );
};
