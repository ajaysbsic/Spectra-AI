import { HttpBackend, HttpClient } from '@angular/common/http';
import { Injectable, signal } from '@angular/core';
import { environment } from '../../environments/environment';
import { CmsEnvelope } from '../core/cms-contracts';
import { AdminFeedbackService } from './admin-feedback.service';

type AuthTokenPayload = {
  accessToken: string;
  tokenType: string;
  expiresInSeconds: number;
  roles: string[];
};

@Injectable({ providedIn: 'root' })
export class AdminAuthService {
  readonly token = signal<string | null>(null);
  readonly roles = signal<string[]>([]);

  private readonly rawHttp: HttpClient;
  private readonly storageKey = 'spectra.admin.token';

  constructor(
    httpBackend: HttpBackend,
    private readonly feedback: AdminFeedbackService
  ) {
    this.rawHttp = new HttpClient(httpBackend);
  }

  initialize(): void {
    if (environment.cmsDataSource === 'mock') {
      return;
    }

    const cached = localStorage.getItem(this.storageKey);
    if (cached) {
      this.token.set(cached);
      return;
    }

    this.rawHttp
      .post<CmsEnvelope<AuthTokenPayload>>(`${environment.apiBaseUrl}/auth/token`, {
        username: environment.auth.username,
        password: environment.auth.password
      })
      .subscribe({
        next: (response) => {
          if (!response.data?.accessToken) {
            this.feedback.showError('Auth token response did not include access token.');
            return;
          }

          this.token.set(response.data.accessToken);
          this.roles.set(response.data.roles ?? []);
          localStorage.setItem(this.storageKey, response.data.accessToken);
        },
        error: () => {
          this.feedback.showError('Unable to authenticate admin session.');
        }
      });
  }
}
