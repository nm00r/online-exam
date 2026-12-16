import { inject, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { Router } from '@angular/router';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, map, of, switchMap, tap } from 'rxjs';
import { User } from '../../../core/models/auth.model';
import { UserService } from '../../../core/services/user.service';
import { extractErrorMessage } from '../../../core/utils/http.utils';
import { AccountActions } from './account.actions';

function unwrapUser(raw: any): User {
  const data = raw?.payload ?? raw;
  return data?.user ?? data;
}

function persistUser(platformId: object, user: User | null | undefined): void {
  if (isPlatformBrowser(platformId) && user) {
    localStorage.setItem('user', JSON.stringify(user));
  }
}

export const loadProfileEffect = createEffect(
  (
    actions$ = inject(Actions),
    userService = inject(UserService),
    platformId = inject(PLATFORM_ID)
  ) =>
    actions$.pipe(
      ofType(AccountActions.loadProfile),
      switchMap(() =>
        userService.getProfile().pipe(
          map((res) => unwrapUser(res)),
          tap((user) => persistUser(platformId, user)),
          map((user) => AccountActions.loadProfileSuccess({ user })),
          catchError((err) =>
            of(AccountActions.loadProfileFailure({ error: extractErrorMessage(err) }))
          )
        )
      )
    ),
  { functional: true }
);

export const updateProfileEffect = createEffect(
  (
    actions$ = inject(Actions),
    userService = inject(UserService),
    platformId = inject(PLATFORM_ID)
  ) =>
    actions$.pipe(
      ofType(AccountActions.updateProfile),
      switchMap(({ payload }) =>
        userService.updateProfile(payload).pipe(
          map((res) => unwrapUser(res)),
          tap((user) => persistUser(platformId, user)),
          map((user) => AccountActions.updateProfileSuccess({ user })),
          catchError((err) =>
            of(AccountActions.updateProfileFailure({ error: extractErrorMessage(err) }))
          )
        )
      )
    ),
  { functional: true }
);

export const changePasswordEffect = createEffect(
  (actions$ = inject(Actions), userService = inject(UserService)) =>
    actions$.pipe(
      ofType(AccountActions.changePassword),
      switchMap(({ payload }) =>
        userService.changePassword(payload).pipe(
          map(() => AccountActions.changePasswordSuccess()),
          catchError((err) =>
            of(AccountActions.changePasswordFailure({ error: extractErrorMessage(err) }))
          )
        )
      )
    ),
  { functional: true }
);

export const requestEmailChangeEffect = createEffect(
  (actions$ = inject(Actions), userService = inject(UserService)) =>
    actions$.pipe(
      ofType(AccountActions.requestEmailChange),
      switchMap(({ newEmail }) =>
        userService.requestEmailChange({ newEmail }).pipe(
          map(() => AccountActions.requestEmailChangeSuccess({ newEmail })),
          catchError((err) =>
            of(AccountActions.requestEmailChangeFailure({ error: extractErrorMessage(err) }))
          )
        )
      )
    ),
  { functional: true }
);

export const confirmEmailChangeEffect = createEffect(
  (
    actions$ = inject(Actions),
    userService = inject(UserService),
    platformId = inject(PLATFORM_ID)
  ) =>
    actions$.pipe(
      ofType(AccountActions.confirmEmailChange),
      switchMap(({ code }) =>
        userService.confirmEmailChange({ code }).pipe(
          map((res) => unwrapUser(res)),
          tap((user) => persistUser(platformId, user)),
          map((user) => AccountActions.confirmEmailChangeSuccess({ user })),
          catchError((err) =>
            of(AccountActions.confirmEmailChangeFailure({ error: extractErrorMessage(err) }))
          )
        )
      )
    ),
  { functional: true }
);

export const deleteAccountEffect = createEffect(
  (
    actions$ = inject(Actions),
    userService = inject(UserService),
    router = inject(Router),
    platformId = inject(PLATFORM_ID)
  ) =>
    actions$.pipe(
      ofType(AccountActions.deleteAccount),
      switchMap(() =>
        userService.deleteAccount().pipe(
          tap(() => {
            if (isPlatformBrowser(platformId)) {
              localStorage.removeItem('token');
              localStorage.removeItem('user');
            }
            router.navigate(['/auth/login']);
          }),
          map(() => AccountActions.deleteAccountSuccess()),
          catchError((err) =>
            of(AccountActions.deleteAccountFailure({ error: extractErrorMessage(err) }))
          )
        )
      )
    ),
  { functional: true }
);
