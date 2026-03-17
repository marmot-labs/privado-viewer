# Phase Six - Product Requirements Document

## 1. Overview

Phase Six completes the six-screen information architecture by delivering the Findings screen as a real unified evidence browser and tightening the remaining cross-cutting behaviors needed for product coherence. The goal is to turn the final scaffold screen into a practical ad hoc investigation surface while improving shared matched-field visibility, export, detail inspection, and empty-state messaging.

## 2. Background & Problem Statement

Phase Five delivered the five MVP investigative screens and screen-aware export, which made the application useful for most structured workflows. The remaining gap is that the final Findings screen is still scaffold-level even though the product spec defines it as the unified evidence browser across record types. Without a real Findings screen, the app lacks the fast ad hoc search and validation surface that ties the rest of the experience together. Phase Six also needs to close the small coherence gaps left by earlier phases, especially matched-field visibility, richer evidence linking in the drawer, and clearer empty-state copy.

## 3. Goals & Non-Goals

### Goals

- Implement the Findings screen over source occurrences, sink occurrences, endpoint occurrences, flow paths, and flow steps.
- Expose matched-field or match-reason visibility for findings rows when search text is active.
- Add CSV and JSON export for the filtered findings result set.
- Strengthen shared detail-drawer content for evidence-oriented selections.
- Improve empty-state and “data not present in this scan” messaging so the full six-screen product feels coherent.

### Non-Goals

- Introducing browser virtualization unless the implementation clearly needs it
- Adding backend persistence, telemetry, or hosted services
- Reworking the Phase Five screen architecture outside the limited consistency refinements needed for this phase
- Adding browser automation or complex React component test infrastructure
- Beginning the broader hardening and release-readiness work from the later roadmap phase

## 4. Users & Use Cases

- Privacy reviewer performing ad hoc validation: needs one place to search across evidence records and confirm whether a string or pattern appears in real findings.
- Engineer cross-checking a suspicious result: needs direct access to the exact occurrence, endpoint, path, or step with a clear matched-field indicator.
- Analyst narrowing a noisy scan slice: needs record-type filters and export from the same unified evidence browser.
- User moving between screens: needs empty states and drawer behavior to remain predictable and explanatory.

## 5. UX / UI Requirements

- Findings must present a single unified result list or table across the five specified evidence record types.
- The Findings screen must support record-type filtering without hiding the shared global search and shell controls.
- When search text is active, each finding row should show what matched, such as file path, endpoint, excerpt, sample, or identifier field.
- Empty states must distinguish between “no such data exists in this scan” and “current filters removed all results” where practical.
- The shared detail drawer must show concrete evidence context and related identifiers for supported evidence rows.
- Findings export actions must be as discoverable as export actions on the Phase Five screens.

## 6. Functional Requirements

Requirements are found in requirements.yml

## 7. Acceptance Criteria (Testable)

Requirements are found in requirements.yml

## 8. Non-Functional Requirements

- The final implementation must remain fully client-side and `file://` compatible.
- Findings derivation should be implemented in pure projection helpers instead of component-local data reshaping.
- Export output must reflect the current filtered Findings projection instead of re-deriving looser data.
- Automated verification should stay focused on findings projections, search matching, export shaping, and detail-resolution helpers.
- Existing Phase Five behavior must continue to pass tests and build cleanly.

## 9. Data, Interfaces & Dependencies

- Primary input interfaces:
  - normalized `AppIndex`
  - shared `QueryState`
  - global search text
  - shared selected-item state
- Primary output interfaces:
  - findings projection rows
  - matched-field metadata
  - export serialization for findings
  - richer shared detail-drawer content
- Dependencies:
  - `docs/spec.md`
  - `docs/plan.md`
  - Phase Three shared query state
  - Phase Five export and screen composition pattern
- Future downstream consumers:
  - later release-readiness and hardening work

## 10. Repository & Platform Considerations

- The repository already has the shell, query state, screen composition, and export infrastructure, so Phase Six should extend those patterns rather than adding new architectural layers.
- The current search module may need refinement or a parallel findings-specific matching helper because the Findings screen operates over evidence records rather than only the earlier search result set.
- The build must continue producing the same static artifact shape and remain runnable from the filesystem.
- Cross-cutting messaging changes should stay lightweight and avoid component proliferation unless they reduce clear duplication.

## 11. Feature Flagging, Rollout & Migration

No feature flags present in this work item

## 12. Telemetry & Success Metrics

N/A

## 13. Risks & Mitigations

- Findings becomes a second, inconsistent search system: derive it from explicit shared query inputs and reuse matching helpers where practical.
- Matched-field logic becomes opaque or noisy: keep a small explicit set of match reasons and show only the strongest match per row.
- Drawer enrichment duplicates projection logic badly: keep shared detail resolution in a pure state helper rather than spreading related-line derivation across screens.
- Empty-state refinements sprawl across every screen: implement a small reusable messaging pattern and apply it where it materially improves the final experience.

## 14. Open Questions & Assumptions

### Open Questions

- Should the Findings record-type filter be multi-select from the existing `recordTypes` array or start as a simple single-select UI backed by the same shared state?
- Should flow-path rows in Findings show one summary row per path or one grouped row per source-to-sink pair in this phase?

### Assumptions

- One row per normalized evidence record is sufficient for the first real Findings screen.
- The current data sizes do not yet justify virtualization by default.
- Exporting the current filtered findings rows plus JSON detail projections is sufficient for the final-screen MVP.

## 15. QA Plan

- Automated validation:
  - add or update tests for findings projections, match reasons, and findings export serialization
  - keep all prior parser, normalizer, selector, export, and screen-projection tests green
  - `npm test`
  - `npm run typecheck`
  - `npm run build`
- Manual validation:
  - load a representative scan and verify Findings answers ad hoc validation questions
  - verify matched fields appear when search is active
  - verify findings export reflects current filters
  - verify drawer details from findings rows include stronger related context
  - verify empty-state messages make sense for no-data and filtered-out conditions

## 16. Definition of Done

- [ ] PRD sections complete
- [ ] requirements.yml captured and valid
- [ ] validation passes
