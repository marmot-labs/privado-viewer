# Phase Seven - Delivery Plan

Scope and reference artifacts:
- PRD: `docs/exec-plans/current/phase-seven/prd.md`
- FDD: `docs/exec-plans/current/phase-seven/fdd.md`

## Scope

Implement the final hardening and release-readiness pass described by the Phase Seven PRD and FDD: conservative persisted-state restoration, visible parse and normalize timing, stronger degraded-state behavior, and clearer operational documentation. This plan covers AC-001 through AC-005.

## Clarifications & Default Assumptions

- The work item will be implemented as one execution phase because persistence hardening, timing visibility, and release docs are tightly coupled final-readiness concerns.
- The phase does not attempt to persist scan file contents or auto-reload local files.
- Timing visibility is local-only and should stay lightweight.

## Phase 1: Persistence Hardening and Release Readiness

- Goal: Make the completed product safer to resume, clearer to operate, and easier to validate for local and hosted use.
- Tasks:
  - [ ] Harden persisted-state hydration and selection validation so unsupported or stale values degrade safely. References: AC-001 AC-003.
  - [ ] Add parse and normalize timing capture and surface the timings in the existing status UI. References: AC-002.
  - [ ] Improve degraded-state and load-status copy for no-scan, stale-selection, and normalization-failure scenarios. References: AC-003.
  - [ ] Update operations documentation with concrete local, dev, hosting, and regression-check guidance. References: AC-004.
  - [ ] Keep the full repository verification and work-item validation gates green. References: AC-005.
- Testing Tasks:
  - [ ] Add or update lower-level tests for hydration hardening and selection validation.
  - [ ] Run repository verification gates and final work-item validation.
  - Command(s): `npm test`, `npm run typecheck`, `npm run build`
- Definition of Done:
  - invalid or stale persisted state restores safely
  - parse and normalize timings are visible after successful load
  - degraded-state copy is clearer and production-facing
  - operations docs reflect the real supported runtime modes
- Gate:
  - all repository verification commands pass
  - review round completed because repository review is enabled
  - work-item validation passes
- Dependencies:
  - Phases One through Six are already implemented and validated
- Parallelizable Work:
  - persistence helper hardening and documentation updates can proceed in parallel once the supported final behavior is fixed

## Parallelization Notes

- Lock the persisted-state and stale-selection behavior first because the UI copy and tests depend on that contract.

## Phase Gate Summary

- Gate A: persistence hardening, timing instrumentation, and docs updates implemented with lower-level coverage
- Gate B: `npm test`, `npm run typecheck`, `npm run build`, review, and validation all pass with final release-readiness behavior in place
