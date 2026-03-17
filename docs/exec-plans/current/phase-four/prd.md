# Phase Four - Product Requirements Document

## 1. Overview

Phase Four builds the reusable UI shell and core presentation primitives that later feature screens will compose. The goal is to move the app from an internal-facing state/debug surface to a navigable single-page application structure with consistent global controls, list/detail presentation patterns, and a shared detail drawer. This phase creates the visual and interaction framework for later investigative screens without yet delivering the full Phase Five feature set.

## 2. Background & Problem Statement

Phase Three established the shared query, search, and persistence foundation, but the application still lacks a proper shell, navigation model, and reusable presentation components. Without a shell layer, later screen work would either continue to accumulate inside the temporary `App.tsx` surface or reimplement core interaction patterns per screen. The product spec explicitly calls for a reusable app shell, global search, filter bar, screen navigation, and detail drawer. Phase Four is needed to create those stable presentation boundaries before the feature-specific screens are built.

## 3. Goals & Non-Goals

### Goals

- Implement an `AppShell` with navigation across the six primary screen destinations defined in the spec.
- Implement reusable `GlobalSearch`, `FilterBar`, and shared list/detail presentation primitives.
- Implement a reusable `DetailDrawer` scaffold for later entity and evidence drill-down.
- Move the temporary Phase Three exercise surface into a cleaner shell-based architecture.
- Preserve the shared query/search/persistence behavior from Phase Three while re-presenting it through stable UI boundaries.

### Non-Goals

- Delivering the full Overview, Data Types, Endpoints, Flow Explorer, Files, or Findings screens
- Implementing CSV or JSON export
- Completing final production styling for all future screens
- Adding browser automation or complex UI test infrastructure
- Introducing backend routing, persistence, or server rendering

## 4. Users & Use Cases

- Engineer using the app for exploratory analysis: expects clear navigation, stable global controls, and a predictable place to inspect details.
- Privacy reviewer moving between future screens: needs shared filters and search to remain visible and consistent as navigation expands.
- Developer implementing later screens: needs stable shell and component boundaries instead of extending a one-off temporary view.

## 5. UX / UI Requirements

- The application must expose persistent top-level navigation for the six planned screen destinations.
- A persistent global search control must remain available in the shell.
- Shared filter controls must be visually consistent and reusable across screens.
- Any row/card-level drill-down in this phase should open a reusable detail drawer scaffold instead of an ad hoc panel.
- The shell must work in both desktop and narrow/mobile layouts.
- Even before the final screen content exists, placeholder or scaffolded screens must make it clear which route the user is on and what will live there.

## 6. Functional Requirements
Requirements are found in requirements.yml

## 7. Acceptance Criteria (Testable)
Requirements are found in requirements.yml

## 8. Non-Functional Requirements

- The shell and reusable primitives must consume the Phase Three shared state rather than introducing competing local query logic.
- The implementation must preserve compatibility with static hosting and `file://` runtime.
- Automated verification should stay focused on lower-level state and domain logic; UI-heavy testing remains out of scope.
- The shell should be structured so later feature screens can be added with minimal rework.
- The app should remain responsive with the current data sizes and temporary scaffold content.

## 9. Data, Interfaces & Dependencies

- Primary input interfaces:
  - Phase Two normalized index
  - Phase Three shared app state and selectors
- Primary output interfaces:
  - shell-level navigation
  - reusable search and filter controls
  - detail drawer scaffold
  - screen placeholder and composition boundaries
- Dependencies:
  - shared query state and persistence from Phase Three
  - screen list and information architecture from `docs/spec.md`
  - current temporary UI surface in `App.tsx`
- Future downstream consumers:
  - Phase Five investigative screens
  - Phase Six findings screen and cross-cutting refinements

## 10. Repository & Platform Considerations

- The repository already has lower-level parsing, normalization, and shared-query foundations in place.
- Phase Four should primarily reorganize the presentation layer rather than reshaping the domain layer.
- The repo favors keeping business logic out of React components, so shell components should remain thin wrappers over shared state and selectors.
- The current build remains a single static page application with `dist/index.html` and `dist/app.js`.
- Tailwind is still CDN-provided, so the shell should stay compatible with the lightweight styling approach already in use.

## 11. Feature Flagging, Rollout & Migration

No feature flags present in this work item

## 12. Telemetry & Success Metrics

N/A

## 13. Risks & Mitigations

- Shell work drifts into feature-screen implementation: keep this phase focused on reusable layout, controls, and route scaffolding.
- Shared query behavior regresses during the UI refactor: preserve Phase Three selectors and persistence as the source of truth and avoid screen-local copies.
- Placeholder screens become misleading: label them clearly as scaffold destinations until the full content phases land.
- Detail-drawer scope expands into fully featured evidence views too early: implement only the shared scaffold and contract in this phase.

## 14. Open Questions & Assumptions

### Open Questions

- Should the initial shell use a tab-like top navigation, a sidebar, or a hybrid responsive pattern?
- Should the detail drawer in this phase open from placeholder content, search results, or both?

### Assumptions

- The six screen destinations listed in the spec are the correct shell navigation targets.
- Phase Three shared state and persistence can be reused directly by the shell with only presentation-layer refactoring.
- It is acceptable for some screens in this phase to contain scaffold or placeholder content as long as the navigation and shared controls are real.

## 15. QA Plan

- Automated validation:
  - keep existing domain/state tests green
  - add lightweight tests only if a new non-UI helper layer is introduced
  - `npm test`
  - `npm run typecheck`
  - `npm run build`
- Manual validation:
  - load a representative scan and verify the shell, navigation, search, and filters remain usable
  - verify route/screen changes preserve shared query state
  - verify the detail drawer scaffold opens and closes predictably
  - confirm the built static artifact still runs from disk after the presentation refactor

## 16. Definition of Done

- [ ] PRD sections complete
- [ ] requirements.yml captured and valid
- [ ] validation passes
