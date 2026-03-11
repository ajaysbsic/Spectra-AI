import { HttpClient } from '@angular/common/http';
import { Injectable, signal } from '@angular/core';
import { environment } from '../../environments/environment';

export type ApiHealthStatus = 'unknown' | 'online' | 'offline';

@Injectable({ providedIn: 'root' })
export class ApiHealthService {
  readonly status = signal<ApiHealthStatus>('unknown');
  readonly lastCheckedAt = signal<Date | null>(null);

  private readonly healthUrl = `${environment.apiBaseUrl}/health`;

  constructor(private readonly http: HttpClient) {}

  check(): void {
    this.http.get(this.healthUrl).subscribe({
      next: () => {
        this.status.set('online');
        this.lastCheckedAt.set(new Date());
      },
      error: () => {
        this.status.set('offline');
        this.lastCheckedAt.set(new Date());
      }
    });
  }
}
