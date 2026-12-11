import { PaginationMetadata } from './diploma.model';

export interface Exam {
  id: string;
  title: string;
  description: string;
  image: string;
  duration: number;
  questionsCount: number;
  diplomaId: string;
  diploma?: {
    id: string;
    title: string;
  };
  immutable: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface ExamPayload {
  title: string;
  description: string;
  image: string;
  duration: number;
  diplomaId: string;
}

export interface ExamQueryParams {
  diplomaId?: string;
  immutable?: boolean;
  page?: number;
  limit?: number;
  sortBy?: 'title' | 'createdAt' | 'questions';
  sortOrder?: 'asc' | 'desc';
  search?: string;
}

export interface ExamsListPayload {
  data: Exam[];
  metadata: PaginationMetadata;
}

export interface ExamDetailResponse {
  exam: Exam;
}
