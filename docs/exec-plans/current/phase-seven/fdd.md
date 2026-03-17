# Phase Seven - Functional Design Document

## 1. Executive Summary

Phase Seven hardens the completed product for routine local and hosted use. The simplest adequate design is to add conservative validation to persistence hydration, measure parse and normalize durations in `App.tsx`, surface those timings through the existing status panels, clear stale selections when they no longer resolve against the current scan, and update operations docs with a concrete regression checklist. This design satisfies AC-001 through AC-005 without expanding feature scope.

## 2. Requirements & Assumptions

- Functional requirements:
  - FR-001 / AC-001 require conservative persisted-state restoration.
  - FR-002 / AC-002 require visible parse and normalize timing.
  - FR-003 / AC-003 require stronger degraded-state behavior and production-facing copy.
  - FR-004 / AC-004 require release-readiness documentation.
  - FR-005 / AC-005 require all final verification gates to remain green.
- Assumptions:
  - the supported persistence target is view state only, not file contents
  - browser-local timing is sufficient for this phase
  - documentation changes should stay in current repo docs rather than introducing a separate release manual

## 3. Repository Context Summary

- What we know:
  - current hydration validates screen ids and selected item types but not the overall selected item coherence against the loaded index
  - parse and normalize are performed in `App.tsx` but their timings are not surfaced
  - shell and load-status panels already exist and can host lightweight release-readiness information
  - `docs/OPERATIONS.md` already describes local and static-hosting expectations at a high level
- Unknowns to confirm:
  - whether stale selected items are best cleared immediately after index load or only when the drawer is opened

## 4. Proposed Design

### 4.1 Modules and Responsibilities

- `src/domain/query/persistence.ts`
  - add stricter hydration and normalization helpers for persisted query and selected-item state
- `src/state/appState.ts`
  - add a helper to clear unsupported or stale selected items once a scan is loaded
- `src/App.tsx`
  - measure parse and normalize timing
  - store timing state for the last successful load
  - clear stale selections after successful load or major state transitions
  - improve load-status and shell-status copy
- `docs/OPERATIONS.md`
  - add concise regression and hosting guidance grounded in the current app

### 4.2 Persistence Hardening

- Continue allowing supported screens, query fields, and selected-item types only.
- Normalize persisted arrays through supported-value filtering where appropriate.
- When an index is loaded, clear `selectedItem` if it no longer resolves to a supported entity in the current scan.
- Preserve valid query state even when selection is cleared.

### 4.3 Timing Instrumentation

- Measure parse duration around `parsePrivadoFile`.
- Measure normalize duration around `normalizePrivadoScan`.
- Surface timings only for successful loads.
- Keep timing state browser-local and ephemeral.

### 4.4 Degraded-State Behavior

- Improve the “no file loaded” and normalization-failure copy to be less scaffolding-oriented.
- If stale selection is dropped after load, the shell status should simply reflect `none` rather than a misleading id.
- Existing empty states remain, but copy should better distinguish application failure from absent data.

### 4.5 Alternatives Considered

- Persist file contents to re-open scans automatically
  - rejected because it expands privacy scope and is unnecessary for release-readiness
- Add a dedicated performance panel
  - rejected because the timing needs are lightweight and fit existing status surfaces

## 5. Interfaces

- Hydration helper interface:
  - input: persisted JSON or URL params
  - output: safe `AppViewState`
- Selection validation interface:
  - input: normalized index and selected item ref
  - output: same selected item or `null`
- Timing interface:
  - input: parse and normalize lifecycle points
  - output: durations in milliseconds

## 6. Data Model & Storage

- Add a small load-timing type in `App.tsx` or a lightweight state helper.
- No new persistence store is introduced.
- Existing URL and local-storage persistence remain the only persisted state mechanisms.

## 7. Consistency & Transactions

On successful file load, the app should commit one coherent state update sequence: parsed result, normalized index, timing summary, and selection validation against the new index.

## 8. Caching Strategy

No new caching layer is required.

## 9. Performance & Scalability Posture

- timing instrumentation should have negligible overhead
- keep parse and normalize as one-time per-load operations
- do not introduce repeated validation passes during steady-state rendering

## 10. Failure Modes & Resilience

- corrupt local-storage payload
  - hydrate safely to defaults
- unsupported selected item from a persisted URL
  - drop selection and keep other view state
- parse succeeds but normalize fails
  - show explicit failure copy and do not surface misleading timings

## 11. Observability

This phase adds lightweight local timing visibility only. No telemetry provider or remote instrumentation is introduced.

## 12. Security & Privacy

- do not store file contents in persistence
- keep instrumentation local only
- preserve current static-hosted privacy posture

## 13. Testing Strategy

- add or update lower-level tests for persistence hardening and selected-item validation
- keep all existing suites green
- verify:
  - `npm test`
  - `npm run typecheck`
  - `npm run build`

## 14. Backwards Compatibility

Valid existing persisted URLs and local-storage state should continue to hydrate. Only unsupported or stale values should be cleared.

## 15. Risks & Mitigations

- stale-selection validation accidentally clears valid selections
  - implement explicit selected-item existence checks per supported type
- timing state leaks into error states confusingly
  - only show timings for successful loads

## 16. Open Questions & Follow-ups

- If future hosted usage needs more formal diagnostics, should timing move into optional telemetry later?

## 17. References

- `docs/exec-plans/current/phase-seven/prd.md`
- `docs/exec-plans/current/phase-seven/requirements.yml`
- `docs/plan.md`
- `docs/OPERATIONS.md`
- `ARCHITECTURE.md`
