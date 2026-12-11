import { HttpErrorResponse, HttpParams } from '@angular/common/http';

export function buildHttpParams(query: object): HttpParams {
  let params = new HttpParams();
  for (const [key, value] of Object.entries(query)) {
    if (value !== undefined && value !== null && value !== '') {
      params = params.set(key, String(value));
    }
  }
  return params;
}

export function extractErrorMessage(err: unknown, fallback = 'Something went wrong'): string {
  if (err instanceof HttpErrorResponse) {
    const nestedErrors = err.error?.errors;
    if (Array.isArray(nestedErrors) && nestedErrors.length > 0) {
      const messages = nestedErrors
        .map((item: { message?: string; messages?: string[] }) => item.message || item.messages?.[0])
        .filter(Boolean);
      if (messages.length > 0) {
        return messages.join(' • ');
      }
    }
    return err.error?.message || err.error?.error || fallback;
  }
  return fallback;
}
