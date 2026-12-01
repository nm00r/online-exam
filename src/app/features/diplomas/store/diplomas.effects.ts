import { inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, map, of, switchMap } from 'rxjs';
import { DiplomaService } from '../../../core/services/diploma.service';
import { extractErrorMessage } from '../../../core/utils/http.utils';
import { DiplomasActions } from './diplomas.actions';

export const loadDiplomasEffect = createEffect(
  (actions$ = inject(Actions), diplomaService = inject(DiplomaService)) =>
    actions$.pipe(
      ofType(DiplomasActions.loadDiplomas),
      switchMap(({ query, append }) =>
        diplomaService.getAll(query).pipe(
          map((res: any) => {
            const payload = res?.payload ?? res;
            return DiplomasActions.loadDiplomasSuccess({
              data: payload.data,
              metadata: payload.metadata,
              append,
            });
          }),
          catchError((err) =>
            of(DiplomasActions.loadDiplomasFailure({ error: extractErrorMessage(err) }))
          )
        )
      )
    ),
  { functional: true }
);

export const loadDiplomaEffect = createEffect(
  (actions$ = inject(Actions), diplomaService = inject(DiplomaService)) =>
    actions$.pipe(
      ofType(DiplomasActions.loadDiploma),
      switchMap(({ id }) =>
        diplomaService.getById(id).pipe(
          map((res: any) => {
            const data = res?.payload ?? res;
            return DiplomasActions.loadDiplomaSuccess({ diploma: data.diploma ?? data });
          }),
          catchError((err) =>
            of(DiplomasActions.loadDiplomaFailure({ error: extractErrorMessage(err) }))
          )
        )
      )
    ),
  { functional: true }
);

export const createDiplomaEffect = createEffect(
  (actions$ = inject(Actions), diplomaService = inject(DiplomaService)) =>
    actions$.pipe(
      ofType(DiplomasActions.createDiploma),
      switchMap(({ payload }) =>
        diplomaService.create(payload).pipe(
          map((res: any) => {
            const data = res?.payload ?? res;
            return DiplomasActions.createDiplomaSuccess({ diploma: data.diploma ?? data });
          }),
          catchError((err) =>
            of(DiplomasActions.createDiplomaFailure({ error: extractErrorMessage(err) }))
          )
        )
      )
    ),
  { functional: true }
);

export const updateDiplomaEffect = createEffect(
  (actions$ = inject(Actions), diplomaService = inject(DiplomaService)) =>
    actions$.pipe(
      ofType(DiplomasActions.updateDiploma),
      switchMap(({ id, payload }) =>
        diplomaService.update(id, payload).pipe(
          map((res: any) => {
            const data = res?.payload ?? res;
            return DiplomasActions.updateDiplomaSuccess({ diploma: data.diploma ?? data });
          }),
          catchError((err) =>
            of(DiplomasActions.updateDiplomaFailure({ error: extractErrorMessage(err) }))
          )
        )
      )
    ),
  { functional: true }
);

export const deleteDiplomaEffect = createEffect(
  (actions$ = inject(Actions), diplomaService = inject(DiplomaService)) =>
    actions$.pipe(
      ofType(DiplomasActions.deleteDiploma),
      switchMap(({ id }) =>
        diplomaService.delete(id).pipe(
          map(() => DiplomasActions.deleteDiplomaSuccess({ id })),
          catchError((err) =>
            of(DiplomasActions.deleteDiplomaFailure({ error: extractErrorMessage(err) }))
          )
        )
      )
    ),
  { functional: true }
);
