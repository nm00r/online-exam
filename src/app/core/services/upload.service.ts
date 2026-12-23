import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({ providedIn: 'root' })
export class UploadService {
  private readonly http = inject(HttpClient);
  private readonly baseUrl = `${environment.apiUrl}/upload`;

  uploadImage(file: File): Observable<string> {
    const formData = new FormData();
    formData.append('file', file);
    return this.http.post<any>(this.baseUrl, formData).pipe(
      map((res) => {
        const data = res?.payload ?? res;
        return data?.url ?? data?.imageUrl ?? data?.path ?? data?.file ?? '';
      })
    );
  }
}
