import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { MessageResponse } from '../models/auth.model';
import { ApiEnvelope } from '../models/diploma.model';
import {
  BulkQuestionsPayload,
  BulkQuestionsResponse,
  QuestionDetailResponse,
  QuestionPayload,
  QuestionQueryParams,
  QuestionsListPayload,
} from '../models/question.model';
import { buildHttpParams } from '../utils/http.utils';

@Injectable({ providedIn: 'root' })
export class QuestionService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/questions`;

  getByExam(
    examId: string,
    query: QuestionQueryParams = {}
  ): Observable<ApiEnvelope<QuestionsListPayload>> {
    return this.http.get<ApiEnvelope<QuestionsListPayload>>(`${this.baseUrl}/exam/${examId}`, {
      params: buildHttpParams(query),
    });
  }

  getById(id: string): Observable<QuestionDetailResponse> {
    return this.http.get<QuestionDetailResponse>(`${this.baseUrl}/${id}`);
  }

  createForExam(examId: string, payload: QuestionPayload): Observable<QuestionDetailResponse> {
    return this.http.post<QuestionDetailResponse>(`${this.baseUrl}/exam/${examId}`, payload);
  }

  createBulk(examId: string, payload: BulkQuestionsPayload): Observable<BulkQuestionsResponse> {
    return this.http.post<BulkQuestionsResponse>(`${this.baseUrl}/exam/${examId}/bulk`, payload);
  }

  create(payload: QuestionPayload): Observable<QuestionDetailResponse> {
    return this.http.post<QuestionDetailResponse>(this.baseUrl, payload);
  }

  update(id: string, payload: QuestionPayload): Observable<QuestionDetailResponse> {
    return this.http.put<QuestionDetailResponse>(`${this.baseUrl}/${id}`, payload);
  }

  delete(id: string): Observable<MessageResponse> {
    return this.http.delete<MessageResponse>(`${this.baseUrl}/${id}`);
  }
}
