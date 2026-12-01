import { createFeature, createReducer, on } from '@ngrx/store';
import { PaginationMetadata } from '../../../core/models/diploma.model';
import { Exam } from '../../../core/models/exam.model';
import { Question } from '../../../core/models/question.model';
import { Submission, SubmissionResultPayload } from '../../../core/models/submission.model';
import { ExamsActions } from './exams.actions';

export interface ExamsState {
  exams: Exam[];
  selectedExam: Exam | null;
  examsMetadata: PaginationMetadata;
  questions: Question[];
  submissions: Submission[];
  submissionsMetadata: PaginationMetadata;
  submissionResult: SubmissionResultPayload | null;
  loading: boolean;
  submitting: boolean;
  saving: boolean;
  error: string | null;
}

const initialState: ExamsState = {
  exams: [],
  selectedExam: null,
  examsMetadata: { page: 1, limit: 12, total: 0, totalPages: 1 },
  questions: [],
  submissions: [],
  submissionsMetadata: { page: 1, limit: 12, total: 0, totalPages: 1 },
  submissionResult: null,
  loading: false,
  submitting: false,
  saving: false,
  error: null,
};

export const examsFeature = createFeature({
  name: 'exams',
  reducer: createReducer(
    initialState,

    on(ExamsActions.clearError, (state) => ({
      ...state,
      error: null,
    })),
    on(ExamsActions.clearSubmissionResult, (state) => ({
      ...state,
      submissionResult: null,
    })),

    on(ExamsActions.loadExams, (state) => ({
      ...state,
      loading: true,
      error: null,
    })),
    on(ExamsActions.loadExamsSuccess, (state, { data, metadata, append }) => ({
      ...state,
      loading: false,
      exams: append ? [...state.exams, ...data] : data,
      examsMetadata: metadata,
      error: null,
    })),
    on(ExamsActions.loadExamsFailure, (state, { error }) => ({
      ...state,
      loading: false,
      error,
    })),

    on(ExamsActions.loadExam, (state) => ({
      ...state,
      loading: true,
      error: null,
    })),
    on(ExamsActions.loadExamSuccess, (state, { exam }) => ({
      ...state,
      loading: false,
      selectedExam: exam,
      error: null,
    })),
    on(ExamsActions.loadExamFailure, (state, { error }) => ({
      ...state,
      loading: false,
      error,
    })),

    on(
      ExamsActions.createExam,
      ExamsActions.updateExam,
      ExamsActions.deleteExam,
      ExamsActions.createQuestion,
      ExamsActions.createBulkQuestions,
      ExamsActions.updateQuestion,
      ExamsActions.deleteQuestion,
      (state) => ({
        ...state,
        saving: true,
        error: null,
      })
    ),
    on(ExamsActions.createExamSuccess, (state, { exam }) => ({
      ...state,
      saving: false,
      exams: [exam, ...state.exams],
      examsMetadata: {
        ...state.examsMetadata,
        total: state.examsMetadata.total + 1,
      },
      error: null,
    })),
    on(ExamsActions.updateExamSuccess, (state, { exam }) => ({
      ...state,
      saving: false,
      exams: state.exams.map((item) => (item.id === exam.id ? exam : item)),
      selectedExam: state.selectedExam?.id === exam.id ? exam : state.selectedExam,
      error: null,
    })),
    on(ExamsActions.deleteExamSuccess, (state, { id }) => ({
      ...state,
      saving: false,
      exams: state.exams.filter((item) => item.id !== id),
      examsMetadata: {
        ...state.examsMetadata,
        total: Math.max(0, state.examsMetadata.total - 1),
      },
      error: null,
    })),

    on(ExamsActions.loadQuestions, (state) => ({
      ...state,
      loading: true,
      error: null,
    })),
    on(ExamsActions.loadQuestionsSuccess, (state, { questions }) => ({
      ...state,
      loading: false,
      questions,
      error: null,
    })),
    on(ExamsActions.loadQuestionsFailure, (state, { error }) => ({
      ...state,
      loading: false,
      error,
    })),

    on(ExamsActions.createQuestionSuccess, (state, { question }) => ({
      ...state,
      saving: false,
      questions: [...state.questions, question],
      error: null,
    })),
    on(ExamsActions.createBulkQuestionsSuccess, (state, { questions }) => ({
      ...state,
      saving: false,
      questions: [...state.questions, ...questions],
      error: null,
    })),
    on(ExamsActions.updateQuestionSuccess, (state, { question }) => ({
      ...state,
      saving: false,
      questions: state.questions.map((q) => (q.id === question.id ? question : q)),
      error: null,
    })),
    on(ExamsActions.deleteQuestionSuccess, (state, { id }) => ({
      ...state,
      saving: false,
      questions: state.questions.filter((q) => q.id !== id),
      error: null,
    })),

    on(
      ExamsActions.createExamFailure,
      ExamsActions.updateExamFailure,
      ExamsActions.deleteExamFailure,
      ExamsActions.createQuestionFailure,
      ExamsActions.createBulkQuestionsFailure,
      ExamsActions.updateQuestionFailure,
      ExamsActions.deleteQuestionFailure,
      (state, { error }) => ({
        ...state,
        saving: false,
        error,
      })
    ),

    on(ExamsActions.submitExam, (state) => ({
      ...state,
      submitting: true,
      error: null,
    })),
    on(ExamsActions.submitExamSuccess, (state, { result }) => ({
      ...state,
      submitting: false,
      submissionResult: result,
      error: null,
    })),
    on(ExamsActions.submitExamFailure, (state, { error }) => ({
      ...state,
      submitting: false,
      error,
    })),

    on(ExamsActions.loadSubmissions, (state) => ({
      ...state,
      loading: true,
      error: null,
    })),
    on(ExamsActions.loadSubmissionsSuccess, (state, { data, metadata, append }) => ({
      ...state,
      loading: false,
      submissions: append ? [...state.submissions, ...data] : data,
      submissionsMetadata: metadata,
      error: null,
    })),
    on(ExamsActions.loadSubmissionsFailure, (state, { error }) => ({
      ...state,
      loading: false,
      error,
    })),

    on(ExamsActions.loadSubmissionById, (state) => ({
      ...state,
      loading: true,
      error: null,
    })),
    on(ExamsActions.loadSubmissionByIdSuccess, (state, { result }) => ({
      ...state,
      loading: false,
      submissionResult: result,
      error: null,
    })),
    on(ExamsActions.loadSubmissionByIdFailure, (state, { error }) => ({
      ...state,
      loading: false,
      error,
    }))
  ),
});
