import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { catchError, map, of, switchMap, tap } from 'rxjs';
import { ExamService } from '../../../core/services/exam.service';
import { QuestionService } from '../../../core/services/question.service';
import { SubmissionService } from '../../../core/services/submission.service';
import { extractErrorMessage } from '../../../core/utils/http.utils';
import { ExamsActions } from './exams.actions';

export const loadExamsEffect = createEffect(
  (actions$ = inject(Actions), examService = inject(ExamService)) =>
    actions$.pipe(
      ofType(ExamsActions.loadExams),
      switchMap(({ query, append }) =>
        examService.getAll(query).pipe(
          map((res: any) => {
            const payload = res?.payload ?? res;
            return ExamsActions.loadExamsSuccess({
              data: payload.data,
              metadata: payload.metadata,
              append,
            });
          }),
          catchError((err) =>
            of(ExamsActions.loadExamsFailure({ error: extractErrorMessage(err) }))
          )
        )
      )
    ),
  { functional: true }
);

export const loadExamEffect = createEffect(
  (actions$ = inject(Actions), examService = inject(ExamService)) =>
    actions$.pipe(
      ofType(ExamsActions.loadExam),
      switchMap(({ id }) =>
        examService.getById(id).pipe(
          map((res: any) => {
            const data = res?.payload ?? res;
            return ExamsActions.loadExamSuccess({ exam: data.exam ?? data });
          }),
          catchError((err) =>
            of(ExamsActions.loadExamFailure({ error: extractErrorMessage(err) }))
          )
        )
      )
    ),
  { functional: true }
);

export const createExamEffect = createEffect(
  (actions$ = inject(Actions), examService = inject(ExamService)) =>
    actions$.pipe(
      ofType(ExamsActions.createExam),
      switchMap(({ payload }) =>
        examService.create(payload).pipe(
          map((res: any) => {
            const data = res?.payload ?? res;
            return ExamsActions.createExamSuccess({ exam: data.exam ?? data });
          }),
          catchError((err) =>
            of(ExamsActions.createExamFailure({ error: extractErrorMessage(err) }))
          )
        )
      )
    ),
  { functional: true }
);

export const updateExamEffect = createEffect(
  (actions$ = inject(Actions), examService = inject(ExamService)) =>
    actions$.pipe(
      ofType(ExamsActions.updateExam),
      switchMap(({ id, payload }) =>
        examService.update(id, payload).pipe(
          map((res: any) => {
            const data = res?.payload ?? res;
            return ExamsActions.updateExamSuccess({ exam: data.exam ?? data });
          }),
          catchError((err) =>
            of(ExamsActions.updateExamFailure({ error: extractErrorMessage(err) }))
          )
        )
      )
    ),
  { functional: true }
);

export const deleteExamEffect = createEffect(
  (actions$ = inject(Actions), examService = inject(ExamService)) =>
    actions$.pipe(
      ofType(ExamsActions.deleteExam),
      switchMap(({ id }) =>
        examService.delete(id).pipe(
          map(() => ExamsActions.deleteExamSuccess({ id })),
          catchError((err) =>
            of(ExamsActions.deleteExamFailure({ error: extractErrorMessage(err) }))
          )
        )
      )
    ),
  { functional: true }
);

export const loadQuestionsEffect = createEffect(
  (actions$ = inject(Actions), questionService = inject(QuestionService)) =>
    actions$.pipe(
      ofType(ExamsActions.loadQuestions),
      switchMap(({ examId, query }) =>
        questionService.getByExam(examId, query).pipe(
          map((res: any) => {
            const payload = res?.payload ?? res;
            return ExamsActions.loadQuestionsSuccess({ questions: payload.questions });
          }),
          catchError((err) =>
            of(ExamsActions.loadQuestionsFailure({ error: extractErrorMessage(err) }))
          )
        )
      )
    ),
  { functional: true }
);

export const createQuestionEffect = createEffect(
  (actions$ = inject(Actions), questionService = inject(QuestionService)) =>
    actions$.pipe(
      ofType(ExamsActions.createQuestion),
      switchMap(({ examId, payload }) =>
        questionService.createForExam(examId, payload).pipe(
          map((res: any) => {
            const data = res?.payload ?? res;
            return ExamsActions.createQuestionSuccess({ question: data.question ?? data });
          }),
          catchError((err) =>
            of(ExamsActions.createQuestionFailure({ error: extractErrorMessage(err) }))
          )
        )
      )
    ),
  { functional: true }
);

export const createBulkQuestionsEffect = createEffect(
  (actions$ = inject(Actions), questionService = inject(QuestionService)) =>
    actions$.pipe(
      ofType(ExamsActions.createBulkQuestions),
      switchMap(({ examId, payload }) =>
        questionService.createBulk(examId, payload).pipe(
          map((res: any) => {
            const data = res?.payload ?? res;
            return ExamsActions.createBulkQuestionsSuccess({ questions: data.questions });
          }),
          catchError((err) =>
            of(ExamsActions.createBulkQuestionsFailure({ error: extractErrorMessage(err) }))
          )
        )
      )
    ),
  { functional: true }
);

export const updateQuestionEffect = createEffect(
  (actions$ = inject(Actions), questionService = inject(QuestionService)) =>
    actions$.pipe(
      ofType(ExamsActions.updateQuestion),
      switchMap(({ id, payload }) =>
        questionService.update(id, payload).pipe(
          map((res: any) => {
            const data = res?.payload ?? res;
            return ExamsActions.updateQuestionSuccess({ question: data.question ?? data });
          }),
          catchError((err) =>
            of(ExamsActions.updateQuestionFailure({ error: extractErrorMessage(err) }))
          )
        )
      )
    ),
  { functional: true }
);

export const deleteQuestionEffect = createEffect(
  (actions$ = inject(Actions), questionService = inject(QuestionService)) =>
    actions$.pipe(
      ofType(ExamsActions.deleteQuestion),
      switchMap(({ id }) =>
        questionService.delete(id).pipe(
          map(() => ExamsActions.deleteQuestionSuccess({ id })),
          catchError((err) =>
            of(ExamsActions.deleteQuestionFailure({ error: extractErrorMessage(err) }))
          )
        )
      )
    ),
  { functional: true }
);

export const submitExamEffect = createEffect(
  (actions$ = inject(Actions), submissionService = inject(SubmissionService)) =>
    actions$.pipe(
      ofType(ExamsActions.submitExam),
      switchMap(({ payload }) =>
        submissionService.submit(payload).pipe(
          map((res: any) =>
            ExamsActions.submitExamSuccess({ result: res?.payload ?? res })
          ),
          catchError((err) =>
            of(ExamsActions.submitExamFailure({ error: extractErrorMessage(err) }))
          )
        )
      )
    ),
  { functional: true }
);

export const submitExamSuccessEffect = createEffect(
  (actions$ = inject(Actions), router = inject(Router)) =>
    actions$.pipe(
      ofType(ExamsActions.submitExamSuccess),
      tap(({ result }) => {
        if (result?.submission?.id) {
          router.navigate(['/submissions', result.submission.id]);
        }
      })
    ),
  { functional: true, dispatch: false }
);

export const loadSubmissionsEffect = createEffect(
  (actions$ = inject(Actions), submissionService = inject(SubmissionService)) =>
    actions$.pipe(
      ofType(ExamsActions.loadSubmissions),
      switchMap(({ query, append }) =>
        submissionService.getAll(query).pipe(
          map((res: any) => {
            const payload = res?.payload ?? res;
            return ExamsActions.loadSubmissionsSuccess({
              data: payload.data,
              metadata: payload.metadata,
              append,
            });
          }),
          catchError((err) =>
            of(ExamsActions.loadSubmissionsFailure({ error: extractErrorMessage(err) }))
          )
        )
      )
    ),
  { functional: true }
);

export const loadSubmissionByIdEffect = createEffect(
  (actions$ = inject(Actions), submissionService = inject(SubmissionService)) =>
    actions$.pipe(
      ofType(ExamsActions.loadSubmissionById),
      switchMap(({ id }) =>
        submissionService.getById(id).pipe(
          map((res: any) =>
            ExamsActions.loadSubmissionByIdSuccess({ result: res?.payload ?? res })
          ),
          catchError((err) =>
            of(ExamsActions.loadSubmissionByIdFailure({ error: extractErrorMessage(err) }))
          )
        )
      )
    ),
  { functional: true }
);
