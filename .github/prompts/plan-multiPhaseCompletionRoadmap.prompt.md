## Plan: P14+ Multi-Phase Completion Roadmap (DRAFT)

This plan covers all remaining Partial/Pending items in efficient dependency order, while preserving current UI styling/theme/patterns and existing architecture conventions. The sequence starts with contract/governance foundations, then delivery safety and editorial workflow, then identity/security, and finally experience/SEO optimization plus formal validation. It keeps current design primitives unchanged (Tailwind tokens, shared styles, section composition, motion abstraction) and uses the same evidence/checklist pattern already used by recent phases.

**Steps**
1. **P14 — Plan hygiene + evidence normalization**
   - Reconcile drift in [docs/recreated-implementation-plan.md](docs/recreated-implementation-plan.md), align “completed vs pending,” and standardize upcoming checklist format to the recent P13 schema used in [docs/p13-migration-consolidation-1-checklist.json](docs/p13-migration-consolidation-1-checklist.json).
   - Create a single baseline “open-items tracker” artifact for all pending points.

2. **P15 — Shared schema extraction (contracts first)**
   - Extract canonical shared types from [frontend-public/src/app/models/content.models.ts](frontend-public/src/app/models/content.models.ts) into a shared schema package/folder consumed by public/admin/api mappings.
   - Update adapters incrementally to avoid behavioral changes, preserving current DTO shape and API compatibility.

3. **P16 — Governance operationalization**
   - Convert governance direction into executable checks: ownership/versioning checklist gates in CI and docs policy links.
   - Extend existing CI governance patterns from [docs/ci-environment-strategy.md](docs/ci-environment-strategy.md) and [docs/operations-runbook.md](docs/operations-runbook.md).

4. **P17 — Observability + delivery hardening expansion**
   - Expand diagnostics/telemetry coverage for critical user flows and release signals (public/admin/api), reusing existing middleware/runbook strategy.
   - Add release-quality gates for smoke + diagnostics + evidence publishing.

5. **P18 — Admin workflow lifecycle completion**
   - Implement drag-drop reorder and richer publish lifecycle states in admin modules, preserving existing CRUD UX patterns and guardrails.
   - Keep API contract additive and backward compatible; attach checklist evidence for reorder/publish flows.

6. **P19 — Production identity provider integration**
   - Complete production IdP integration for admin/API authorization while retaining current RBAC behavior as baseline.
   - Add role mapping validation and incident fallback guidance to runbook.

7. **P20 — Motion enforcement (no style/theme changes)**
   - Enforce animation standards using the existing motion layer in [frontend-public/src/app/services/motion.service.ts](frontend-public/src/app/services/motion.service.ts) and policy in [docs/animation-philosophy.md](docs/animation-philosophy.md).
   - Add measurable reduced-motion/FPS checks without introducing new visual themes/tokens from [frontend-public/tailwind.config.js](frontend-public/tailwind.config.js) and [frontend-public/src/styles.css](frontend-public/src/styles.css).

8. **P21 — IA/CTA optimization + SEO/marketing readiness**
   - Optimize conversion pathways and CTA flow using current component patterns and route composition in [frontend-public/src/app/services/cms-composition.service.ts](frontend-public/src/app/services/cms-composition.service.ts).
   - Implement metadata/structured-data/analytics instrumentation matrix with no redesign of existing brand styling.

9. **P22 — Integrated UX/SEO validation + closeout**
   - Execute end-to-end validation pass (UX, performance, reduced-motion, SEO/conversion) and publish consolidated pass/fail evidence.
   - Update [docs/recreated-implementation-plan.md](docs/recreated-implementation-plan.md) to mark each point done with linked checklist artifacts.

**Verification**
- Build gates: `npm run build:public`, `npm run build:admin`, `dotnet build`.
- Contract gates: schema compatibility checks + API smoke checks for CRUD/auth/diagnostics.
- Experience gates: reduced-motion compliance, route-level motion audit, CTA/SEO instrumentation verification.
- Evidence gates: one checklist per phase in `docs/` using the modern checklist schema and summary pass/fail counts.

**Decisions**
- Sequence is dependency-driven: contracts/governance before feature expansion; validation last.
- “Keep styling/theme/pattern same” is a non-negotiable guardrail for all frontend phases.
- Use additive rollout (no breaking rewrites) and phase-level evidence artifacts for traceability.
