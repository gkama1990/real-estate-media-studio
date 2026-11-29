# AI Photo Workflow

The product supports four planned photo transformations:
- Enhance: exposure, white balance, sharpness and noise reduction.
- Declutter: remove selected unwanted objects while preserving fixed architectural elements.
- Virtual staging: add furniture/decor to an empty room.
- Renovation concept: generate a clearly labeled design concept, never represented as the current condition.

## Before/after integrity
- Original files are immutable.
- Every AI output is a separate version linked to its source asset.
- Keep provider/model, prompt, timestamp and user approval metadata.
- Show a side-by-side comparison and require user approval before export.
- For listings, label virtual staging and renovation concepts appropriately; do not misrepresent property condition.

## Provider integration
The `@rems/ai` package defines the provider contract only. No AI provider or paid API is connected yet. Credentials must remain server-side; never expose API keys in browser code.
