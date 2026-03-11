# Spectra CMS API Contract v1

This document defines the normalized REST contract for `backend-api/Spectra.Cms.Api`.

## Contract Goals
- Consistent response envelope for success and error paths.
- CamelCase payload fields across all entities.
- Validation failures returned with predictable machine-readable shape.

## Base
- Base URL (local): `http://localhost:5005/api`
- Version: `v1`

## Standard Response Envelope

### Success
```json
{
  "data": {},
  "error": null,
  "timestamp": "2026-02-26T06:00:00.0000000+00:00",
  "version": "v1"
}
```

### Error
```json
{
  "data": null,
  "error": {
    "code": "validation_failed",
    "message": "Request validation failed.",
    "details": {
      "Name": ["The Name field is required."]
    }
  },
  "timestamp": "2026-02-26T06:00:00.0000000+00:00",
  "version": "v1"
}
```

## Entity Endpoints
- `GET/POST/PUT/DELETE /categories`
- `GET/POST/PUT/DELETE /products`
- `GET/POST/PUT/DELETE /sections`
- `GET/POST/PUT/DELETE /media`
- `GET/POST/PUT/DELETE /demos`
- `GET/POST/PUT/DELETE /translations`

## Canonical Entity Fields (camelCase)

### Category
- `id`, `name`, `slug`, `description`, `order`

### Product
- `id`, `name`, `slug`, `categoryId`, `description`, `problem`, `solution`, `differentiation`, `status`, `order`

### ProductSection
- `id`, `productId`, `sectionType`, `title`, `content`, `configJson`, `order`, `enabled`

### MediaAsset
- `id`, `type`, `url`, `thumbnail`, `productId`, `metadataJson`

### Demo
- `id`, `productId`, `demoType`, `embedUrl`, `configJson`

### Translation
- `id`, `entityType`, `entityId`, `language`, `field`, `translatedValue`

## Validation Rules (v1)
- Required string fields must be non-empty.
- `order` fields must be `>= 1` where applicable.
- Validation failures return `400` with `error.code = "validation_failed"`.

## Notes
- Delete endpoints return success envelope with `data: { deleted: true, id }`.
- Existing admin frontend handles both wrapped and unwrapped responses; v1 standard is wrapped.
