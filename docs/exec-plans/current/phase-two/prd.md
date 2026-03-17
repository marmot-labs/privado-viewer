# Phase Two - Product Requirements Document

## 1. Overview

Phase Two converts the validated raw scan payload from Phase One into the canonical normalized domain model described in `docs/spec.md`. The output of this phase is a reliable semantic index in memory, not a screen-complete user experience. The goal is to give all later UI and query work a single trusted source for source types, sink types, occurrences, endpoints, flow paths, flow steps, and file summaries.

## 2. Background & Problem Statement

Phase One established a stable ingestion boundary, but the raw scan structure is not suitable as a direct UI contract. The spec makes clear that taxonomy records, concrete evidence records, endpoints, and flow data live in separate sections with incomplete and nullable metadata. If screens query raw JSON directly, the codebase will accumulate duplicated transformation logic, inconsistent interpretations of the scan format, and brittle handling of null-heavy or irregular inputs. Phase Two is needed to normalize the raw scan once, preserve evidence fidelity, and provide later phases with reusable semantic entities and derived summaries.

## 3. Goals & Non-Goals

### Goals

- Transform the validated raw scan into the normalized entities described in the product spec.
- Build a canonical in-memory `AppIndex` or equivalent normalized index for downstream use.
- Flatten `dataFlow` into stable flow-path and flow-step entities.
- Derive foundational summary data such as counts, module extraction, file summaries, and display-name fallbacks.
- Handle null and missing values conservatively without inventing false certainty.

### Non-Goals

- Building global search or shared query-state infrastructure
- Implementing user-facing investigative screens
- Adding URL persistence or local-storage state restoration
- Adding CSV or JSON export
- Introducing backend storage or server-side preprocessing

## 4. Users & Use Cases

- Engineer building later UI phases: needs a stable normalized contract instead of ad hoc raw JSON traversal.
- Privacy reviewer using future screens: depends on source, sink, endpoint, and flow counts being derived consistently across the app.
- Developer debugging scan interpretation: needs a clear, inspectable mapping from raw sections into normalized entities and summaries.

## 5. UX / UI Requirements

- This phase may expose normalization results in a minimal development-facing summary UI if needed, but it does not need to deliver a production-grade screen.
- If normalization fails after a valid parse, the UI must surface that failure clearly and avoid pretending downstream data is available.
- Any temporary display of normalized counts or entity snapshots must remain evidence-oriented and clearly scoped as scaffolding for later phases.

## 6. Functional Requirements
Requirements are found in requirements.yml

## 7. Acceptance Criteria (Testable)
Requirements are found in requirements.yml

## 8. Non-Functional Requirements

- Raw scan parsing must not be repeated per screen; normalization should operate once on the parsed payload.
- The normalized model must remain entirely client-side and memory-resident.
- Null and missing fields must be preserved or represented conservatively rather than silently rewritten into misleading values.
- Automated verification should focus on normalization correctness, count derivation, and flow flattening logic.
- The implementation must preserve compatibility with the current static build and `file://` runtime.

## 9. Data, Interfaces & Dependencies

- Primary input interface: the successful Phase One parsed raw scan payload.
- Primary output interface: a normalized semantic index containing source types, sink types, source occurrences, sink occurrences, endpoint occurrences, flow paths, flow steps, file summaries, and probable sinks.
- Dependencies:
  - existing Phase One parser result contract
  - product data model in `docs/spec.md`
  - lower-level test coverage for normalization correctness
- Future downstream consumers:
  - Phase Three selectors and shared query state
  - later screen-level UI

## 10. Repository & Platform Considerations

- The repository already has a domain-level parsing boundary under `src/domain/privado/`.
- Phase Two should extend that domain boundary instead of pushing normalization logic into React components.
- The repo favors lightweight, lower-level unit tests over complex UI testing.
- The static two-file production output remains a hard constraint.
- The spec expects later screens to rely on canonical normalized entities and derived fields such as module extraction, file heat, path counts, and display fallbacks.

## 11. Feature Flagging, Rollout & Migration

No feature flags present in this work item

## 12. Telemetry & Success Metrics

N/A

## 13. Risks & Mitigations

- Raw flow structures are interpreted inconsistently: centralize all flattening and path-step creation in one normalization layer.
- Display-name fallback logic obscures missing data: only derive fallback labels when the spec explicitly allows it and keep raw nulls intact elsewhere.
- File summaries or counts drift from the entity graph: derive them from the normalized entities in one pass rather than recomputing screen by screen.
- Normalization becomes tightly coupled to current UI scaffolding: keep interfaces domain-first so Phase Three can consume them independently of the current `App.tsx`.

## 14. Open Questions & Assumptions

### Open Questions

- Should Phase Two expose the normalized index in the temporary UI directly, or is a smaller summary projection sufficient until the screen work begins?
- What exact stable ID scheme should be used for generated occurrences, flow paths, and flow steps so later phases can rely on them consistently?

### Assumptions

- Phase One’s parsed raw scan result is stable enough to use as the single input boundary.
- The normalized entity shapes in `docs/spec.md` are the intended source of truth for this phase.
- It is acceptable in this phase to stop at domain readiness without delivering end-user navigation screens.

## 15. QA Plan

- Automated validation:
  - unit tests for source and sink taxonomy normalization
  - unit tests for occurrence normalization
  - unit tests for flow-path and flow-step flattening
  - unit tests for file summary and count derivation
  - `npm test`
  - `npm run typecheck`
  - `npm run build`
- Manual validation:
  - load a representative scan and confirm normalized summary counts align with expected raw-section counts
  - confirm null-heavy records do not crash normalization
  - confirm the built static artifact still runs from disk after normalization code is integrated

## 16. Definition of Done

- [ ] PRD sections complete
- [ ] requirements.yml captured and valid
- [ ] validation passes
