# Telemetry Export Strategy & Alert Baseline (P7 Extension)

## Purpose
Define a structured telemetry export path and baseline alert thresholds so incidents are detected quickly and can be routed to centralized observability tooling.

## Runtime Signals (Current)
`RequestDiagnosticsMiddleware` emits:
- `RequestCompleted` (`EventId: 2001`) for all completed requests.
- `RequestWarning` (`EventId: 2002`) when any baseline warning condition is met.
- `RequestFailed` (`EventId: 2003`) for unhandled exceptions.

Each signal carries correlation scope (`CorrelationId`) and sink label (`TelemetrySink`).

## Configuration
In `backend-api/Spectra.Cms.Api/appsettings*.json`:

```json
"Observability": {
  "TelemetrySink": "console",
  "RequestWarningThresholdMs": 1500,
  "ErrorStatusCodes": [500, 502, 503, 504],
  "AuthFailureStatusCodes": [401, 403]
}
```

### Setting Meanings
- `TelemetrySink`: logical sink label used in logs (`console`, `applicationinsights`, `otlp`, etc.).
- `RequestWarningThresholdMs`: latency threshold for warning signal emission.
- `ErrorStatusCodes`: status codes treated as error-severity telemetry signals.
- `AuthFailureStatusCodes`: auth status codes tracked as security/access warning signals.

## Export Integration Path
1. **Console sink (current baseline)**
   - Use structured logs in local and CI for immediate signal verification.
2. **Centralized sink (next rollout)**
   - Route logs to Application Insights/Log Analytics or OTLP collector.
   - Preserve `EventId`, `CorrelationId`, `Method`, `Path`, `StatusCode`, `ElapsedMs` fields.
3. **Dashboards and alerts**
   - Build KQL/queries by `EventId` and status groupings.
   - Alert off sustained warning/error patterns using thresholds below.

## Baseline Alert Thresholds
Recommended initial thresholds (tune after 2–4 weeks of baseline data):

- **Error burst**: `>= 5` responses with status in `ErrorStatusCodes` within `5 minutes`.
- **Auth failure burst**: `>= 10` responses with status in `AuthFailureStatusCodes` within `10 minutes`.
- **Latency regression**: `>= 15` requests above `RequestWarningThresholdMs` within `10 minutes`.
- **Unhandled exception immediate alert**: any `RequestFailed` event count `>= 1` in `5 minutes`.

## Operations Notes
- Keep correlation IDs (`X-Correlation-Id`) as the first triage key across API and Admin UI.
- Tune `RequestWarningThresholdMs` per environment if needed (dev/staging/prod).
- Keep alert routing noise-aware: use sustained windows, not single-event alerts, except for unhandled exceptions.
