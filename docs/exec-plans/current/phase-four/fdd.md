# Phase Four - Functional Design Document

## 1. Executive Summary

Phase Four introduces the shell and reusable presentation framework that future feature screens will plug into. The simplest adequate design is to keep the existing domain and shared-state layers intact, then add a presentation-layer composition structure with `AppShell`, persistent global controls, reusable scaffold components, and a detail-drawer contract. This design satisfies AC-001, AC-002, AC-003, AC-004, and AC-005 while avoiding premature implementation of the final feature screens.

## 2. Requirements & Assumptions

- Functional requirements:
  - FR-001 / AC-001 require navigation targets for the six planned screens.
  - FR-002 / AC-002 require persistent shared global controls tied to the Phase Three query state.
  - FR-003 / AC-003 require reusable presentation primitives for future screens.
  - FR-004 / AC-004 require a reusable detail drawer scaffold driven by shared selection state.
  - FR-005 / AC-005 require the existing temporary UI to be rehoused inside the shell architecture.
- Non-functional requirements:
  - keep domain and shared-state logic unchanged as the source of truth
  - maintain `file://` compatibility
  - keep the shell extensible for future screen work
  - do not introduce UI-heavy testing infrastructure
- Assumptions:
  - the six screen ids already used in shared state are the correct shell route identifiers
  - placeholder screen content is acceptable in this phase as long as the shell interactions are real
  - the detail drawer should be structurally complete but content-light

## 3. Repository Context Summary

- What we know:
  - the repository already has parsing, normalization, and shared query state
  - the current app surface is still a temporary exercise view centered in `App.tsx`
  - the product spec expects a persistent shell plus reusable controls and a detail drawer
  - styling currently relies on Tailwind via CDN and should stay lightweight
- Unknowns to confirm:
  - whether the final design language will favor a sidebar or top-nav emphasis
  - how much placeholder content is useful before Phase Five begins

## 4. Proposed Design

### 4.1 Component Roles & Interactions

- `src/components/AppShell.tsx`
  - owns page-level shell layout, navigation, and common regions
- `src/components/GlobalSearch.tsx`
  - wraps shared search state and display entry
- `src/components/FilterBar.tsx`
  - wraps shared query filters in a reusable presentation component
- `src/components/DetailDrawer.tsx`
  - provides reusable detail drawer open/close frame and selection binding
- `src/screens/*`
  - placeholder and scaffold components for Overview, Data Types, Endpoints, Flow Explorer, Files, and Findings
- `src/App.tsx`
  - becomes a thin composition root that loads the scan, initializes shell state, and renders the shell

### 4.2 State & Data Flow

1. Phase Three shared app state remains the source of truth.
2. `AppShell` reads current screen, query state, search text, and selection state from the shared contract.
3. Global search and filter controls update shared state.
4. Screen placeholders and reusable panels consume derived selector data from the same shared state.
5. Detail drawer opens from selected-item state and closes by clearing that state.

### 4.3 Lifecycle & Ownership

- Shared state ownership remains outside the shell components.
- Shell and screen scaffold components own only presentation and interaction wiring.
- The detail drawer owns no business logic; it only reflects the current selection contract.
- The current temporary phase surface is decomposed into shell children instead of being maintained as one monolith.

### 4.4 Alternatives Considered

- Continue extending `App.tsx` directly
  - rejected because it keeps the presentation layer monolithic and works against the intended architecture
- Implement real final screen content now
  - rejected because that belongs to later phases and would blur the shell boundary
- Add a routing library immediately
  - rejected as unnecessary for the current static single-page state-driven screen model

## 5. Interfaces

- Shell interface:
  - input: shared app state and callbacks
  - output: composed application layout
- Global search/filter interface:
  - input: shared query state
  - output: query updates only
- Detail drawer interface:
  - input: selected-item reference and close callback
  - output: scaffolded drill-down container

## 6. Data Model & Storage

- No major new domain model is required.
- Presentation-layer props and screen scaffold types may be added as needed.
- Existing browser-memory, URL, and local-storage state mechanisms remain unchanged.

## 7. Consistency & Transactions

Shell interactions should continue to treat shared app-state updates atomically. Navigation, filters, search, and selection should all continue to represent one coherent app-state snapshot after each interaction.

## 8. Caching Strategy

N/A. The shell should continue using existing shared-state and selector behavior without introducing new caching concerns in this phase.

## 9. Performance & Scalability Posture

- the shell should compose existing selector outputs rather than recomputing raw transformations
- placeholder screens should remain lightweight
- the detail drawer should render only selected content
- current scan sizes remain suitable for this presentation-layer expansion

## 10. Failure Modes & Resilience

- no scan loaded
  - shell should present an empty or pre-load state gracefully
- selected item not found
  - detail drawer should degrade to a safe empty-state message
- unknown current screen
  - shell should fall back to a default screen scaffold
- narrow viewport
  - shell should preserve access to navigation, search, and filters without overlap or clipping

## 11. Observability

Telemetry is disabled. Observability for this phase is limited to explicit manual verification of shell behavior and keeping the existing unit-test suite green.

## 12. Security & Privacy

- shell work should not alter the client-side-only privacy posture
- global controls and detail drawer should avoid storing bulky evidence payloads in the URL
- selected-item state should continue to use stable references rather than copied evidence content

## 13. Testing Strategy

- preserve existing domain/state tests
- add lightweight non-UI helper tests only if the shell introduces new pure helper modules
- verify repository commands: `npm test`, `npm run typecheck`, `npm run build`
- manually verify navigation, shared controls, and detail drawer behavior

## 14. Backwards Compatibility

This phase is primarily a presentation refactor. It should preserve the Phase Three shared-state contract so future work builds on the same foundation rather than replacing it.

## 15. Risks & Mitigations

- shell refactor accidentally bypasses shared query state: keep all control wiring pointed at the Phase Three contract
- placeholder screens become permanent clutter: structure them as clear scaffolds that later phases can replace directly
- drawer state forks from search selection state: use one selected-item contract across both paths

## 16. Open Questions & Follow-ups

- Should the final app shell lean toward a workspace-like sidebar layout or a lighter top-nav layout once feature screens are fully populated?
- Should filter density be tuned in the shell or left mostly to the later screen content phases?

## 17. References

- `docs/exec-plans/current/phase-four/prd.md`
- `docs/exec-plans/current/phase-four/requirements.yml`
- `docs/spec.md`
- `docs/plan.md`
- `ARCHITECTURE.md`
