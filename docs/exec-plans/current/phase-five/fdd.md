# Phase Five - Functional Design Document

## 1. Executive Summary

Phase Five converts the Phase Four screen scaffolds into real MVP investigative workflows. The simplest adequate design is to keep the shell and shared state intact, add pure selector and serialization modules for screen-specific derived data, and wire those outputs into focused screen components for Overview, Data Types, Endpoints, Flow Explorer, and Files. Export should be implemented as screen-aware serializers plus client-side download helpers. This design satisfies AC-001 through AC-005 while keeping the Findings screen and broader polish work out of scope.

## 2. Requirements & Assumptions

- Functional requirements:
  - FR-001 / AC-001 require a real Overview screen with orientation metrics and shortcut navigation.
  - FR-002 / AC-002 require real Data Types and Endpoints investigative screens, including real filtering and detail relationships.
  - FR-003 / AC-003 require a usable Flow Explorer with grouped flow results and ordered step inspection.
  - FR-004 / AC-004 require a real Files screen plus richer detail drawer content.
  - FR-005 / AC-005 require client-side export of filtered current-screen results as CSV or JSON.
- Non-functional requirements:
  - preserve `file://` compatibility and the static build model
  - keep business logic out of React components where practical
  - rely on shared normalized entities and query state
  - limit testing to lower-level logic and lightweight integration-by-composition
- Assumptions:
  - current shared query state can express most MVP filters without a major state redesign
  - screen-specific selectors can be layered on top of the existing normalized index
  - export can be produced from current screen result projections rather than raw domain entities

## 3. Repository Context Summary

- What we know:
  - `src/App.tsx` already owns file loading, normalization, shared state hydration, and shell composition
  - the shell, screen boundaries, and detail drawer exist, but screen content is scaffold-level
  - domain modules already support generic filtering, search, and summary counts
  - the spec defines clear screen-specific questions and content expectations for the five MVP screens
- Unknowns to confirm:
  - whether one or two small query-state extensions are needed for path length or endpoint substring filtering in Flow Explorer
  - whether existing normalized endpoint and flow shapes expose enough display detail for final MVP cards without small adapter helpers

## 4. Proposed Design

### 4.1 Module Responsibilities

- `src/domain/screens/overview.ts`
  - build overview metrics, top lists, module distribution, and shortcut payloads
- `src/domain/screens/dataTypes.ts`
  - build source-list rows and selected-source detail projections
- `src/domain/screens/endpoints.ts`
  - build endpoint rows and selected-endpoint detail projections
- `src/domain/screens/flowExplorer.ts`
  - build grouped flow results, path summaries, and selected-path timeline projections
- `src/domain/screens/files.ts`
  - build file-list rows and selected-file detail projections
- `src/domain/export/`
  - screen-aware CSV and JSON serializers plus filename helpers
- `src/state/selectionDetails.ts`
  - expand detail resolution for additional supported record types and richer related-record lines
- `src/screens/*`
  - render real screen content from the projections above with minimal transformation
- `src/App.tsx`
  - remain the composition root, wiring shared state, selectors, screen callbacks, export triggers, and drawer state

### 4.2 Data Flow

1. The user loads a scan and Phase One/Two/Three foundations produce a normalized index plus shared view state.
2. `App.tsx` derives current screen projections through pure screen modules using the normalized index and effective query state.
3. Screen components render those projections and issue selection, filter, navigation, and export intents.
4. Shared state updates remain centralized in `App.tsx` and existing app-state helpers.
5. Export helpers serialize the current screen projection into CSV or JSON and trigger client-side download.
6. The detail drawer resolves richer content from shared selection state and the normalized index.

### 4.3 Screen Slice Design

- Overview
  - render metadata card, metric cards, top sources, top sinks, top files, module distribution
  - shortcuts dispatch screen changes plus targeted shared query updates
- Data Types
  - render filterable source list and selected-source detail sections for summary, occurrences, endpoints, flows, and files
  - use shared selection state for drawer drill-down on linked evidence items
- Endpoints
  - render endpoint table or cards with grouped source summaries
  - selected endpoint view shows evidence, mapped sensitive sources, related files, and related flows where derivable
- Flow Explorer
  - render grouped flow result list driven by current filters
  - selected flow path shows ordered steps, endpoint presence, module coverage, and sink metadata
- Files
  - render file list sorted by evidence density
  - selected file view shows counts and grouped evidence tabs across occurrences, endpoints, and flow steps

### 4.4 Export Design

- CSV is the default export for row-based current-screen lists:
  - Overview top-list exports where applicable
  - Data Types source list
  - Endpoints list
  - Flow Explorer list
  - Files list
- JSON is the default export for richer evidence or path projections:
  - selected source detail
  - selected endpoint detail
  - selected flow path timeline
  - selected file detail
- Download helper responsibilities:
  - create `Blob`
  - create object URL
  - trigger download via temporary anchor
  - revoke URL after use

### 4.5 Alternatives Considered

- Implement each screen directly in React with local derivation logic
  - rejected because it would duplicate filtering and make later testing and export harder
- Introduce a separate client-side store before MVP screen work
  - rejected because the current shared state is adequate for this phase
- Defer export to a later phase
  - rejected because export is explicitly part of the MVP scope in the roadmap and spec

## 5. Interfaces

- Screen projection interfaces:
  - input: normalized index plus current `QueryState`
  - output: render-ready rows, aggregates, and selected-detail payloads
- Export interfaces:
  - input: current screen id plus current render projection or selected projection
  - output: filename, mime type, and serialized text payload
- Drawer interface:
  - input: `SelectedItemRef`
  - output: richer drawer title, evidence lines, and related-record summaries

## 6. Data Model & Storage

- Prefer no major changes to `AppIndex`.
- If needed, add only targeted derived helper types for:
  - screen rows
  - selected detail projections
  - export rows
- Existing URL and local-storage persistence remains the sole persistence layer.
- Export files are transient client-side downloads only.

## 7. Consistency & Transactions

Navigation, filters, search, selection, and export should all reflect one coherent shared-state snapshot. Export must serialize the same filtered projection the user is currently viewing, not an independently recomputed or looser dataset.

## 8. Caching Strategy

No new caching layer is required. Reuse the current normalized index in memory and derive screen projections on demand. If one screen projection becomes noticeably repetitive, a local pure helper should consolidate the work rather than introducing a cross-cutting cache.

## 9. Performance & Scalability Posture

- prefer projection builders that iterate normalized entities once per screen derivation
- avoid re-scanning raw JSON
- keep detail projections lazy to the selected entity where practical
- keep export serializers working from already filtered current-screen projections

## 10. Failure Modes & Resilience

- empty filtered result set
  - screen should present a clear empty state and still allow filter adjustment or export disablement
- selected item disappears after filter changes
  - screen should clear or safely degrade the selected detail view without throwing
- unsupported export context
  - export control should disable itself or fall back to the supported format for the current screen
- missing optional evidence fields
  - screen and drawer should render explicit unknown or empty labels instead of implying certainty

## 11. Observability

Telemetry is disabled. Observability for this phase remains command-level verification plus manual screen walkthroughs with a representative scan and export files.

## 12. Security & Privacy

- continue to keep all scan data local to the browser
- export only user-visible filtered results and selected details
- do not place bulky evidence payloads into the URL
- preserve current static hosting and local file execution posture

## 13. Testing Strategy

- add or extend pure tests for:
  - overview summary builders
  - source, endpoint, flow, and file screen selectors
  - export serializers and file naming helpers
  - richer selection-detail resolution where logic expands
- preserve green status for existing parse, normalization, query, and selection tests
- verify repository commands:
  - `npm test`
  - `npm run typecheck`
  - `npm run build`
- manually verify:
  - each MVP screen answers at least one core spec question
  - shortcut navigation preserves state
  - exports reflect current filters

## 14. Backwards Compatibility

This phase replaces scaffold-level screen content but should preserve the Phase Three and Phase Four state contracts so saved views, shell navigation, and drawer interactions continue to behave consistently.

## 15. Risks & Mitigations

- projection modules drift from one another in naming or filtering semantics
  - define shared helper utilities for common evidence formatting and filter application
- export logic diverges from on-screen content
  - export from the same projection objects passed to screens wherever practical
- screen complexity grows too quickly inside `App.tsx`
  - keep `App.tsx` as orchestration only and move screen-specific derivations out

## 16. Open Questions & Follow-ups

- Does Flow Explorer need a first-class path-length query field now, or can path length stay informational until a later refinement?
- Should the Overview module distribution be driven purely by file-summary counts or weighted by total evidence count per module?

## 17. References

- `docs/exec-plans/current/phase-five/prd.md`
- `docs/exec-plans/current/phase-five/requirements.yml`
- `docs/spec.md`
- `docs/plan.md`
- `ARCHITECTURE.md`
