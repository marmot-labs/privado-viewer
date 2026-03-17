# Phase Seven - Product Requirements Document

## 1. Overview

Phase Seven is the final hardening and release-readiness pass for the static Privado JSON Viewer. The goal is to make the existing six-screen product more robust for routine local and static-hosted use by tightening persisted state restoration, surfacing basic performance timing for scan load, improving degraded-state copy and safety, and documenting the supported operating modes clearly.

## 2. Background & Problem Statement

Phase Six completed the full information architecture and delivered the final functional screen set. What remains is the product-quality work described in the roadmap: reliable persisted view restoration, graceful behavior around stale or missing state, lightweight performance visibility, and explicit guidance for local disk use and static hosting. The current app already works, but some of its behavior remains developer-oriented rather than release-oriented, especially around hydration trust, load timing visibility, and the clarity of operational documentation.

## 3. Goals & Non-Goals

### Goals

- Harden URL and local-storage hydration so unsupported or stale values degrade safely.
- Surface parse and normalize timings for the current loaded scan in the UI.
- Improve production-facing copy and degraded-state handling for no-scan, missing-data, and stale-selection situations.
- Document local disk usage, dev usage, static hosting expectations, and a regression checklist.
- Keep the final product stable across tests, typecheck, build, and harness validation.

### Non-Goals

- Introducing a backend, telemetry provider, or persistent server storage
- Reworking the six-screen UI architecture or feature set
- Adding browser automation, end-to-end tests, or complex component-test infrastructure
- Adding real performance analytics beyond local timing instrumentation
- Persisting local file contents or attempting to restore a scan file automatically across browser restarts

## 4. Users & Use Cases

- Local user double-clicking `dist/index.html`: needs confidence that the app still behaves correctly from disk and communicates its runtime state clearly.
- Developer iterating with `npm run dev`: needs visible parse and normalize timing plus clear docs for verification before release.
- User returning to a bookmarked or persisted URL: needs safe restoration of screen and filters without broken selections or unsupported state.
- Developer preparing static hosting: needs concise docs for build output expectations and regression verification.

## 5. UX / UI Requirements

- The app should show load timing information after a successful scan load.
- Stale selected items should not silently persist as misleading drawer states.
- No-scan and degraded-state messaging should sound production-ready rather than scaffold-oriented.
- The shell should remain usable even when a previously persisted selection or filter no longer resolves against the current scan.

## 6. Functional Requirements

Requirements are found in requirements.yml

## 7. Acceptance Criteria (Testable)

Requirements are found in requirements.yml

## 8. Non-Functional Requirements

- The app must remain fully client-side and `file://` compatible.
- Hydration hardening should remain conservative and avoid trusting arbitrary persisted values.
- Performance timing instrumentation should stay lightweight and browser-only.
- Documentation updates should reflect the real current build and runtime behavior of this repository.

## 9. Data, Interfaces & Dependencies

- Primary input interfaces:
  - shared query persistence and hydration
  - file-load parse and normalize workflow
  - existing shell status and load status surfaces
- Primary output interfaces:
  - hardened hydrated `AppViewState`
  - scan load timing summary
  - clearer release-readiness docs
- Dependencies:
  - `docs/plan.md`
  - `docs/OPERATIONS.md`
  - current persistence and app orchestration modules

## 10. Repository & Platform Considerations

- The repository has no backend, so release-readiness must remain centered on static artifacts and browser-local behavior.
- The current app already stores view state in both URL and local storage, so the hardening work should refine those utilities rather than replace them.
- The build must continue producing `dist/index.html` and `dist/app.js` and remain runnable directly from disk.

## 11. Feature Flagging, Rollout & Migration

No feature flags present in this work item

## 12. Telemetry & Success Metrics

N/A

## 13. Risks & Mitigations

- Hydration hardening becomes over-strict and drops legitimate state: validate only what is structurally unsafe or unsupported, not normal empty values.
- Timing instrumentation clutters the UI: place it in existing load or shell status surfaces instead of inventing a new analytics panel.
- Documentation drifts from implementation: update only the repository docs that directly describe current build and release behavior.

## 14. Open Questions & Assumptions

### Open Questions

- Should scan timing remain visible only in the load status area, or also appear in the persistent shell status panel?
- Should invalid persisted selections be silently cleared, or should the UI explicitly note that the selection was dropped?

### Assumptions

- It is acceptable to restore only the app view state, not the previously chosen local file itself.
- The final release-readiness pass can remain lightweight and does not require network-host integration tests in this repository.

## 15. QA Plan

- Automated validation:
  - add or update lower-level tests for hydration hardening and timing-related helpers
  - keep the full existing unit, typecheck, build, and validation gates green
  - `npm test`
  - `npm run typecheck`
  - `npm run build`
- Manual validation:
  - verify disk-opened `dist/index.html`
  - verify `npm run dev`
  - verify representative static hosting expectations from docs
  - verify stale or invalid persisted state degrades safely

## 16. Definition of Done

- [ ] PRD sections complete
- [ ] requirements.yml captured and valid
- [ ] validation passes
