# Phase Two - Delivery Plan

Scope and reference artifacts:
- PRD: `docs/exec-plans/current/phase-two/prd.md`
- FDD: `docs/exec-plans/current/phase-two/fdd.md`

## Scope

Implement the normalization and semantic-indexing slice described by the Phase Two PRD and FDD: normalized entity types, canonical `AppIndex` construction, flow flattening, file summaries and foundational counts, unit coverage, and a minimal app integration that surfaces normalization results without starting the later query or screen phases. This plan covers AC-001, AC-002, AC-003, AC-004, and AC-005.

## Clarifications & Default Assumptions

- The work item will be implemented as one execution phase because the scope is domain-heavy and strongly coupled.
- The current app will continue acting as a temporary integration surface for normalization status and summary counts.
- `dataFlow` normalization should be permissive and resilient to nested variant shapes rather than assuming one rigid structure.
- Phase Two ends at a trusted normalized index; reverse indexes and query selectors remain Phase Three work.

## Phase 1: Normalize Raw Scan Into AppIndex

- Goal: Implement the complete normalized domain layer and verify it through unit tests and current app integration.
- Tasks:
  - [ ] Add normalized entity and index types matching the product spec for FR-001 through FR-005. References: AC-001 AC-002 AC-003 AC-004 AC-005.
  - [ ] Implement taxonomy, occurrence, and file-summary normalization from the Phase One parsed raw scan. References: AC-001 AC-002 AC-004 AC-005.
  - [ ] Implement permissive `dataFlow` flattening into flow-path and flow-step entities with deterministic IDs and per-path summaries. References: AC-003 AC-004 AC-005.
  - [ ] Integrate normalization into the current app so successful loads surface normalized summary counts and normalization failures remain explicit. References: AC-004 AC-005.
  - [ ] Add unit tests covering taxonomy normalization, occurrence normalization, flow flattening, and file-summary derivation. References: AC-001 AC-002 AC-003 AC-004.
- Testing Tasks:
  - [ ] Run normalization-focused unit tests and repository verification gates.
  - Command(s): `npm test`, `npm run typecheck`, `npm run build`
- Definition of Done:
  - a pure normalization entrypoint exists
  - later code can consume a single normalized in-memory index
  - app integration uses normalized summaries rather than raw-scan section counts
  - automated tests cover the main normalization behaviors
  - static disk-opened runtime still works
- Gate:
  - all tests and verification commands pass
  - work-item validation passes
  - code review round completed because repository review is enabled
- Dependencies:
  - Phase One parser and raw scan state are already implemented
  - `prd.md`, `fdd.md`, and `requirements.yml` are present and valid
- Parallelizable Work:
  - normalized type definitions and test fixture design can proceed in parallel before the full normalizer is wired

## Parallelization Notes

- Lock the normalized type shapes and ID strategy first, because the normalizer, tests, and app summary integration all depend on them.
- After the entrypoint contract is fixed, flow flattening and file-summary derivation can be implemented independently and then merged in the final index builder.

## Phase Gate Summary

- Gate A: normalized entity and flow-index construction implemented with unit coverage for AC-001 through AC-004
- Gate B: `npm test`, `npm run typecheck`, `npm run build`, review, and work-item validation all pass with normalized index exposure satisfying AC-005
