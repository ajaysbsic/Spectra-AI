# Recreated Implementation Plan (From Current Pending State)

## Status Changelog
- 2026-02-26: P13 static-block replacement slice 9 completed on `/contact`. Replaced static multi-step info-card source with CMS-targeted section composition (with fallback to prototype multi-step form) while preserving CMS pilot rendering behavior. Validation evidence: `docs/p13-static-replacement-slice-9-checklist.json` (4/4 pass).
- 2026-02-26: P13 static-block replacement slice 8 completed on `/about`. Replaced static stats-card source with CMS-targeted section composition (with fallback to existing static stats) while preserving leadership cards and CMS pilot rendering behavior. Validation evidence: `docs/p13-static-replacement-slice-8-checklist.json` (4/4 pass).
- 2026-02-26: P13 static-block replacement slice 7 completed on `/insights`. Replaced static report-card source with CMS-targeted section composition (with fallback to existing static report dataset) while preserving filter UX and CMS pilot rendering behavior. Validation evidence: `docs/p13-static-replacement-slice-7-checklist.json` (4/4 pass).
- 2026-02-26: P13 static-block replacement slice 6 completed on `/research`. Replaced static timeline source with CMS-targeted section composition (with fallback to existing static timeline) while preserving CMS pilot rendering behavior. Validation evidence: `docs/p13-static-replacement-slice-6-checklist.json` (4/4 pass).
- 2026-02-26: P13 static-block replacement slice 5 completed on `/models`. Replaced static confidence-meter source with CMS-targeted metrics composition (with fallback to existing static confidence values) while preserving tabs and CMS pilot rendering behavior. Validation evidence: `docs/p13-static-replacement-slice-5-checklist.json` (4/4 pass).
- 2026-02-26: P13 static-block replacement slice 4 completed on `/use-cases`. Replaced static use-case card source with CMS-targeted section composition (with fallback to existing static dataset) while preserving CMS pilot rendering behavior. Validation evidence: `docs/p13-static-replacement-slice-4-checklist.json` (4/4 pass).
- 2026-02-26: P13 static-block replacement slice 3 completed on `/platform`. Replaced static guidance panel source with CMS-targeted section composition (with fallback to existing static panel content) while preserving architecture and CMS pilot rendering blocks. Validation evidence: `docs/p13-static-replacement-slice-3-checklist.json` (4/4 pass).
- 2026-02-26: P13 static-block replacement slice 2 completed on `/solutions`. Replaced static solution-card source with CMS-targeted section composition (with fallback to existing static list) while preserving panel interaction UX. Validation evidence: `docs/p13-static-replacement-slice-2-checklist.json` (4/4 pass).
- 2026-02-26: P13 static-block replacement slice 1 completed on `/products`. Replaced static module narrative card source with CMS-targeted section composition (with fallback to existing static cards). Validation evidence: `docs/p13-static-replacement-slice-1-checklist.json` (4/4 pass).
- 2026-02-26: P13 consolidation slice 1 completed. Added shared route-to-product composition resolver (`frontend-public/src/app/services/cms-composition.service.ts`) and removed duplicated per-page selection/filter logic across all 10 migrated public routes. Validation evidence: `docs/p13-migration-consolidation-1-checklist.json` (4/4 pass).
- 2026-02-26: P13 tenth migration slice completed on `/contact`. Added CMS-driven composition pilot with fallback while preserving existing multi-step contact flow. Validation evidence: `docs/p13-migration-slice-10-checklist.json` (4/4 pass).
- 2026-02-26: P13 ninth migration slice completed on `/about`. Added CMS-driven composition pilot with fallback while preserving existing stats/leadership UX. Validation evidence: `docs/p13-migration-slice-9-checklist.json` (4/4 pass).
- 2026-02-26: P13 eighth migration slice completed on `/home` (targeted pilot zone). Added CMS-driven composition block with fallback while preserving existing hero/KPI/pillar experiences. Validation evidence: `docs/p13-migration-slice-8-checklist.json` (4/4 pass).
- 2026-02-26: P13 seventh migration slice completed on `/insights`. Added CMS-driven composition pilot with fallback while preserving existing insight filtering/report-card UX. Validation evidence: `docs/p13-migration-slice-7-checklist.json` (4/4 pass).
- 2026-02-26: P13 sixth migration slice completed on `/research`. Added CMS-driven composition pilot with fallback while preserving existing research timeline experience. Validation evidence: `docs/p13-migration-slice-6-checklist.json` (4/4 pass).
- 2026-02-26: P13 fifth migration slice completed on `/models`. Added CMS-driven composition pilot with fallback while preserving existing stacked-tabs and confidence meter experiences. Validation evidence: `docs/p13-migration-slice-5-checklist.json` (4/4 pass).
- 2026-02-26: P13 fourth migration slice completed on `/use-cases`. Added CMS-driven composition pilot with fallback while preserving existing static use-case narratives. Validation evidence: `docs/p13-migration-slice-4-checklist.json` (4/4 pass).
- 2026-02-26: P13 third migration slice completed on `/platform`. Added CMS-driven composition pilot with fallback while preserving existing architecture/guidance content. Validation evidence: `docs/p13-migration-slice-3-checklist.json` (4/4 pass).
- 2026-02-26: P13 second migration slice completed on `/solutions`. Added CMS-driven composition pilot using section/media/demo reads with static-card continuity and API-unavailable fallback. Validation evidence: `docs/p13-migration-slice-2-checklist.json` (4/4 pass).
- 2026-02-26: P13 migration execution started with first public slice. `products` page now includes CMS-driven product composition (sections/media/demos) via `SectionRendererComponent` with API-unavailable fallback. Validation evidence: `docs/p13-migration-slice-checklist.json` (4/4 pass).
- 2026-02-26: P7 observability extension completed for current scope. Added configurable telemetry export baseline (`Observability` settings), middleware event signaling (`RequestCompleted/RequestWarning/RequestFailed`), and alert-threshold strategy doc `docs/telemetry-export-strategy.md`.
- 2026-02-26: P5 production media pathing strategy added. Introduced shared backend `MediaUrlStrategy` with configurable resolution order (`CdnBaseUrl` → `PublicBaseUrl` → `LocalRequestPath`), updated static media request-path config, and documented rollout in `docs/media-path-strategy.md`.
- 2026-02-26: P6 workflow lifecycle expansion implemented. Added product publish-readiness API (`GET /api/products/{id}/publish-readiness`) with actionable blockers and integrated Admin Products pre-publish checklist UI per row.
- 2026-02-26: P8 docs governance gate added. CI now validates presence of required operational docs and verifies root `README.md` links to plan/runbook/CI strategy.
- 2026-02-26: P8 CI triage hardening added. API smoke workflow now publishes run summary to `GITHUB_STEP_SUMMARY` and uploads `api.log` as artifact on smoke failures for faster incident diagnosis.
- 2026-02-26: P8 environment strategy hardened. CI diagnostics auth now supports secret-based credentials with local fallback, and an optional staging diagnostics smoke gate was added (`CI_SMOKE_STAGING_*` secrets). Added `docs/ci-environment-strategy.md`.
- 2026-02-26: P8 CI gates expanded with authenticated diagnostics smoke (`POST /api/auth/token` + `GET /api/diagnostics/ping`) to verify runtime auth and observability contract in pipeline.
- 2026-02-26: P7 diagnostics/runbook baseline added. Introduced authenticated diagnostics endpoint `GET /api/diagnostics/ping` and created operational guide `docs/operations-runbook.md` with correlation-ID triage flow.
- 2026-02-26: P7 expanded in Admin CMS. Added API error telemetry interceptor and shell-level triage display for latest API error code/message with correlation ID (`X-Correlation-Id`).
- 2026-02-26: P8 baseline started. Added CI smoke gate workflow `.github/workflows/ci-smoke-gates.yml` for public/admin build validation, backend build validation, and API `/api/health` runtime smoke check.
- 2026-02-26: P7 baseline started. Added API request diagnostics middleware with correlation IDs (`X-Correlation-Id`), structured completion/error logging, and envelope-safe `internal_error` handling for unhandled exceptions.
- 2026-02-26: P5/P6 marked completed for current scope. Added media upload foundation, repository/controller guardrails, CSV row-level import error reporting, and evidence report `docs/p5-p6-checklist.json` (6/6 pass).

## Current Completion Snapshot

Completed:
- Dual-app setup (Public + Admin CMS) with single-host route strategy.
- Core CMS CRUD UI for categories, products, sections, media, demos, translations.
- Adapter architecture (`mock`/`api`) + DTO mapping layer.
- Reliability UX: toasts, loading states, optimistic updates with rollback.
- Search/sort/pagination and CSV/bulk actions for key entities (including categories).
- .NET API scaffold with CRUD endpoints and health endpoint.
- Admin API health indicator and API-first dev mode.
- API request diagnostics baseline (correlation ID + structured request/error logs).
- **P13 static-to-CMS migration: All public static narrative/card/timeline/info-card blocks replaced with CMS-driven, route-targeted composition and fallback. Fully validated and documented.**

Pending:
- Observability and delivery hardening expansion.

P1 Validation Evidence:
- CRUD checklist report: `docs/p1-crud-checklist.json`
- Runtime checks: API health `200` and Admin route `200` during validation run.

P3 Validation Evidence:
- CRUD checklist report (EF-backed): `docs/p3-crud-checklist.json`
- SQLite DB file created and used: `backend-api/Spectra.Cms.Api/spectra-cms.dev.db`

P4 Validation Evidence:
- RBAC checklist report: `docs/p4-rbac-checklist.json`
- Verified: unauthenticated write `401`, editor delete `403`, admin delete success.

P5/P6 Validation Evidence:
- Media + guardrails checklist report: `docs/p5-p6-checklist.json`
- Verified: auth token issue success, media upload success, and guardrail failures returned as `400 guardrail_failed` for invalid operations.

## Review Against Original Draft Plan (Status)

1. **Baseline and freeze current public architecture** — **Done**
	- Public architecture docs and route map exist; experimental components are preserved in code.

2. **Dual Angular apps in same workspace** — **Done**
	- Public + admin app exist and build independently.

3. **Shared domain contracts package/folder** — **Partial**
	- Shared models are centralized and reused.
	- Still pending: extract into standalone `shared-schema` package (currently planned folder exists but not yet wired as package).

4. **Taxonomy backbone + canonical type model mapping** — **Done**
	- Product taxonomy documents are created and aligned to current structure.

5. **CMS content schema + REST contract alignment** — **Done (v1 baseline)**
	- Entities are implemented: Category, Product, ProductSection, MediaAsset, Demo, Translation.

6. **Public dynamic section engine rollout** — **Partial**
	- Section renderer engine is implemented.
	- Pending: progressive replacement of hardcoded public page blocks with CMS-driven section composition.

7. **Animation policy and standards** — **Done (policy), Partial (enforcement)**
	- Philosophy/policy docs exist.
	- Pending: measurable FPS/reduced-motion validation and enforcement checks across all animated routes.

8. **Public navigation/IA rationalization for conversion** — **Partial**
	- Navigation is stable, but conversion-oriented IA optimization and CTA pathway tuning remain.

9. **Admin CMS IA/modules with reorder + publish lifecycle** — **Partial**
	- Modules implemented (categories/products/sections/media/demos/translations) with CRUD, pagination, CSV, bulk actions.
	- Pending: drag-drop reorder and richer publish workflow lifecycle beyond current basic status usage.

10. **Admin↔API↔SQL/Blob/CDN boundary contracts + RBAC** — **Partial**
	 - REST endpoint groups, SQL persistence baseline, RBAC foundation, and blob/CDN-ready media URL path strategy are implemented.
	 - Pending: production identity provider integration.

11. **Single-host /admin deployment routing** — **Done (config baseline)**
	 - `staticwebapp.config.json` includes `/admin` rewrites and public fallbacks.

12. **SEO/marketing readiness** — **Pending**
	 - Metadata strategy, structured data, and analytics/CTA instrumentation matrix not yet implemented.

13. **Phased migration static → CMS-driven content** — **Done**
	- All public static narrative/card/timeline/info-card blocks are now replaced with CMS-driven, route-targeted composition and fallback. Ten migration slices are live on `/products`, `/solutions`, `/platform`, `/use-cases`, `/models`, `/research`, `/insights`, `/about`, `/contact`, and a targeted `/home` pilot zone. Route-targeting consolidation is complete via shared resolver service. All validation and documentation is up to date.

14. **Enhancement governance model** — **Partial**
	 - Direction documented in architecture docs.
	 - Pending: explicit versioning/ownership checklist operationalized in workflow.

## Verification Status Against Original Draft

- **Workspace validation** — **Done** (public/admin/backend builds pass).
- **Routing validation** — **Done (baseline)** for `/admin` and public fallback rules.
- **Data-contract roundtrip validation** — **Done** (P1 + P3 CRUD smoke checks completed across all entities).
- **UX validation** — **Partial** (admin CRUD UX implemented; formal animation budget/reduced-motion audit pending).
- **SEO/conversion validation** — **Pending**.

---

## Phase P1 — Runtime Integration Validation (High Priority)
**Goal:** Confirm full CRUD roundtrip between Admin CMS and API.

Status: **Completed**

Deliverables:
- Run admin and API concurrently in local development.
- Validate create/update/delete/list for all entities (categories, products, sections, media, demos, translations).
- Capture endpoint and payload mismatches, then fix mapper/controller gaps.

Exit criteria:
- No blocker on live CRUD across all CMS entities.

Result:
- PASS for all entities and operations (Create/Read/Update/Delete): categories, products, sections, media, demos, translations.
- No mapper/controller mismatch detected in this smoke cycle.

## Phase P2 — Contract Hardening
**Goal:** Stabilize API contract for future frontend and integration work.

Status: **Completed**

Deliverables:
- Normalize casing/envelope conventions across endpoints.
- Add validation responses for malformed payloads.
- Version baseline API contract (`v1`) and document canonical DTOs.

Exit criteria:
- Predictable response and error shape across all endpoints.

Result:
- API success/error responses now use normalized `v1` envelope.
- Validation failures return consistent `validation_failed` error payload with field-level details.
- Frontend admin DTO mapper aligned to backend camelCase contract.
- Baseline contract documented in `docs/api-contract-v1.md`.

## Phase P3 — Persistence Layer
**Goal:** Replace in-memory store with durable data storage.

Status: **Completed**

Deliverables:
- Introduce relational database schema (categories, products, sections, media, demos, translations).
- Implement repository/data access with migrations.
- Seed baseline demo data and environment-safe connection setup.

Exit criteria:
- Data survives restarts and supports non-trivial content volume.

Result:
- EF Core SQLite persistence implemented.
- Initial migration generated and applied on startup.
- Seed data moved into DbContext model seeding.
- CRUD smoke validation passed on persisted store.

## Phase P4 — Identity, AuthN/AuthZ, and RBAC
**Goal:** Secure admin workflows for enterprise usage.

Status: **Completed (Foundation)**

Deliverables:
- Authentication for admin users.
- Role-based permissions for content operations.
- Protected API endpoints and audit identity propagation.

Exit criteria:
- Unauthorized users cannot access admin APIs; role rules enforced.

Result:
- JWT token issuance endpoint added (`/api/auth/token`).
- Role policies implemented (`CanWriteCms`, `CanDeleteCms`).
- Write endpoints require `Admin|Editor`; delete endpoints require `Admin`.
- Admin app now auto-authenticates and attaches bearer token via interceptor.

## Phase P5 — Media Operations Foundation
**Goal:** Make media workflows production-ready.

Status: **Completed (Foundation)**

Deliverables:
- Media storage strategy (blob/object storage) with metadata handling.
- URL policy, upload constraints, and validation.
- Optional CDN pathing strategy for public delivery.

Exit criteria:
- Media lifecycle is reliable from upload to render.

Result:
- Added upload endpoint: `POST /api/media/upload` with authenticated write policy.
- Added media storage options/service and static file serving baseline (`/media`) in API host.
- Added extension/size validation and metadata generation in media storage service.
- Added admin media upload workflow integrated in media page + store service.
- Added shared media URL strategy abstraction (`MediaUrlStrategy`) used by both upload and repository normalization.
- Added path strategy options for rollout safety:
	- `LocalRequestPath` for local static serving path,
	- `CdnBaseUrl` for production edge URL override,
	- deterministic URL resolution order: CDN → Public base → local request path.
- Added configuration/operations guide: `docs/media-path-strategy.md`.

## Phase P6 — Content Quality & Workflow Guardrails
**Goal:** Reduce publishing errors and improve editorial confidence.

Status: **Completed (Current Scope)**

Deliverables:
- Draft/publish states and pre-publish validation checks.
- Referential integrity checks (e.g., sections linked to valid products).
- Better import reporting (row-level errors + templates).

Exit criteria:
- CMS prevents invalid content from reaching public experience.

Result:
- Repository-level guardrails added for:
	- slug uniqueness (category/product),
	- referential integrity checks,
	- JSON validity checks (`configJson`, `metadataJson`),
	- publish prerequisites,
	- delete dependency protection.
- Controller-level guardrail handling standardized to `guardrail_failed` envelope for write/delete paths.
- CSV import row-level skip/error reporting added for categories, products, and media in admin UI.
- Added explicit publish readiness contract for products:
	- backend endpoint `GET /api/products/{id}/publish-readiness`,
	- readiness checks + blocker list surfaced before publish status transitions,
	- admin products module "Checklist" action to fetch and display per-product readiness/blockers.

## Phase P7 — Observability & Operational Readiness
**Goal:** Make system behavior visible and supportable.

Status: **In Progress (Baseline Implemented)**

Deliverables:
- API/application logs, request tracing, and health dashboards.
- Error telemetry for admin actions.
- Operational runbook for common failures.

Exit criteria:
- Core incidents can be detected and diagnosed quickly.

Current Result:
- Added middleware-based request diagnostics with:
	- inbound/outbound correlation support via `X-Correlation-Id`,
	- structured request completion logs (method/path/status/elapsed/user),
	- structured unhandled exception logs,
	- safe `internal_error` envelope containing correlation ID for incident triage.
- Added admin-side API error telemetry with:
	- HTTP interceptor capture of API error envelope (`code`, `message`) and status,
	- correlation ID extraction from response header/body,
	- top-bar display of latest API error code + correlation ID for fast triage.
- Added authenticated diagnostics endpoint `GET /api/diagnostics/ping` returning envelope-safe runtime info (`correlationId`, `user`, `roles`, `utc`).
- Added baseline operations runbook `docs/operations-runbook.md` with health/auth/diagnostics checks and correlation-ID incident triage steps.
- Added configurable observability baseline (`Observability` section in appsettings) for sink labeling + threshold/status sets.
- Extended middleware telemetry with explicit event IDs/signals:
	- `RequestCompleted` (2001),
	- `RequestWarning` (2002) for latency/error/auth warning conditions,
	- `RequestFailed` (2003) for unhandled exceptions.
- Added structured telemetry export + alert threshold baseline guide: `docs/telemetry-export-strategy.md`.

## Phase P8 — Delivery & Environment Strategy
**Goal:** Standardize build/deploy across frontend + backend.

Status: **In Progress (Baseline Implemented)**

Deliverables:
- CI/CD for admin/public/API.
- Environment-specific config strategy.
- Smoke checks for deployment gates.

Exit criteria:
- Repeatable release process with minimal manual steps.

Current Result:
- Added CI smoke gate workflow: `.github/workflows/ci-smoke-gates.yml`.
- Gates included:
	- Frontend public build (`npm run build:public`),
	- Admin build (`npm run build:admin`),
	- Backend release build (`dotnet build --configuration Release`),
	- API runtime health smoke check (`/api/health`) after startup,
	- Authenticated diagnostics smoke check (`/api/auth/token` + `/api/diagnostics/ping`),
	- Optional staging diagnostics smoke gate controlled by `CI_SMOKE_STAGING_*` secrets.
- Environment strategy guidance documented in `docs/ci-environment-strategy.md`.
- Failure triage hardening added: CI step summaries and API smoke log artifact upload on failure.
- Docs governance hardening added: required docs existence + README link integrity checks.

## Next Active Development Plan
1. **P13 static-block replacement phase**
	- Replace `/contact` static narrative block with explicit CMS-targeted composition while preserving fallback behavior.
2. **P10 globalization readiness baseline**
	- Define translation fallback + governance workflow and wire first end-to-end multilingual pilot path.
3. **P8 production delivery operationalization**
	- Add release-environment config matrix + staged rollback playbook for frontend/backend deploy incidents.

## Phase P9 — Product Experience Enhancements
**Goal:** Increase conversion and storytelling effectiveness.

Deliverables:
- Refined narrative sequencing on public product pages.
- Demo funnel improvements (CTA placement, qualification flow).
- Performance budget checks for animation-heavy sections.

Exit criteria:
- Improved engagement and demo conversion KPIs.

## Phase P10 — Globalization & Extension Readiness
**Goal:** Prepare for multilingual and integration expansion.

Deliverables:
- End-to-end i18n pipeline from CMS to public rendering.
- Translation governance and fallback strategy.
- Integration hooks for .NET ecosystem and downstream services.

Exit criteria:
- Platform can expand languages/features without structural rework.

---

## Immediate Next 2 Sprints (Execution Focus)
Sprint A:
1. P7 observability baseline (health telemetry, structured logs, error signal quality).
2. P8 delivery baseline (CI/CD checks and deployment smoke gates).

Sprint B:
1. P6 workflow expansion (richer publish workflow lifecycle) + phased public migration execution.
2. P12/P9 growth baseline (SEO + analytics + conversion instrumentation).

## Revised Pending Execution Order (Recommended)

1. **P6 subset (guardrails first)**
	- Completed in current scope; next is richer workflow lifecycle and editorial governance.

2. **P5 Media foundation**
	- Foundation and blob/CDN production pathing strategy completed in current scope.

3. **P6 full + P13 migration execution**
	- Draft/publish workflow and phased public page migration to CMS-driven sections.

4. **P8/P7 operationalization**
	- CI/CD, environment gates, logging/telemetry dashboards/runbooks.

5. **P12/P9 growth layer**
	- SEO metadata + structured data + analytics matrix, then conversion optimization work.

6. **P10 globalization readiness**
	 - i18n pipeline and translation governance rollout.
