# Phase Two - Functional Design Document

## 1. Executive Summary

Phase Two adds a normalization layer on top of the Phase One parser so the app can turn a validated raw scan into a reusable semantic index. The simplest adequate design is a pure domain module that takes the parsed raw scan, emits a normalized `AppIndex`, and keeps all counts, file summaries, and flow flattening logic in one place. This keeps later selector and UI phases from duplicating traversal rules and satisfies AC-001, AC-002, AC-003, AC-004, and AC-005.

## 2. Requirements & Assumptions

- Functional requirements:
  - FR-001 / AC-001 require canonical normalized source and sink metadata entities.
  - FR-002 / AC-002 require stable occurrence entities for `processing`, `sinkProcessing`, and `collections`.
  - FR-003 / AC-003 require flattening `dataFlow` into reusable flow paths and ordered flow steps.
  - FR-004 / AC-004 require file summaries, module extraction, and foundational counts derived from the normalized graph.
  - FR-005 / AC-005 require a single normalized index as the downstream contract.
- Non-functional requirements:
  - normalization must stay client-side and in memory
  - parse-once and normalize-once behavior should remain intact
  - null and missing values must remain conservative and non-misleading
  - tests should target domain correctness rather than UI behavior
- Assumptions:
  - Phase One parsed raw scan output is the only input boundary to normalization
  - the normalized entity shapes in `docs/spec.md` are the intended design target
  - `dataFlow` may contain irregular nested structures, so the flattener should be permissive and best-effort rather than rigidly schema-driven

## 3. Repository Context Summary

- What we know:
  - the repository already has parser, schema, and warning modules under `src/domain/privado/`
  - the app currently shows parsed raw scan status in `App.tsx`
  - the repository prefers lower-level unit tests and keeps domain rules out of React components
  - the static `file://` runtime requirement is already working and must not regress
- Unknowns to confirm:
  - the exact full shape variation of real `dataFlow` records beyond the high-level spec
  - whether endpoint values in `collections` require additional extraction beyond the direct field currently assumed

## 4. Proposed Design

### 4.1 Component Roles & Interactions

- `src/domain/privado/normalizePrivadoScan.ts`
  - owns normalization from raw parsed scan to normalized `AppIndex`
- `src/domain/privado/types.ts`
  - declares normalized entity types and index shapes used by later phases
- `src/domain/privado/normalizePrivadoScan.test.ts`
  - verifies taxonomy, occurrence, flow flattening, and file-summary derivation
- `src/App.tsx`
  - invokes normalization only after a successful Phase One parse
  - renders a small normalization summary or explicit normalization failure state

### 4.2 State & Data Flow

1. Phase One parser returns a successful raw scan result.
2. Phase Two normalizer receives the validated raw scan.
3. Taxonomy entities are normalized first for source and sink metadata.
4. Occurrence entities are generated for source hits, sink hits, and endpoint mappings.
5. `dataFlow` is recursively traversed and flattened into flow paths and ordered flow steps.
6. File summaries and cross-entity counts are derived from the normalized graph.
7. The app stores the resulting `AppIndex` alongside the parse result for later phases.

### 4.3 Lifecycle & Ownership

- The normalization module owns all interpretation rules between raw scan sections and normalized entities.
- React components must consume the normalized index rather than recomputing transformations.
- The app should normalize once per successful file load and discard the prior normalized index when a new file is selected.
- File summaries and counts should be derived during normalization, not recomputed by screen code later.

### 4.4 Alternatives Considered

- Screen-by-screen normalization on demand
  - rejected because it duplicates logic and breaks the Phase Two goal of a single trusted semantic layer
- Aggressive strict schema for `dataFlow`
  - rejected because the spec and existing assumptions indicate irregular or evolving flow structures
- Deferring file summaries to Phase Three selectors
  - rejected because file-level aggregation is part of the normalized graph contract itself and should not be rederived inconsistently

## 5. Interfaces

- Normalization entrypoint:
  - input: validated `PrivadoScan`
  - output: normalized `AppIndex`
- Failure contract:
  - normalization should avoid throwing on expected null or partial data
  - truly unexpected shape handling should degrade conservatively to empty derived structures where possible
- Downstream contract:
  - later phases read source types, sink types, occurrences, flow entities, and file summaries from the normalized index only

## 6. Data Model & Storage

- Add normalized types matching the spec:
  - `SourceType`
  - `SinkType`
  - `EvidenceRef`
  - `SourceOccurrence`
  - `SinkOccurrence`
  - `EndpointOccurrence`
  - `FlowStep`
  - `FlowPath`
  - `FileSummary`
  - `AppIndex`
- Stable generated IDs:
  - occurrence IDs based on deterministic prefixes plus positional indices
  - flow path IDs based on sink-type bucket plus encountered position
  - flow step IDs derived from parent path ID plus order
- Storage:
  - browser memory only
  - no persistence added in this phase

## 7. Consistency & Transactions

Normalization is a single in-memory derivation step. The app should either produce one complete normalized index from the current raw scan or retain no normalized index for that load attempt.

## 8. Caching Strategy

N/A beyond retaining the latest normalized index in memory. This phase should normalize only when a new valid scan is loaded.

## 9. Performance & Scalability Posture

- single-pass normalization over the raw scan sections where feasible
- recursive `dataFlow` traversal designed to avoid repeated re-flattening later
- derived counts and file summaries computed during normalization rather than lazily per screen
- current data sizes remain small enough for straightforward client-side processing

## 10. Failure Modes & Resilience

- missing optional labels
  - preserve nulls or derive display fallback only where explicitly allowed
- absent occurrence sections
  - normalize to empty collections rather than throwing
- irregular flow nesting
  - traverse permissively, produce best-effort path and step entities, and avoid crashing the app
- files without recognizable module prefixes
  - module extraction falls back to `null`

## 11. Observability

Repository telemetry is disabled. Observability for this phase is limited to explicit normalization success/failure states in the app and deterministic unit-test coverage of normalization rules.

## 12. Security & Privacy

- normalization remains client-side
- no scan data is transmitted externally
- evidence excerpts, samples, and file references are preserved directly from the raw scan whenever available
- fallback labels should not rewrite or hide missing raw metadata

## 13. Testing Strategy

- unit tests for taxonomy normalization
- unit tests for occurrence normalization
- unit tests for flow-path and flow-step flattening
- unit tests for file summaries and count derivation
- repository verification via `npm test`, `npm run typecheck`, and `npm run build`

## 14. Backwards Compatibility

Internally, this phase extends Phase One without breaking it: the raw parse result still exists, and normalization is layered on top. No external interface compatibility issues exist because the app is not yet exposing a stable public API.

## 15. Risks & Mitigations

- flow flattening misses real-world variants: make the traversal tolerant and cover representative nested cases in tests
- generated IDs become unstable between phases: centralize ID generation in the normalizer and document its deterministic rules
- temporary app integration starts depending on raw scan details again: have `App.tsx` read only normalized summaries once normalization succeeds

## 16. Open Questions & Follow-ups

- Should later phases keep both raw and normalized data in state, or wrap them in one higher-level loaded-scan object?
- Will Phase Three need additional normalization-time reverse indexes, or should those remain selector concerns?

## 17. References

- `docs/exec-plans/current/phase-two/prd.md`
- `docs/exec-plans/current/phase-two/requirements.yml`
- `docs/spec.md`
- `docs/plan.md`
- `ARCHITECTURE.md`
