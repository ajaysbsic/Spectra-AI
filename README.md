# Spectra Monorepo

Spectra is a Product Experience Platform built as a dual-app architecture with CMS-driven rendering.

## Architecture Overview

- **Public Experience App**: [frontend-public](frontend-public)
  - Angular workspace for customer-facing product storytelling and conversion.
  - Renders product experience sections from structured CMS content.

- **Admin CMS App**: [frontend-public/projects/admin-cms](frontend-public/projects/admin-cms)
  - Operations-facing content control center.
  - Manages products, sections, media, demos, and translations.

- **Backend API**: [backend-api/Spectra.Cms.Api](backend-api/Spectra.Cms.Api)
  - ASP.NET Core API for CMS entities and integration endpoints.
  - Serves section/content data to frontend surfaces.

- **Shared and future packages**
  - [shared-schema](shared-schema): shared contracts/DTO package target.
  - [cms-core](cms-core): CMS domain logic package target.
  - [admin-portal](admin-portal): reserved for future extracted admin workspace.
  - [docs](docs): architecture and product strategy documentation.

## CMS-Driven Rendering Model

The platform is content-structured, not page-hardcoded.

Canonical taxonomy:

Company → Category → Product → Capabilities → Use cases → Industry → Media → Demo → Metrics → Integrations → Case studies → CTA

Rendering flow:
1. Admin CMS authors and governs structured product sections.
2. API exposes normalized section data contracts.
3. Public app resolves product + section payloads.
4. Section renderer composes the experience by `sectionType`.
5. Motion and interaction layers enhance comprehension and conversion.

Supported section types in renderer engine:
- `hero`
- `problem`
- `solution`
- `architecture`
- `animation`
- `demo`
- `metrics`
- `testimonial`
- `cta`

## Runbook

From [frontend-public](frontend-public):
- `npm run start:public`
- `npm run start:admin`
- `npm run start:api`

Build:
- `npm run build:public`
- `npm run build:admin`
- `npm run build:api`

## Operational Documentation

- [Implementation Plan](docs/recreated-implementation-plan.md)
- [Operations Runbook](docs/operations-runbook.md)
- [CI Environment Strategy](docs/ci-environment-strategy.md)

## Current Principle

Spectra is built as a **Product Experience Platform**: enterprise-grade, animation-led storytelling, modular section composition, and enhancement-first architecture for scale.
