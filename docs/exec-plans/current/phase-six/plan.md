# Phase Six - Delivery Plan

Scope and reference artifacts:
- PRD: `docs/exec-plans/current/phase-six/prd.md`
- FDD: `docs/exec-plans/current/phase-six/fdd.md`

## Scope

Implement the final sixth screen and cross-cutting refinements described by the Phase Six PRD and FDD: a real Findings screen over normalized evidence records, findings-specific matched-field visibility and export, richer shared drawer details, and clearer final-phase empty-state behavior. This plan covers AC-001, AC-002, AC-003, AC-004, and AC-005.

## Clarifications & Default Assumptions

- The work item will be implemented as one execution phase because findings projection, findings export, and drawer enrichment all depend on the same evidence-record derivation.
- The existing shared query state remains the source of truth; record-type filtering should use the current `recordTypes` field rather than introducing a separate findings-local state model.
- Virtualization remains out of scope unless implementation work reveals a concrete need.
- Empty-state improvements should be lightweight and targeted, not a full redesign of every screen.

## Phase 1: Findings Screen and Final Cross-Cutting Refinement

- Goal: Deliver the real Findings screen and the small remaining shared-behavior refinements that make the full six-screen app coherent.
- Tasks:
  - [ ] Add a pure findings projection layer that derives rows for source occurrences, sink occurrences, endpoint occurrences, flow paths, and flow steps, including matched-field metadata and empty-state classification. References: AC-001 AC-002 AC-005.
  - [ ] Extend export serializers and screen orchestration to support findings CSV and JSON export from the current filtered findings projection. References: AC-003.
  - [ ] Replace the Findings scaffold with a real screen renderer that supports record-type filtering, matched-field visibility, row selection, export actions, and explicit empty states. References: AC-001 AC-002 AC-003 AC-005.
  - [ ] Enrich shared selection-detail resolution so evidence-oriented selections expose stronger related context in the drawer. References: AC-004.
  - [ ] Update `App.tsx` and screen composition to wire findings projections, findings filter state, and final-phase consistency behavior without duplicating business logic inside React components. References: AC-001 AC-002 AC-003 AC-005.
- Testing Tasks:
  - [ ] Add or update lower-level tests for findings projections, match reasons, findings export shaping, and enriched selection-detail resolution.
  - [ ] Run repository verification gates and manually verify the Findings workflow, export behavior, and empty-state messaging.
  - Command(s): `npm test`, `npm run typecheck`, `npm run build`
- Definition of Done:
  - Findings is a real evidence browser over the required normalized record types
  - findings rows expose matched fields when search text is active
  - findings CSV and JSON export reflect the visible filtered result set
  - shared drawer details show stronger related context for supported evidence selections
  - final-phase empty-state behavior is coherent and explanatory
- Gate:
  - all repository verification commands pass
  - review round completed because repository review is enabled
  - work-item validation passes
- Dependencies:
  - Phase One through Phase Five foundations are already implemented and validated
  - `prd.md`, `fdd.md`, `plan.md`, and `requirements.yml` are present and valid
- Parallelizable Work:
  - findings projection helpers and findings export serializers can be built in parallel once the findings row contract is fixed

## Parallelization Notes

- Lock the findings row contract first because screen rendering, export, and selection behavior all depend on it.
- Once findings projections are stable, findings UI and drawer enrichment can proceed independently and then be wired together in `App.tsx`.

## Phase Gate Summary

- Gate A: findings projection, findings export, and enriched detail-resolution helpers implemented with automated coverage
- Gate B: Findings screen wired into the shell with passing `npm test`, `npm run typecheck`, `npm run build`, review, and work-item validation satisfying AC-001 through AC-005
