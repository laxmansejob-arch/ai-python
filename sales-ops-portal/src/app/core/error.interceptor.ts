import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { catchError, throwError } from 'rxjs';
import { ApiError } from './models';

/**
 * Turns any failed HTTP call into one simple ApiError shape, reading the API's
 * RFC 7807 problem details. Components then only deal with ApiError.
 */
export const errorInterceptor: HttpInterceptorFn = (req, next) =>
  next(req).pipe(
    catchError((error: HttpErrorResponse) => {
      const body = error.error ?? {};
      const fieldErrors: Record<string, string[]> = {};
      for (const [key, messages] of Object.entries<string[]>(body.errors ?? {})) {
        fieldErrors[key.charAt(0).toLowerCase() + key.slice(1)] = messages;
      }
      const apiError: ApiError = {
        status: error.status,
        message:
          error.status === 0
            ? 'Cannot reach the SalesOps API. Check that it is running on port 5080.'
            : (body.detail ?? body.title ?? 'Something went wrong. Please try again.'),
        fieldErrors,
      };
      return throwError(() => apiError);
    }),
  );
