# Phase Four - Delivery Plan

Scope and reference artifacts:
- PRD: `docs/exec-plans/current/phase-four/prd.md`
- FDD: `docs/exec-plans/current/phase-four/fdd.md`

## Scope

Implement the presentation-layer shell and reusable UI primitives described by the Phase Four PRD and FDD: `AppShell`, persistent navigation, shared global controls, reusable panel and list primitives, a reusable detail drawer scaffold, and migration of the current Phase Three temporary surface into that shell architecture. This plan covers AC-001, AC-002, AC-003, AC-004, and AC-005.

## Clarifications & Default Assumptions

- The work item will be implemented as one execution phase because the shell, navigation, and shared controls are tightly coupled.
- The shared Phase Three query/search/persistence layer remains the source of truth and should not be redesigned in this phase.
- The initial shell will use a responsive hybrid pattern: persistent sidebar on larger screens and stacked top navigation on smaller screens.
- Screen content in this phase may be scaffold or placeholder level as long as the shell interactions are real and reusable.

## Phase 1: App Shell and Reusable Presentation Primitives

- Goal: Rehost the current temporary UI into a reusable shell with navigation, global controls, and detail-drawer scaffolding.
- Tasks:
  - [ ] Add presentation-layer components for `AppShell`, `GlobalSearch`, `FilterBar`, `DetailDrawer`, and common panel/list primitives. References: AC-002 AC-003 AC-004 AC-005.
  - [ ] Add screen scaffold components for Overview, Data Types, Endpoints, Flow Explorer, Files, and Findings that plug into the shell without duplicating state logic. References: AC-001 AC-003.
  - [ ] Refactor `App.tsx` into a thin composition root that loads the scan and renders the shell using the existing shared app-state contract. References: AC-001 AC-002 AC-005.
  - [ ] Wire shared selection state into a reusable detail drawer scaffold that can open from search results and scaffolded record selections. References: AC-004.
  - [ ] Preserve shared search, filter, and persistence behavior while moving the current temporary exercise surface into the shell architecture. References: AC-002 AC-005.
- Testing Tasks:
  - [ ] Run repository verification gates and manually verify navigation, shared controls, and detail drawer behavior.
  - Command(s): `npm test`, `npm run typecheck`, `npm run build`
- Definition of Done:
  - app shell exists and is the primary presentation boundary
  - all six planned screen destinations are navigable through the shell
  - global search and filter controls remain persistent and shared
  - detail drawer scaffold opens from shared selection state
  - the prior temporary Phase Three surface is hosted inside the shell rather than remaining a one-off root layout
- Gate:
  - all tests and verification commands pass
  - work-item validation passes
  - code review round completed because repository review is enabled
- Dependencies:
  - Phase Three shared state, selectors, and persistence are already implemented
  - `prd.md`, `fdd.md`, and `requirements.yml` are present and valid
- Parallelizable Work:
  - shell layout and reusable panel primitives can be built in parallel with screen scaffold components once the shell props contract is fixed

## Parallelization Notes

- Lock the `AppShell` props and screen composition contract first because navigation, search, filters, and drawer wiring all depend on it.
- Once the shell frame is fixed, screen scaffolds and detail-drawer content stubs can be developed independently and then wired together in `App.tsx`.

## Phase Gate Summary

- Gate A: shell, screen scaffolds, and reusable controls implemented with shared-state wiring satisfying AC-001 through AC-004
- Gate B: `npm test`, `npm run typecheck`, `npm run build`, review, and work-item validation all pass with the prior Phase Three surface successfully rehosted into the shell for AC-005
