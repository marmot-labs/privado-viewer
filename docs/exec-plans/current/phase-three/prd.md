# Phase Three - Product Requirements Document

## 1. Overview

Phase Three builds the reusable query, search, and shared application-state layer on top of the normalized semantic index from Phase Two. The outcome of this phase is not the full screen set. It is a stable shared state and selector foundation that later screens can use consistently for filtering, navigation, cross-linking, and saved investigative context.

## 2. Background & Problem Statement

Phase Two established a canonical normalized index, but the application still lacks a shared way to query that index, rank search results, preserve filters, or coordinate navigation state across screens. If later UI phases implement filtering and search independently inside each screen, the product will drift into inconsistent behavior and duplicated business logic. The spec already defines a shared `QueryState`, global search behavior, and saved-view expectations. Phase Three is needed to centralize those behaviors before the multi-screen UI is built.

## 3. Goals & Non-Goals

### Goals

- Implement the shared `QueryState` model described in the spec.
- Build reusable selector functions over the normalized index for common filtering, counting, and summary needs.
- Implement global search ranking and matched-field reporting across sources, sinks, endpoints, files, and evidence text.
- Add shared app-state handling for current screen, active filters, selected item, and detail-drawer context.
- Persist view state through URL query parameters and local storage so later screens can restore investigations consistently.

### Non-Goals

- Building the full visual shell for all screens
- Delivering the Overview, Data Types, Endpoints, Flow Explorer, Files, or Findings screens
- Implementing CSV or JSON export
- Adding browser automation or complex React component testing
- Introducing backend persistence or server-side search

## 4. Users & Use Cases

- Engineer navigating the future app: expects filters and selection state to behave consistently across screens.
- Privacy reviewer searching a loaded scan: needs a single global search that can find source ids, sink ids, endpoints, file paths, and excerpt text with predictable ranking.
- Developer implementing later screens: needs a reusable selector and app-state layer rather than screen-local data logic.

## 5. UX / UI Requirements

- This phase may expose a temporary shared-state and query summary view in the current app scaffold, but it does not need to deliver the full final UI.
- Global search behavior must reflect the ranking order defined in the product spec.
- The app must be able to restore shared filter and navigation context from URL query parameters and local storage.
- Temporary UI used to exercise the shared state should clearly show which filters are active and what matched in search results.

## 6. Functional Requirements
Requirements are found in requirements.yml

## 7. Acceptance Criteria (Testable)
Requirements are found in requirements.yml

## 8. Non-Functional Requirements

- The shared query and selector layer must consume the normalized index rather than raw scan sections.
- Search and filtering logic must remain client-side and memory-resident.
- Query-state serialization must be deterministic so URL and local-storage round trips are stable.
- Automated verification should focus on selectors, search ranking, and state serialization rather than UI-heavy interaction tests.
- The implementation must preserve compatibility with static hosting and `file://` runtime.

## 9. Data, Interfaces & Dependencies

- Primary input interface: the Phase Two normalized `AppIndex`.
- Primary output interfaces:
  - shared `QueryState`
  - selector and search results
  - serialized/restored view state
- Dependencies:
  - normalized entity graph from Phase Two
  - search ranking rules from `docs/spec.md`
  - current app integration surface in `App.tsx`
- Future downstream consumers:
  - Phase Four shell and reusable UI primitives
  - Phase Five and Six feature screens

## 10. Repository & Platform Considerations

- The repository already has domain-level parsing and normalization boundaries under `src/domain/privado/`.
- Phase Three should keep search and selector logic in lower layers rather than embedding it inside React components.
- The repository prefers unit tests for domain and state logic.
- The current static output and `file://` requirement remain hard constraints.
- The spec expects every primary screen to map cleanly onto the shared query model, so this phase is a product foundation rather than optional plumbing.

## 11. Feature Flagging, Rollout & Migration

No feature flags present in this work item

## 12. Telemetry & Success Metrics

N/A

## 13. Risks & Mitigations

- Search ranking becomes inconsistent across screens: centralize ranking logic in one search module and cover it with unit tests.
- URL and local-storage state drift from in-memory state: use one serialization contract for both persistence paths.
- Selectors become tightly coupled to temporary UI experiments: keep selectors pure and UI-independent.
- Query-state scope grows beyond the spec and becomes hard to reason about: implement the spec-defined primitive set first and defer screen-specific expansions.

## 14. Open Questions & Assumptions

### Open Questions

- Should the temporary Phase Three UI exercise one synthetic “screen” at a time, or show a multi-panel state debug view until Phase Four builds the real shell?
- Should selected-item persistence in this phase include only stable entity IDs, or also record-type context to support the future detail drawer?

### Assumptions

- Phase Two’s normalized index is stable enough to serve as the only selector input.
- The `QueryState` and search-ranking rules in `docs/spec.md` are the source of truth for this phase.
- It is acceptable for this phase to expose shared-state behavior through a minimal internal-facing UI instead of the final product screens.

## 15. QA Plan

- Automated validation:
  - unit tests for selector filtering
  - unit tests for search ranking and matched-field reporting
  - unit tests for query-state URL serialization and hydration
  - unit tests for local-storage persistence helpers
  - `npm test`
  - `npm run typecheck`
  - `npm run build`
- Manual validation:
  - load a representative scan and verify search results rank exact ids above looser text matches
  - apply filters and confirm they survive URL and local-storage round trips
  - confirm the built static artifact still runs from disk after shared-state wiring is integrated

## 16. Definition of Done

- [ ] PRD sections complete
- [ ] requirements.yml captured and valid
- [ ] validation passes
