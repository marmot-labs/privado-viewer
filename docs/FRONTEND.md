# Frontend

## UI Rules

- Keep the application a single-page React and TypeScript interface.
- Build around shared query state and reusable domain selectors instead of screen-local data transforms.
- Preserve incomplete or null data honestly. Prefer “data not present in this scan” over invented labels.
- Treat code excerpts from the scan as evidence and preserve them exactly as provided.
- Prioritize fast investigation flows:
  - global search
  - filter persistence
  - cross-linking between sources, sinks, endpoints, files, and flows
- Keep the build compatible with direct `file://` execution.
- Favor simple component composition over framework-heavy abstractions.

## Current Visual Direction

- Tailwind is currently loaded via CDN for speed of iteration.
- The first-pass scaffold uses utility classes directly in React components.
- Revisit local CSS generation only if styling complexity starts to justify added build complexity.

## Planned Major Screens

- Overview
- Data Types
- Endpoints
- Flow Explorer
- Files
- Findings
