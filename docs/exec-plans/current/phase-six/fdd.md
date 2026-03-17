# Phase Six - Functional Design Document

## 1. Executive Summary

Phase Six delivers the real Findings screen and the remaining shared refinements needed to make the six-screen product coherent. The simplest adequate design is to add a pure findings projection layer over normalized evidence records, wire a real Findings screen to that projection, extend export serializers to handle findings rows, and enrich shared selection-detail resolution for evidence records. A small reusable empty-state pattern should handle the final messaging cleanup. This design satisfies AC-001 through AC-005 without reopening the broader architecture.

## 2. Requirements & Assumptions

- Functional requirements:
  - FR-001 / AC-001 require a unified findings projection and screen across the five evidence record types.
  - FR-002 / AC-002 require record-type filtering and matched-field visibility for search-driven results.
  - FR-003 / AC-003 require findings-specific CSV and JSON export.
  - FR-004 / AC-004 require stronger drawer detail for evidence records.
  - FR-005 / AC-005 require clearer empty-state messaging and final-screen coherence.
- Non-functional requirements:
  - preserve `file://` compatibility
  - keep findings derivation and drawer enrichment in pure helpers
  - preserve existing static build output and Phase Five behavior
  - avoid unnecessary heavy list infrastructure unless performance requires it
- Assumptions:
  - one strongest match reason per finding row is enough for the initial implementation
  - `recordTypes` in shared query state can back Findings filtering without a new state model
  - the current shell and screen composition can host Findings without structural refactor

## 3. Repository Context Summary

- What we know:
  - the Findings screen is still scaffold-only
  - the app already has screen projection modules for the Phase Five screens
  - query state already includes `recordTypes`, but current screen logic does not use it meaningfully
  - the export layer already supports screen-aware CSV and JSON generation
  - selection-detail resolution is centralized in `src/state/selectionDetails.ts`
- Unknowns to confirm:
  - whether the current global search helper should be extended or whether Findings should use its own matching utility over evidence rows
  - how much empty-state abstraction is useful before it becomes unnecessary ceremony

## 4. Proposed Design

### 4.1 Module Responsibilities

- `src/domain/screens/findings.ts`
  - build the unified findings projection from normalized evidence records
  - apply record-type filters, shared query filters, and search matching
  - expose strongest matched field per row when search text is active
- `src/domain/export/serializers.ts`
  - extend CSV and JSON export support for findings rows
- `src/state/selectionDetails.ts`
  - add stronger related-context lines for evidence records and path-linked items
- `src/components/EmptyState.tsx`
  - provide a small reusable empty-state panel for filtered-out versus absent-data messaging
- `src/screens/FindingsScreen.tsx`
  - render the real findings browser, record-type filter UI, export actions, and empty states
- `src/screens/renderScreen.tsx` and `src/App.tsx`
  - wire findings projection, record-type filter updates, export dispatch, and selection behavior

### 4.2 Findings Projection Model

- Row shape should include:
  - stable id
  - record type
  - source id when applicable
  - sink id when applicable
  - endpoint string when applicable
  - file path
  - line
  - module
  - sample or excerpt summary
  - matched field or `null`
- Included record types:
  - source occurrence
  - sink occurrence
  - endpoint occurrence
  - flow path
  - flow step
- Matching behavior:
  - if no search text is present, matched field is `null`
  - if search text is present, only rows with a hit remain and the best matching field is recorded

### 4.3 Filtering and Search Flow

1. Start from all normalized evidence records.
2. Apply shared query filters relevant to each record type.
3. Apply `recordTypes` filtering from shared state.
4. Apply search matching over identifiers, endpoint text, file path, sample, and excerpt as relevant.
5. Sort findings into a stable, scan-friendly order.

### 4.4 Empty-State Design

- If a scan lacks any evidence records of the requested kinds, show a “data not present in this scan” message.
- If the scan has evidence but the current filters remove all rows, show a “no findings match the current filters” message.
- Findings should reuse the same empty-state presentation for both cases with different copy.

### 4.5 Alternatives Considered

- Reuse `searchIndex` directly as the Findings data source
  - rejected because it does not cover all required evidence record types and is optimized for top global search hits, not a browsable evidence grid
- Add a dedicated client-side store for findings state
  - rejected because shared query state is already sufficient
- Delay drawer enrichment to a later hardening phase
  - rejected because the final screen depends on strong evidence inspection to feel complete

## 5. Interfaces

- Findings projection:
  - input: normalized index and current query state
  - output: findings rows plus empty-state metadata
- Findings export:
  - input: findings projection
  - output: CSV text or JSON text
- Empty state:
  - input: title and body copy
  - output: reusable panel

## 6. Data Model & Storage

- Add only projection-layer types for findings rows and empty-state metadata.
- Reuse existing `recordTypes` and shared persisted query state.
- No new persistence layer is introduced.

## 7. Consistency & Transactions

The Findings result set, export payload, and selected drawer item must all reflect the same shared-state snapshot. Record-type filter changes should update the screen immediately and persist through the existing URL/local-storage mechanism via shared query state.

## 8. Caching Strategy

No special caching layer is needed. Findings derivation can work from the in-memory normalized index on demand. If matching logic is shared between search helpers and findings, it should be extracted as a pure utility rather than cached.

## 9. Performance & Scalability Posture

- build findings rows from normalized entities only
- filter before expensive string matching where possible
- avoid rendering excessive secondary detail per row
- defer virtualization unless manual testing shows clear need

## 10. Failure Modes & Resilience

- no evidence records in the scan
  - Findings should show explicit absence messaging
- overly restrictive filters
  - Findings should show filtered-out messaging and preserve controls
- selected finding no longer present after filter changes
  - selection should safely clear or degrade to no drawer
- missing optional evidence fields
  - rows should show unknown or blank values without implying certainty

## 11. Observability

Telemetry remains disabled. Verification for this phase is test-command driven plus manual walkthrough of findings behavior and empty states.

## 12. Security & Privacy

- all findings data remains local to the browser
- findings export uses the same client-side download mechanism as prior screens
- no evidence payloads are added to the URL beyond existing shared query state

## 13. Testing Strategy

- add or update pure tests for:
  - findings projection row generation
  - matched-field derivation
  - record-type filtering
  - findings CSV and JSON export shaping
  - enriched selection-detail resolution where logic changes
- keep all existing tests green
- verify:
  - `npm test`
  - `npm run typecheck`
  - `npm run build`

## 14. Backwards Compatibility

This phase should preserve the existing shell, shared state persistence, and Phase Five screen behavior while replacing the final Findings scaffold with a real implementation.

## 15. Risks & Mitigations

- findings filtering semantics drift from other screens
  - reuse shared query fields and shared filter helpers wherever possible
- stronger detail lines become misleading when data is missing
  - only emit explicit related-context lines when derivable from normalized records
- export logic diverges from visible findings rows
  - export directly from the findings projection used by the screen

## 16. Open Questions & Follow-ups

- Should future hardening add pagination or virtualization if real scans exceed the current comfortable range?
- Should the global shell eventually surface findings-specific saved views, or is the shared persistence model already sufficient?

## 17. References

- `docs/exec-plans/current/phase-six/prd.md`
- `docs/exec-plans/current/phase-six/requirements.yml`
- `docs/spec.md`
- `docs/plan.md`
- `ARCHITECTURE.md`
