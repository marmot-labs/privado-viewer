# Phase Three - Functional Design Document

## 1. Executive Summary

Phase Three adds the shared query, search, and persistence layer over the Phase Two normalized index. The simplest adequate design is to keep selectors, search ranking, and query-state serialization in pure domain/state modules, then expose a small app-state integration surface in React. This avoids coupling the logic to any one screen and creates the contract that Phase Four and later feature screens will consume. This design satisfies AC-001, AC-002, AC-003, AC-004, and AC-005.

## 2. Requirements & Assumptions

- Functional requirements:
  - FR-001 / AC-001 require a single shared query-state object matching the spec.
  - FR-002 / AC-002 require reusable selectors over the normalized index.
  - FR-003 / AC-003 require ranked global search with matched-field reporting.
  - FR-004 / AC-004 require URL and local-storage serialization and restoration of shared view state.
  - FR-005 / AC-005 require a reusable state contract for later screens.
- Non-functional requirements:
  - logic must remain client-side and in memory
  - selectors and serialization must be deterministic and testable
  - React components should remain thin consumers of the shared state layer
  - `file://` runtime compatibility must remain intact
- Assumptions:
  - the Phase Two normalized index is the only selector input boundary
  - the spec-defined `QueryState` fields are sufficient for Phase Three
  - selected-item persistence should store stable IDs plus enough context for later screen routing

## 3. Repository Context Summary

- What we know:
  - parsing and normalization now live in `src/domain/privado/`
  - the app currently exposes a temporary normalization summary UI
  - the repository favors lower-level unit testing for domain and state behavior
  - later phases depend on one shared query contract rather than screen-local filtering
- Unknowns to confirm:
  - the exact future screen routing shape in Phase Four
  - whether local-storage persistence should be loaded eagerly at app boot or only after a scan is present

## 4. Proposed Design

### 4.1 Component Roles & Interactions

- `src/domain/query/queryState.ts`
  - defines the shared query-state type and defaults
- `src/domain/query/selectors.ts`
  - implements reusable filtering and summary selectors over `AppIndex`
- `src/domain/query/search.ts`
  - implements global search ranking and matched-field reporting
- `src/domain/query/persistence.ts`
  - serializes and restores state to URL query parameters and local storage
- `src/state/appState.ts`
  - combines current screen, query state, selection, and persistence behavior into a reusable state contract
- `src/App.tsx`
  - exercises the shared state via a temporary debug-style integration surface until the real shell arrives

### 4.2 State & Data Flow

1. A normalized index is present from Phase Two.
2. Shared app state is initialized with default screen, filters, and selection.
3. URL and local-storage hydration restore prior state when possible.
4. Query-state changes drive selector output and search results.
5. The app serializes updated state back to URL and local storage.
6. Later phases consume the same contract for screen-specific rendering.

### 4.3 Lifecycle & Ownership

- Query-state defaults and serialization rules are owned by the state/domain layer.
- Selectors and search are pure functions over `AppIndex` and `QueryState`.
- React owns only the wiring between user interaction and the shared state contract.
- Persistence should not run until a browser environment is available, but it must stay lightweight enough for the static app.

### 4.4 Alternatives Considered

- Put filtering and search inside each future screen
  - rejected because it duplicates logic and undermines the shared-query model defined in the spec
- Put persistence directly in React handlers
  - rejected because it scatters serialization rules and makes round-trip behavior harder to verify
- Defer global search until the visual shell exists
  - rejected because the search ranking and match semantics are foundational domain behavior, not pure presentation

## 5. Interfaces

- Query-state interface:
  - input/output: plain serializable query object
- Selector interface:
  - input: `AppIndex`, `QueryState`
  - output: filtered entity lists and summary counts
- Search interface:
  - input: `AppIndex`, search text
  - output: ranked result list with matched field metadata
- Persistence interface:
  - input: shared app-state snapshot
  - output: URL params string and local-storage payload

## 6. Data Model & Storage

- Add shared state types:
  - `QueryState`
  - `ScreenId`
  - `SelectedItemRef`
  - `AppViewState`
- Storage:
  - browser memory for active state
  - URL query parameters for shareable state
  - local storage for restoration of prior context
- No backend storage or server synchronization

## 7. Consistency & Transactions

Shared app-state updates should be treated as atomic per interaction: the in-memory state, URL serialization target, and local-storage snapshot should represent the same query meaning after an update.

## 8. Caching Strategy

N/A beyond retaining current derived selector results in memory as needed. This phase should avoid recomputing expensive searches unnecessarily, but premature caching is not required if pure selectors stay fast on current scan sizes.

## 9. Performance & Scalability Posture

- selectors should operate over the already normalized index
- search ranking should follow a deterministic order without repeated raw-scan traversal
- query-state serialization should stay small and string-safe for URLs
- current target data volume remains small enough for direct client-side filtering

## 10. Failure Modes & Resilience

- malformed persisted state
  - ignore invalid fields and fall back to defaults
- stale selected item after a new scan load
  - clear or degrade selection safely instead of leaving broken references
- unknown filter values in the URL
  - coerce to supported query-state defaults
- empty search results
  - return an empty result set without error

## 11. Observability

Telemetry is disabled. Observability for this phase is limited to deterministic unit tests for selectors, search, and persistence plus explicit temporary UI state display during development.

## 12. Security & Privacy

- all search, filtering, and persistence remain client-side
- local-storage persistence should store only the minimum state needed to restore investigations, not duplicate full scan contents
- URL serialization should avoid embedding bulky evidence payloads or sensitive raw excerpts

## 13. Testing Strategy

- unit tests for selector filtering and summary counts
- unit tests for search ranking and matched-field reporting
- unit tests for URL and local-storage serialization and hydration
- repository verification via `npm test`, `npm run typecheck`, and `npm run build`

## 14. Backwards Compatibility

Internally, this phase extends the existing temporary app integration without breaking the Phase One and Phase Two data contracts. No external API compatibility concerns exist yet.

## 15. Risks & Mitigations

- state shape churn before Phase Four shell work: keep the shared state minimal and aligned to the spec
- persistence stores too much UI detail: limit saved data to screen, filters, search, and stable selection references
- selector outputs become too screen-specific: keep selectors generic and domain-focused

## 16. Open Questions & Follow-ups

- Should later screens use one global selector module or smaller screen-oriented selector wrappers over a shared core?
- Should URL state prioritize readability or compactness once more filters are added?

## 17. References

- `docs/exec-plans/current/phase-three/prd.md`
- `docs/exec-plans/current/phase-three/requirements.yml`
- `docs/spec.md`
- `docs/plan.md`
- `ARCHITECTURE.md`
