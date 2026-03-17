# Phase One - Functional Design Document

## 1. Executive Summary

Phase One adds a small ingestion layer to the static React application so a locally selected `privado.json` file can be parsed, runtime-validated, classified into fatal errors or non-fatal warnings, and retained in app state for later phases. The simplest adequate design is to isolate this work into a domain-level parser module and a thin UI integration in the current app shell. This keeps product rules out of UI handlers and gives later normalization work a stable raw-scan contract to build on. This design satisfies AC-001, AC-002, AC-003, AC-004, and AC-005.

## 2. Requirements & Assumptions

- Functional requirements:
  - FR-001 / AC-001 require browser-based local file loading and raw parsed scan retention.
  - FR-002 / AC-002 require runtime validation that tolerates known nullable or optional fields.
  - FR-003 / AC-003 require a fatal error path for malformed JSON and unusable top-level structures.
  - FR-004 / AC-004 require structured warnings for partial but usable scans.
  - FR-005 / AC-005 require the whole flow to remain compatible with `file://`.
- Non-functional requirements:
  - all logic must remain client-side
  - no backend or remote upload assumptions
  - implementation should create a clean handoff to later normalization work
  - testing should focus on domain logic, not component-heavy UI tests
- Assumptions:
  - the current shape described in `docs/spec.md` is the primary supported scan format
  - top-level presence of the core scan sections is sufficient for Phase One acceptance, while deeper semantic correctness can wait for normalization work
  - a simple parsed-state status panel is adequate UI for this phase

## 3. Repository Context Summary

- What we know:
  - the repository is a static React + TypeScript SPA built with `esbuild`
  - the current app already has a file picker and local `file://`-safe build output
  - there is no backend runtime, no issue tracker, and no telemetry requirement
  - repository guidance favors domain-level correctness and lower-level unit testing
- Unknowns to confirm:
  - whether real-world scan variants contain required sections as empty arrays or omit them entirely
  - whether current Privado output includes additional top-level sections that should be preserved but ignored

## 4. Proposed Design

### 4.1 Component Roles & Interactions

- `src/domain/privado/parsePrivadoFile.ts`
  - owns JSON parsing, schema validation, warning derivation, and result shaping
- `src/domain/privado/schema.ts`
  - defines the runtime schema for the supported raw scan shape
- `src/domain/privado/warnings.ts`
  - derives non-fatal warnings from parsed raw data
- `src/App.tsx`
  - delegates file content handling to the parser module
  - renders success, error, and warning states from the parsed result
- test files under `src/domain/privado/*.test.ts`
  - validate parsing, required-key enforcement, warning generation, and nullable field tolerance

### 4.2 State & Data Flow

1. User selects a local JSON file from the browser.
2. UI reads the file text.
3. Parser attempts `JSON.parse`.
4. If JSON parsing fails, return a fatal result for AC-003.
5. If parsing succeeds, runtime schema validation checks the supported shape.
6. Missing required top-level structures return a fatal result for AC-003.
7. Optional-section gaps, unsupported sink types, empty flow groups, and null-heavy metadata generate warnings for AC-004.
8. Valid parsed raw data is returned to UI state for AC-001 and AC-002.
9. UI renders a simple summary and warning list while preserving `file://` compatibility for AC-005.

### 4.3 Lifecycle & Ownership

- The parser module owns the domain contract for Phase One.
- The UI owns only transient interaction state: selected file, last parse result, and display state.
- Parsed raw data remains in memory only and is not persisted in this phase.
- Warnings are derived once at parse time, not recalculated on every render.

### 4.4 Alternatives Considered

- Inline validation inside `App.tsx`
  - rejected because it mixes domain logic with UI flow and would make Phase Two normalization harder to build cleanly
- Hand-written validation without a schema library
  - possible, but less explicit and more error-prone for nullable and optional field handling
- Full normalization in this phase
  - rejected because the PRD scopes Phase One to ingestion and raw parsed-state establishment only

## 5. Interfaces

- Parse entrypoint:
  - input: raw file text
  - output: discriminated parse result containing either fatal error details or validated raw scan plus warnings
- UI integration:
  - file input handler calls parse entrypoint and stores returned state
- Test interface:
  - parser is pure and can be tested with fixture strings and fixture objects without DOM setup

## 6. Data Model & Storage

- Introduce a Phase One raw-scan type aligned with `docs/spec.md`
- Introduce a parse result model:
  - `ok`
  - `error`
  - warnings array
  - parsed raw scan when available
- Storage:
  - browser memory only
  - no local storage, backend persistence, or file mutation in this phase

## 7. Consistency & Transactions

No transactional behavior is required. Parse results are produced atomically per selected file: either fatal failure with no raw scan state, or success with parsed raw data plus any warnings.

## 8. Caching Strategy

N/A. This phase parses only on explicit file selection and stores only the latest result in memory.

## 9. Performance & Scalability Posture

- parse once per file selection
- derive warnings once per parse
- avoid repeated schema traversal in render code
- Phase One does not need optimization beyond straightforward single-pass parse and warning derivation

## 10. Failure Modes & Resilience

- malformed JSON
  - explicit fatal error with no parsed state
- missing required top-level keys or wrong collection types
  - explicit fatal error with missing-key context
- optional sections absent
  - warning-only degradation for AC-004
- unsupported sink types
  - warning-only degradation for AC-004
- null-heavy metadata
  - warning-only degradation to signal lower confidence without blocking the file

## 11. Observability

Repository telemetry is disabled. For this phase, observability is limited to explicit UI status states and developer-facing console visibility during local debugging.

## 12. Security & Privacy

- all file parsing remains client-side
- loaded scan contents are not transmitted anywhere
- raw excerpts and metadata are preserved exactly as supplied by the file
- fatal and warning messages should avoid exposing unnecessary transformed data

## 13. Testing Strategy

- unit tests for parser success and failure paths
- unit tests for nullable field tolerance to satisfy AC-002
- unit tests for warning generation to satisfy AC-004
- build and typecheck gates to protect static runtime compatibility
- manual disk-open verification for AC-005

## 14. Backwards Compatibility

N/A for external consumers. Internally, the parser result should be designed so later phases can extend it without breaking the simple UI status view added here.

## 15. Risks & Mitigations

- Schema is too strict for real scans: mark optional fields nullable and keep validation focused on structural requirements.
- Warning derivation becomes coupled to UI wording: keep warning generation structured in domain code and render copy in the UI layer.
- Build changes break local disk usage: keep bundling and file access patterns unchanged outside the new parser logic.

## 16. Open Questions & Follow-ups

- Should Phase Two reuse the Phase One warning model directly, or should warnings be split into parse warnings and normalization warnings?
- If a future sample fixture is added for development, should it live in test fixtures only or also in a development-only runtime path?

## 17. References

- `docs/exec-plans/current/phase-one/prd.md`
- `docs/exec-plans/current/phase-one/requirements.yml`
- `docs/spec.md`
- `docs/plan.md`
- `ARCHITECTURE.md`
