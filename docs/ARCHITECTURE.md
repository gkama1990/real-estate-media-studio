# Architecture

## Goals
1. Local-first and useful without an account or network.
2. Shared domain models across browser and Windows clients.
3. Keep media bytes out of the metadata database.
4. Explicit, resumable and conflict-aware cloud sync.
5. Rendering behind an adapter: local FFmpeg or managed online worker.

## Runtime boundaries
- `apps/web`: Next.js UI and future online API routes.
- `apps/desktop`: Tauri 2 shell; native commands will expose filesystem, SQLite, FFmpeg discovery and secure key storage.
- `packages/core`: platform-neutral types, validation and project operations.
- `packages/render`: render request schema and platform adapter contract.

## Local data
SQLite will store project/asset metadata, presets, render jobs and sync queue entries. Original media bytes live in project folders. The web MVP currently stores metadata in IndexedDB only; it is not a durable cross-device media store.

## Cloud sync
Projects and assets use stable UUIDs. An outbox will track idempotency keys, checksums, content versions, retries and errors. Uploads are user-initiated. Conflicts become visible resolution tasks; newer source files are never silently overwritten.

## Rendering
Rendering requests are declarative. The local adapter invokes installed FFmpeg; the online adapter enqueues work to a dedicated worker. The initial MVP defines only the contract; it does not render video.

## Security
- No property media uploads without explicit action.
- Never store credentials in project JSON or source control.
- Validate file type, size and metadata.
- Sanitize filenames and FFmpeg arguments.
- Review licenses for FFmpeg builds, codecs, fonts, music, stock assets and AI models.
