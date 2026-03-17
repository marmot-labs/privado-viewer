# Phase Three - Delivery Plan

Scope and reference artifacts:
- PRD: `docs/exec-plans/current/phase-three/prd.md`
- FDD: `docs/exec-plans/current/phase-three/fdd.md`

## Scope

Implement the shared query, search, and state foundation described by the Phase Three PRD and FDD: shared `QueryState`, reusable selectors over the normalized index, ranked global search, URL and local-storage persistence, and a temporary app integration surface that exercises the shared contract without starting the full screen shell. This plan covers AC-001, AC-002, AC-003, AC-004, and AC-005.

## Clarifications & Default Assumptions

- The work item will be implemented as one execution phase because the state, selectors, and persistence contracts are tightly coupled.
- The current `App.tsx` will remain the temporary integration surface for Phase Three.
- Saved selected-item state will store stable IDs plus record-type context to support future detail-drawer work.
- Search and selector modules should remain pure and UI-independent even if the temporary UI is narrow.

## Phase 1: Shared Query, Search, and Persistence Layer

- Goal: Implement the full shared query/search/state contract and verify it through unit tests plus temporary app integration.
- Tasks:
  - [ ] Add shared app-state and query-state types plus default values matching the product spec for FR-001 and FR-005. References: AC-001 AC-005.
  - [ ] Implement reusable selectors over the normalized index for source, sink, endpoint, module, file, record-type, and boolean flow filters. References: AC-002.
  - [ ] Implement ranked global search with matched-field reporting over the normalized index. References: AC-003.
  - [ ] Implement URL query-parameter and local-storage serialization and hydration for shared view state. References: AC-004.
  - [ ] Integrate the shared state into the current app with a temporary control surface that demonstrates filters, search, selection, and persistence. References: AC-001 AC-003 AC-004 AC-005.
  - [ ] Add unit tests covering selectors, search ranking, and persistence round trips. References: AC-002 AC-003 AC-004.
- Testing Tasks:
  - [ ] Run shared-state unit tests and repository verification gates.
  - Command(s): `npm test`, `npm run typecheck`, `npm run build`
- Definition of Done:
  - shared `QueryState` and app-state contracts exist
  - selectors and search operate over the normalized index only
  - URL and local-storage round trips preserve state meaning
  - temporary app integration demonstrates the shared contract clearly
  - automated tests cover selector, search, and persistence behavior
- Gate:
  - all tests and verification commands pass
  - work-item validation passes
  - code review round completed because repository review is enabled
- Dependencies:
  - Phase Two normalized index is already implemented
  - `prd.md`, `fdd.md`, and `requirements.yml` are present and valid
- Parallelizable Work:
  - query-state type design and selector/search test fixture design can proceed in parallel before the app integration is wired

## Parallelization Notes

- Lock the query-state and persistence shape first because selectors, search, and app integration all depend on it.
- Once the shared contract is fixed, selector implementation and persistence helpers can proceed independently and then be joined in the app-state wiring.

## Phase Gate Summary

- Gate A: shared query-state, selector, and search behavior implemented with unit coverage for AC-001 through AC-004
- Gate B: `npm test`, `npm run typecheck`, `npm run build`, review, and work-item validation all pass with reusable shared-state integration satisfying AC-005
