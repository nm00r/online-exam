import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';
import { MessageResponse } from '../models/auth.model';
import {
  ChangePasswordPayload,
  ConfirmEmailChangePayload,
  ConfirmEmailChangeResponse,
  RequestEmailChangePayload,
  RequestEmailChangeResponse,
  UpdateProfilePayload,
  UserProfileResponse,
} from '../models/user.model';

@Injectable({ providedIn: 'root' })
export class UserService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/users`;

  getProfile(): Observable<UserProfileResponse> {
    return this.http.get<UserProfileResponse>(`${this.baseUrl}/profile`);
  }

  updateProfile(payload: UpdateProfilePayload): Observable<UserProfileResponse> {
    return this.http.patch<UserProfileResponse>(`${this.baseUrl}/profile`, payload);
  }

  changePassword(payload: ChangePasswordPayload): Observable<MessageResponse> {
    return this.http.post<MessageResponse>(`${this.baseUrl}/change-password`, payload);
  }

  requestEmailChange(payload: RequestEmailChangePayload): Observable<RequestEmailChangeResponse> {
    return this.http.post<RequestEmailChangeResponse>(`${this.baseUrl}/email/request`, payload);
  }

  confirmEmailChange(payload: ConfirmEmailChangePayload): Observable<ConfirmEmailChangeResponse> {
    return this.http.post<ConfirmEmailChangeResponse>(`${this.baseUrl}/email/confirm`, payload);
  }

  deleteAccount(): Observable<MessageResponse> {
    return this.http.delete<MessageResponse>(`${this.baseUrl}/account`);
  }
}
