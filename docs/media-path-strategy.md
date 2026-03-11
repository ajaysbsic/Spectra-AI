# Media Path Strategy (P5 Production Pathing)

## Purpose
Define a single URL strategy for media assets that works in local development and can switch to CDN/blob public URLs in production without code changes.

## Configuration
`backend-api/Spectra.Cms.Api/appsettings*.json`:

```json
"MediaStorage": {
  "RootPath": "media-uploads",
  "LocalRequestPath": "/media",
  "PublicBaseUrl": "/media",
  "CdnBaseUrl": "",
  "MaxFileSizeBytes": 10485760,
  "AllowedExtensions": [".png", ".jpg", ".jpeg", ".webp", ".svg", ".mp4", ".pdf"]
}
```

## URL Resolution Order
1. `CdnBaseUrl` (if non-empty)
2. `PublicBaseUrl`
3. `LocalRequestPath`

This resolution is now centralized in `MediaUrlStrategy` and reused by:
- upload URL generation (`MediaStorageService`)
- repository URL normalization (`CmsRepository`)

## Local Mode
- Keep `CdnBaseUrl` empty.
- Use `LocalRequestPath` as `/media`.
- API serves static files from `RootPath` at `LocalRequestPath`.

## CDN/Blob Public Mode
- Set `CdnBaseUrl` to your public edge URL (for example, `https://cdn.contoso.com/spectra-media`).
- Uploads still write to current `RootPath` in this phase, but returned/stored URLs resolve to the CDN base.
- This allows a safe transition toward external blob-backed delivery while preserving current upload flow.

## Notes
- Existing absolute media URLs are preserved as-is.
- Relative media URLs are normalized using the same strategy everywhere.
