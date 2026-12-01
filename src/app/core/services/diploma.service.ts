import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { MessageResponse } from '../models/auth.model';
import {
  ApiEnvelope,
  DiplomaDetailResponse,
  DiplomaPayload,
  DiplomaQueryParams,
  DiplomasListPayload,
} from '../models/diploma.model';
import { buildHttpParams } from '../utils/http.utils';

@Injectable({ providedIn: 'root' })
export class DiplomaService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/diplomas`;

  getAll(query: DiplomaQueryParams = {}): Observable<ApiEnvelope<DiplomasListPayload>> {
    return this.http.get<ApiEnvelope<DiplomasListPayload>>(this.baseUrl, {
      params: buildHttpParams(query),
    });
  }

  getById(id: string): Observable<DiplomaDetailResponse> {
    return this.http.get<DiplomaDetailResponse>(`${this.baseUrl}/${id}`);
  }

  create(payload: DiplomaPayload): Observable<DiplomaDetailResponse> {
    return this.http.post<DiplomaDetailResponse>(this.baseUrl, payload);
  }

  update(id: string, payload: DiplomaPayload): Observable<DiplomaDetailResponse> {
    return this.http.put<DiplomaDetailResponse>(`${this.baseUrl}/${id}`, payload);
  }

  delete(id: string): Observable<MessageResponse> {
    return this.http.delete<MessageResponse>(`${this.baseUrl}/${id}`);
  }
}
