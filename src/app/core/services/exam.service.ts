import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { MessageResponse } from '../models/auth.model';
import { ApiEnvelope } from '../models/diploma.model';
import {
  ExamDetailResponse,
  ExamPayload,
  ExamQueryParams,
  ExamsListPayload,
} from '../models/exam.model';
import { buildHttpParams } from '../utils/http.utils';

@Injectable({ providedIn: 'root' })
export class ExamService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/exams`;

  getAll(query: ExamQueryParams = {}): Observable<ApiEnvelope<ExamsListPayload>> {
    return this.http.get<ApiEnvelope<ExamsListPayload>>(this.baseUrl, {
      params: buildHttpParams(query),
    });
  }

  getById(id: string): Observable<ExamDetailResponse> {
    return this.http.get<ExamDetailResponse>(`${this.baseUrl}/${id}`);
  }

  create(payload: ExamPayload): Observable<ExamDetailResponse> {
    return this.http.post<ExamDetailResponse>(this.baseUrl, payload);
  }

  update(id: string, payload: ExamPayload): Observable<ExamDetailResponse> {
    return this.http.put<ExamDetailResponse>(`${this.baseUrl}/${id}`, payload);
  }

  delete(id: string): Observable<MessageResponse> {
    return this.http.delete<MessageResponse>(`${this.baseUrl}/${id}`);
  }
}
