import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { environment } from '../../environments/environment';
import { CmsEnvelope } from '../core/cms-contracts';
import { ApiErrorTelemetryService } from '../services/api-error-telemetry.service';

export const apiErrorTelemetryInterceptor: HttpInterceptorFn = (req, next) => {
  const telemetry = inject(ApiErrorTelemetryService);

  return next(req).pipe(
    catchError((error: unknown) => {
      if (!(error instanceof HttpErrorResponse)) {
        return throwError(() => error);
      }

      if (!req.url.startsWith(environment.apiBaseUrl) || req.url.endsWith('/health')) {
        return throwError(() => error);
      }

      const envelope = error.error as Partial<CmsEnvelope<unknown>> | undefined;
      const correlationFromHeader = error.headers.get('X-Correlation-Id') ?? undefined;
      const details = envelope?.error?.details;
      const correlationFromBody = details?.['correlationId']?.[0];

      telemetry.capture({
        timestamp: new Date().toISOString(),
        method: req.method,
        path: req.url,
        status: error.status,
        code: envelope?.error?.code,
        message: envelope?.error?.message ?? error.message,
        correlationId: correlationFromHeader ?? correlationFromBody
      });

      return throwError(() => error);
    })
  );
};
