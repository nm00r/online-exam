import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { ApiEnvelope } from '../models/diploma.model';
import {
  SubmissionQueryParams,
  SubmissionResultPayload,
  SubmissionsListPayload,
  SubmitExamPayload,
} from '../models/submission.model';
import { buildHttpParams } from '../utils/http.utils';

@Injectable({ providedIn: 'root' })
export class SubmissionService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/submissions`;

  submit(payload: SubmitExamPayload): Observable<ApiEnvelope<SubmissionResultPayload>> {
    return this.http.post<ApiEnvelope<SubmissionResultPayload>>(this.baseUrl, payload);
  }

  getAll(query: SubmissionQueryParams = {}): Observable<ApiEnvelope<SubmissionsListPayload>> {
    return this.http.get<ApiEnvelope<SubmissionsListPayload>>(this.baseUrl, {
      params: buildHttpParams(query),
    });
  }

  getById(id: string): Observable<ApiEnvelope<SubmissionResultPayload>> {
    return this.http.get<ApiEnvelope<SubmissionResultPayload>>(`${this.baseUrl}/${id}`);
  }
}
