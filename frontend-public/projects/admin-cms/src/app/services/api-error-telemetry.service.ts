import { Injectable, signal } from '@angular/core';

export type ApiErrorTelemetry = {
  timestamp: string;
  method: string;
  path: string;
  status: number;
  code?: string;
  message: string;
  correlationId?: string;
};

@Injectable({ providedIn: 'root' })
export class ApiErrorTelemetryService {
  readonly latestError = signal<ApiErrorTelemetry | null>(null);

  capture(error: ApiErrorTelemetry): void {
    this.latestError.set(error);
  }

  clear(): void {
    this.latestError.set(null);
  }
}
