import { PaginationMetadata } from './diploma.model';
import { Answer } from './question.model';

export interface SubmitAnswer {
  questionId: string;
  answerId: string;
}

export interface SubmitExamPayload {
  examId: string;
  answers: SubmitAnswer[];
  startedAt: string;
}

export interface Submission {
  id: string;
  userId: string;
  examId: string;
  examTitle: string;
  exam?: {
    id: string;
    title: string;
    duration: number;
  };
  score: number;
  totalQuestions: number;
  correctAnswers: number;
  wrongAnswers: number;
  startedAt: string;
  submittedAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface SubmissionAnalyticsItem {
  questionId: string;
  questionText: string;
  selectedAnswer?: Partial<Answer>;
  isCorrect: boolean;
  correctAnswer?: Partial<Answer>;
}

export interface SubmissionResultPayload {
  submission: Submission;
  analytics: SubmissionAnalyticsItem[];
}

export interface SubmissionsListPayload {
  data: Submission[];
  metadata: PaginationMetadata;
}

export interface SubmissionQueryParams {
  examId?: string;
  page?: number;
  limit?: number;
  search?: string;
}
