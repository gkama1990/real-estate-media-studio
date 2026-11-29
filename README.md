# Real Estate Media Studio

An open-source, local-first media workspace for real-estate photography and video production.

## Product principles
- Shared product with online web and Windows desktop clients.
- Local-first: source media stays on the device by default.
- Explicit, selective cloud sync; no property media uploads without user action.
- Automatic workflows with manual creative controls.
- Review licenses for codecs, fonts, music, stock assets and AI models before distribution.

## Monorepo
- `apps/web`: Next.js online application
- `apps/desktop`: Tauri 2 + React/Vite Windows shell
- `packages/core`: shared domain types and project logic
- `packages/render`: rendering contracts and FFmpeg integration boundary

## Requirements
Node.js 22+, pnpm 10+, Rust stable (desktop), FFmpeg installed locally for rendering (not bundled).

## Getting started
```bash
corepack enable
pnpm install
pnpm dev:web
```

The first MVP foundation stores project metadata in browser IndexedDB. Durable media-file management, desktop SQLite/filesystem adapters, actual FFmpeg rendering and cloud sync are not implemented yet.

## Roadmap
1. Local-first property projects and batch photo intake.
2. Photo sorting and reusable templates.
3. Automatic slideshow video generation through FFmpeg.
4. Manual timeline, captions, music and voice-over.
5. Windows filesystem/SQLite adapters.
6. Selective, resumable cloud sync with conflict handling.
7. Optional AI workflows with model license checks.

## License
MIT for original application code. Third-party dependencies and assets retain their own licenses. FFmpeg distribution and codec licensing must be reviewed for each release.
