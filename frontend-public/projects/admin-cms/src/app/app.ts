import { Component, OnDestroy, OnInit, inject } from '@angular/core';
import { RouterLink, RouterOutlet } from '@angular/router';
import { AdminFeedbackService } from './services/admin-feedback.service';
import { ApiHealthService } from './services/api-health.service';
import { AdminAuthService } from './services/admin-auth.service';
import { ApiErrorTelemetryService } from './services/api-error-telemetry.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit, OnDestroy {
  private readonly feedback = inject(AdminFeedbackService);
  private readonly apiHealth = inject(ApiHealthService);
  private readonly auth = inject(AdminAuthService);
  private readonly apiTelemetry = inject(ApiErrorTelemetryService);

  readonly toast = this.feedback.toast;
  readonly apiStatus = this.apiHealth.status;
  readonly latestApiError = this.apiTelemetry.latestError;
  private healthTimer: ReturnType<typeof setInterval> | null = null;

  ngOnInit(): void {
    this.auth.initialize();
    this.apiHealth.check();
    this.healthTimer = setInterval(() => {
      this.apiHealth.check();
    }, 30000);
  }

  ngOnDestroy(): void {
    if (this.healthTimer) {
      clearInterval(this.healthTimer);
      this.healthTimer = null;
    }
  }

  closeToast(): void {
    this.feedback.clear();
  }
}
