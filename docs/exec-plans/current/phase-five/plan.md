# Phase Five - Delivery Plan

Scope and reference artifacts:
- PRD: `docs/exec-plans/current/phase-five/prd.md`
- FDD: `docs/exec-plans/current/phase-five/fdd.md`

## Scope

Implement the MVP investigative experience described by the Phase Five PRD and FDD: real Overview, Data Types, Endpoints, Flow Explorer, and Files screens; richer shared detail-drawer content; and client-side export for filtered current-screen results. This plan covers AC-001, AC-002, AC-003, AC-004, and AC-005.

## Clarifications & Default Assumptions

- The work item will be implemented as one execution phase because the five MVP screens, export behavior, and richer drawer content all depend on one shared projection layer.
- The Findings screen remains scaffold-level in this phase and is not part of the implementation scope.
- The shared query and persistence contract from Phase Three remains the source of truth; screen-specific needs should prefer derived selectors or narrow local view controls over a broad state redesign.
- Export will be exposed from the active MVP screen context and will serialize the same filtered projection the user is currently viewing.

## Phase 1: MVP Investigative Screens and Export

- Goal: Replace the Phase Four scaffolds with real MVP investigative workflows and export behavior while keeping the app fully static and `file://` compatible.
- Tasks:
  - [ ] Add pure projection modules for Overview, Data Types, Endpoints, Flow Explorer, and Files so screen-level summaries, groupings, and selected-detail payloads are derived outside React components. References: AC-001 AC-002 AC-003 AC-004.
  - [ ] Add client-side export serializers and download helpers for CSV and JSON outputs based on the active current-screen projection. References: AC-005.
  - [ ] Expand shared selection-detail resolution so the reusable drawer can show meaningful evidence and related context for supported source, sink, endpoint, file, flow-path, and flow-step selections. References: AC-004.
  - [ ] Replace scaffold-level screen components with real renderers for Overview, Data Types, Endpoints, Flow Explorer, and Files, including screen-appropriate detail sections and navigation or drill-down hooks. References: AC-001 AC-002 AC-003 AC-004.
  - [ ] Update `App.tsx` and shell composition so current-screen projections, export actions, and shared selection/navigation wiring stay centralized without reintroducing business logic into components. References: AC-001 AC-002 AC-003 AC-004 AC-005.
- Testing Tasks:
  - [ ] Add or update lower-level tests for screen projections, export serializers, and richer selection-detail resolution.
  - [ ] Run repository verification gates and manually verify the five MVP screens, export behavior, and drawer behavior against a representative scan.
  - Command(s): `npm test`, `npm run typecheck`, `npm run build`
- Definition of Done:
  - Overview presents metadata, metrics, top entities, module distribution, and shortcut navigation
  - Data Types, Endpoints, Flow Explorer, and Files each present real investigative content instead of placeholders
  - shared detail drawer shows meaningful evidence and related context for supported selections
  - current-screen export produces client-side downloadable CSV or JSON that reflects active filters
  - `App.tsx` remains an orchestration root rather than absorbing screen-specific business logic
- Gate:
  - all repository verification commands pass
  - review round completed because repository review is enabled
  - work-item validation passes
- Dependencies:
  - Phase One through Phase Four foundations are already implemented and validated
  - `prd.md`, `fdd.md`, and `requirements.yml` are present and valid
- Parallelizable Work:
  - pure screen projection modules and export serializers can be built in parallel once the screen projection contract is fixed

## Parallelization Notes

- Lock the projection and export contracts first because screen components and `App.tsx` orchestration both depend on them.
- Once projections are stable, screen rendering and drawer-content expansion can proceed independently and then be wired together in the composition root.

## Phase Gate Summary

- Gate A: screen projection helpers, drawer expansion, and export helpers implemented with automated coverage for the new lower-level logic
- Gate B: MVP screen renderers wired into the shell with passing `npm test`, `npm run typecheck`, `npm run build`, review, and work-item validation satisfying AC-001 through AC-005
