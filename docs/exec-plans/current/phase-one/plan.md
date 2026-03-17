# Phase One - Delivery Plan

Scope and reference artifacts:
- PRD: `docs/exec-plans/current/phase-one/prd.md`
- FDD: `docs/exec-plans/current/phase-one/fdd.md`

## Scope

Implement the full Phase One ingestion slice described by the PRD and FDD: local file loading integration, runtime validation of supported raw scan shape, fatal-versus-warning result handling, in-memory retention of parsed raw scan state, and lower-level automated tests. This plan covers AC-001, AC-002, AC-003, AC-004, and AC-005.

## Clarifications & Default Assumptions

- The work item will be implemented as one execution phase because the scope is small and tightly coupled.
- `zod` is the default schema-validation choice unless repository constraints force a simpler hand-written approach.
- The current `App.tsx` will remain the UI integration point for this phase.
- A simple status-oriented UI is sufficient; no multi-screen shell work is in scope.

## Phase 1: Parser, Validation, and UI Integration

- Goal: Implement the complete Phase One ingestion path and verify it locally and through unit tests.
- Tasks:
  - [ ] Add domain-layer raw scan types, parser result types, and runtime schema validation for FR-001, FR-002, FR-003. References: AC-001 AC-002 AC-003.
  - [ ] Add warning derivation for missing optional sections, unsupported sink types, empty flow groups, and null-heavy metadata for FR-004. References: AC-004.
  - [ ] Refactor the current app file picker to call the parser module and render success, error, and warning states while retaining parsed raw scan data in memory for FR-005 readiness. References: AC-001 AC-003 AC-004 AC-005.
  - [ ] Add a lightweight unit-test runner and parser-level tests for success, fatal failure, nullable-field tolerance, and warning generation. References: AC-001 AC-002 AC-003 AC-004.
  - [ ] Add minimal fixtures or inline test payloads needed to keep the tests readable and stable.
- Testing Tasks:
  - [ ] Run parser-focused unit tests plus repository verification gates.
  - Command(s): `npm test`, `npm run typecheck`, `npm run build`
- Definition of Done:
  - parser module exists and is UI-independent
  - app renders distinct success, error, and warning states
  - parsed raw scan state is retained after successful validation
  - automated tests cover the main parse and warning cases
  - disk-opened built artifact still supports local file loading
- Gate:
  - all tests and verification commands pass
  - work-item validation passes
  - code review round completed because repository review is enabled
- Dependencies:
  - `prd.md`, `fdd.md`, and `requirements.yml` are already present and valid
- Parallelizable Work:
  - parser schema and warning derivation can be implemented in parallel with fixture and test setup once interfaces are chosen

## Parallelization Notes

- The parser contract should be established first because tests and UI integration both depend on it.
- Once the parse-result shape is fixed, test authoring and UI rendering can proceed independently.

## Phase Gate Summary

- Gate A: parser and warning logic implemented with unit coverage for AC-001 through AC-004
- Gate B: `npm test`, `npm run typecheck`, `npm run build`, review, and work-item validation all pass, with manual confirmation of AC-005
