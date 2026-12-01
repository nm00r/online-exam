export interface Answer {
  id: string;
  text: string;
  isCorrect: boolean;
}

export interface AnswerInput {
  text: string;
  isCorrect: boolean;
}

export interface Question {
  id: string;
  text: string;
  examId: string;
  immutable: boolean;
  createdAt: string;
  updatedAt: string;
  answers: Answer[];
  exam?: {
    id: string;
    title: string;
  };
}

export interface QuestionQueryParams {
  sortBy?: 'title' | 'createdAt';
  sortOrder?: 'asc' | 'desc';
  immutable?: boolean;
  search?: string;
}

export interface QuestionPayload {
  text: string;
  answers: AnswerInput[];
  examId?: string;
}

export interface BulkQuestionsPayload {
  questions: Array<{
    text: string;
    answers: AnswerInput[];
  }>;
}

export interface QuestionsListPayload {
  questions: Question[];
}

export interface QuestionDetailResponse {
  question: Question;
}

export interface BulkQuestionsResponse {
  message: string;
  questions: Question[];
  count: number;
}
