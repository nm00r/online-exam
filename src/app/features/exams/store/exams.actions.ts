import { createActionGroup, emptyProps, props } from '@ngrx/store';
import { PaginationMetadata } from '../../../core/models/diploma.model';
import { Exam, ExamPayload, ExamQueryParams } from '../../../core/models/exam.model';
import {
  BulkQuestionsPayload,
  Question,
  QuestionPayload,
  QuestionQueryParams,
} from '../../../core/models/question.model';
import {
  Submission,
  SubmissionQueryParams,
  SubmissionResultPayload,
  SubmitExamPayload,
} from '../../../core/models/submission.model';

export const ExamsActions = createActionGroup({
  source: 'Exams',
  events: {
    'Load Exams': props<{ query?: ExamQueryParams; append?: boolean }>(),
    'Load Exams Success': props<{
      data: Exam[];
      metadata: PaginationMetadata;
      append?: boolean;
    }>(),
    'Load Exams Failure': props<{ error: string }>(),

    'Load Exam': props<{ id: string }>(),
    'Load Exam Success': props<{ exam: Exam }>(),
    'Load Exam Failure': props<{ error: string }>(),

    'Create Exam': props<{ payload: ExamPayload }>(),
    'Create Exam Success': props<{ exam: Exam }>(),
    'Create Exam Failure': props<{ error: string }>(),

    'Update Exam': props<{ id: string; payload: ExamPayload }>(),
    'Update Exam Success': props<{ exam: Exam }>(),
    'Update Exam Failure': props<{ error: string }>(),

    'Delete Exam': props<{ id: string }>(),
    'Delete Exam Success': props<{ id: string }>(),
    'Delete Exam Failure': props<{ error: string }>(),

    'Load Questions': props<{ examId: string; query?: QuestionQueryParams }>(),
    'Load Questions Success': props<{ questions: Question[] }>(),
    'Load Questions Failure': props<{ error: string }>(),

    'Create Question': props<{ examId: string; payload: QuestionPayload }>(),
    'Create Question Success': props<{ question: Question }>(),
    'Create Question Failure': props<{ error: string }>(),

    'Create Bulk Questions': props<{ examId: string; payload: BulkQuestionsPayload }>(),
    'Create Bulk Questions Success': props<{ questions: Question[] }>(),
    'Create Bulk Questions Failure': props<{ error: string }>(),

    'Update Question': props<{ id: string; payload: QuestionPayload }>(),
    'Update Question Success': props<{ question: Question }>(),
    'Update Question Failure': props<{ error: string }>(),

    'Delete Question': props<{ id: string }>(),
    'Delete Question Success': props<{ id: string }>(),
    'Delete Question Failure': props<{ error: string }>(),

    'Submit Exam': props<{ payload: SubmitExamPayload }>(),
    'Submit Exam Success': props<{ result: SubmissionResultPayload }>(),
    'Submit Exam Failure': props<{ error: string }>(),

    'Load Submissions': props<{ query?: SubmissionQueryParams; append?: boolean }>(),
    'Load Submissions Success': props<{
      data: Submission[];
      metadata: PaginationMetadata;
      append?: boolean;
    }>(),
    'Load Submissions Failure': props<{ error: string }>(),

    'Load Submission By Id': props<{ id: string }>(),
    'Load Submission By Id Success': props<{ result: SubmissionResultPayload }>(),
    'Load Submission By Id Failure': props<{ error: string }>(),

    'Clear Submission Result': emptyProps(),
    'Clear Error': emptyProps(),
  },
});
