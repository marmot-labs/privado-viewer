# Testing

## Test Types

- Manual smoke verification for build output and major UI flows
- Type checking for compile-time safety
- Planned unit tests for non-UI logic:
  - schema validation
  - normalization
  - selectors
  - search ranking
  - export formatting
  - URL/local-storage query-state serialization

## Required Gates

- Current required gates:
  - `npm test`
  - `npm run typecheck`
  - `npm run build`

## Explicit Non-Goals

- No complex React component testing strategy
- No browser automation as a default workflow
- No snapshot-heavy UI tests

## Rationale

Most implementation risk is in correctly interpreting `privado.json` and projecting it into stable investigative views. Domain and selector tests will provide the most leverage for the least maintenance overhead.
