# Operations Runbook (Baseline)

## Scope
This runbook covers baseline diagnostics and triage for the Spectra CMS API and Admin CMS.

## Health and Diagnostics Endpoints
- Public health: `GET /api/health`
- Authenticated diagnostics ping: `GET /api/diagnostics/ping`

## Quick Verification Flow
1. Verify API health endpoint returns `200`.
2. Issue an auth token via `POST /api/auth/token`.
3. Call diagnostics ping with bearer token.
4. Confirm response includes `correlationId`, `user`, and `roles`.

## Example Commands (PowerShell)
```powershell
$base = 'http://localhost:5005/api'
$authBody = @{ username = 'admin'; password = 'Admin@123' } | ConvertTo-Json
$tokenResp = Invoke-RestMethod -Uri "$base/auth/token" -Method Post -ContentType 'application/json' -Body $authBody
$token = $tokenResp.data.accessToken
$headers = @{ Authorization = "Bearer $token" }
Invoke-RestMethod -Uri "$base/diagnostics/ping" -Method Get -Headers $headers
```

## Correlation ID Triage
- Correlation IDs are emitted through response header `X-Correlation-Id`.
- API middleware includes this ID in logs for request completion/failure.
- For unhandled errors, the API returns `internal_error` with `error.details.correlationId`.
- Admin CMS shows latest API error with correlation ID in the top status area.

## Common Incident Paths

### 1) API endpoint returns `401`
- Verify bearer token exists and is not expired.
- Re-authenticate via `POST /api/auth/token`.

### 2) API endpoint returns `403`
- Verify role policy requirements:
  - Write operations: `Admin` or `Editor`
  - Delete operations: `Admin`

### 3) API endpoint returns `400 guardrail_failed`
- Validate payload and referential integrity.
- Check guardrail message in response envelope to identify blocked rule.

### 4) API endpoint returns `500 internal_error`
- Capture correlation ID from response header/body.
- Search API logs by correlation ID to isolate request path and exception.

## Logging Notes
- Structured request logs include method, path, status code, elapsed time, and resolved user.
- Exception logs include method, path, elapsed time, resolved user, and correlation scope.
- Telemetry signal strategy and baseline alert thresholds are defined in `docs/telemetry-export-strategy.md`.

## Next Hardening Steps
- Persist logs to centralized sink (e.g., Application Insights or equivalent).
- Add dashboarding for error-rate and latency trends.
- Add alerting thresholds for sustained 5xx and auth failures.
