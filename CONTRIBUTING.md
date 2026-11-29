# Contributing

- Use TypeScript strict mode for application code.
- Keep shared business logic in `packages/core`.
- Keep platform-specific filesystem and rendering work behind adapters.
- Add tests for persistence, sync conflict handling and render validation.
- Never commit property photos, customer data, credentials, API keys or generated exports.
- Check dependency and asset licenses before adding them to a distributable build.
