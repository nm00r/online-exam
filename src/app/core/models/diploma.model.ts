export interface PaginationMetadata {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ApiEnvelope<T> {
  status: boolean;
  code: number;
  payload: T;
}

export interface Diploma {
  id: string;
  title: string;
  description: string;
  image: string;
  immutable: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface DiplomaPayload {
  title: string;
  description: string;
  image: string;
}

export interface DiplomaQueryParams {
  page?: number;
  limit?: number;
  sortBy?: 'title' | 'createdAt';
  sortOrder?: 'asc' | 'desc';
  immutable?: boolean;
  search?: string;
}

export interface DiplomasListPayload {
  data: Diploma[];
  metadata: PaginationMetadata;
}

export interface DiplomaDetailResponse {
  diploma: Diploma;
}
