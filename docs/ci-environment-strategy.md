# CI Environment Strategy (P8 Baseline)

## Purpose
Define how CI smoke gates run consistently across local build verification and optional staging runtime diagnostics.

## Workflow
- Workflow file: `.github/workflows/ci-smoke-gates.yml`
- Triggered on:
  - `push` to `main`
  - `pull_request`
  - `workflow_dispatch`

## Gate Sets

### 1) Build gates (always)
- Frontend public build (`npm run build:public`)
- Frontend admin build (`npm run build:admin`)
- Backend release build (`dotnet build --configuration Release`)

### 2) Local runtime smoke gate (always)
- Start API in CI runner
- Check `GET /api/health`
- Authenticate with `POST /api/auth/token`
- Validate `GET /api/diagnostics/ping`
- Publish a concise run summary to `$GITHUB_STEP_SUMMARY`
- Upload `api.log` as CI artifact on failure

### 3) Staging runtime smoke gate (optional)
- Runs only when all required staging secrets are configured.
- Authenticates against staging API and validates diagnostics endpoint.

## Secrets

### Local smoke auth (optional; has fallback)
- `CI_SMOKE_LOCAL_USERNAME`
- `CI_SMOKE_LOCAL_PASSWORD`

If unset, workflow falls back to:
- username: `admin`
- password: `Admin@123`

### Staging smoke auth and endpoint (required for staging gate)
- `CI_SMOKE_STAGING_API_BASE_URL` (e.g., `https://<host>/api`)
- `CI_SMOKE_STAGING_USERNAME`
- `CI_SMOKE_STAGING_PASSWORD`

If any of these are missing, the staging diagnostics job is skipped.

## Operational Notes
- Keep staging smoke credentials low-privilege and scoped for diagnostics checks only.
- Rotate staging smoke credentials on a defined cadence.
- Use environment-scoped secrets and branch protections for release branches.
- On failures in API local smoke, inspect artifact `api-smoke-log-<run_id>` first for startup/runtime fault details.
