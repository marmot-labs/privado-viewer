# Phase Five - Product Requirements Document

## 1. Overview

Phase Five delivers the minimum useful investigative product described in the repository roadmap and product spec. The goal is to replace the Phase Four scaffold screens with real, usable investigative workflows across Overview, Data Types, Endpoints, Flow Explorer, and Files, while also adding MVP-grade export and richer detail-drawer content. This is the phase where the application becomes meaningfully useful for privacy review instead of only structurally prepared for later work.

## 2. Background & Problem Statement

Phase One through Phase Four established the input boundary, normalized domain model, shared query and persistence layer, and reusable shell. The app can now load scans, normalize them, preserve state, and navigate between screens, but the primary investigative screens still expose scaffold-level content. The product spec requires the application to answer practical questions about sources, endpoints, flows, sinks, and files. Without real screen-level workflows, the app still cannot reliably replace ad hoc inspection of `privado.json`. Phase Five is therefore the MVP delivery phase for the core analytical experience.

## 3. Goals & Non-Goals

### Goals

- Implement the Overview screen as a high-signal landing page with metadata, metrics, top entities, and shortcut-driven navigation.
- Implement the Data Types screen as the main source-centric investigative workflow.
- Implement the Endpoints screen as the inbound/web-layer investigative workflow.
- Implement the Flow Explorer screen as the main source-to-sink path inspection workflow.
- Implement the Files screen as the file-centric investigative workflow.
- Expand the shared detail drawer so supported records show meaningful evidence details and cross-links.
- Add client-side CSV and JSON export for current filtered result sets on MVP screens.

### Non-Goals

- Delivering the final Findings screen as a unified evidence browser
- Adding backend services, server storage, or hosted persistence
- Adding complex React component or browser automation test infrastructure
- Solving every final styling or UX polish concern from the full product vision
- Reworking the core normalized data model unless a small gap blocks MVP workflows

## 4. Users & Use Cases

- Privacy reviewer exploring a newly loaded scan: needs immediate orientation and shortcuts into likely high-risk areas.
- Engineer investigating a specific data type or sink: needs to move between source metadata, occurrences, flows, endpoints, and files without manually reading raw JSON.
- Reviewer validating whether a suspicious path is concrete or noisy: needs explicit evidence, file/line context, and ordered path steps.
- Developer or analyst preparing a filtered slice for offline sharing: needs export of the current result set without server help.

## 5. UX / UI Requirements

- Each MVP screen must present real investigative content, not placeholder scaffold text.
- The Overview screen must prioritize orientation and likely next actions over raw completeness.
- Data Types, Endpoints, Flow Explorer, and Files must each provide one clear primary workflow matched to the spec.
- Shared global search and shell filters must continue to work, with screen-specific controls added only where needed.
- The detail drawer must show canonical identifiers, file and line context, evidence text, and related records for supported selections.
- Screen interactions that drill into related views should preserve shared state and route the user into a meaningful filtered destination.
- The application must remain usable on narrow screens even if some dense tables collapse into stacked cards.

## 6. Functional Requirements

Requirements are found in requirements.yml

## 7. Acceptance Criteria (Testable)

Requirements are found in requirements.yml

## 8. Non-Functional Requirements

- The implementation must stay fully client-side and `file://` compatible.
- Screen logic should continue to consume normalized entities and shared selectors rather than reading raw scan JSON directly.
- New domain logic should prefer pure selectors, mappers, and export serializers over component-local transformation code.
- Automated testing should remain focused on lower-level logic such as selectors, derived summaries, and export serialization.
- Export must not rely on any server endpoint and must derive data from the currently loaded in-memory scan and query state.

## 9. Data, Interfaces & Dependencies

- Primary input interfaces:
  - Phase Two normalized `AppIndex`
  - Phase Three shared query, search, selection, URL, and local-storage state
  - Phase Four shell, screen boundaries, and detail-drawer infrastructure
- Primary output interfaces:
  - real Overview, Data Types, Endpoints, Flow Explorer, and Files screens
  - richer detail-drawer content for supported record selections
  - export serializers and download triggers
- Dependencies:
  - `docs/spec.md`
  - `docs/plan.md`
  - existing selector and search modules under `src/domain/query/`
- Future downstream consumers:
  - Phase Six Findings screen
  - later UX polish and hardening work

## 10. Repository & Platform Considerations

- The repository already contains a normalized in-memory index and shared query state, so Phase Five should primarily add derived selectors, screen wiring, and export helpers rather than introducing new architecture layers.
- The current app builds as a static artifact with `dist/index.html` and `dist/app.js`; that delivery model must remain unchanged.
- Tailwind is currently CDN-provided, so screen implementations should stay compatible with the lightweight styling setup already in use.
- The codebase favors keeping business logic out of React components, so screen-specific derivations should live in pure modules where practical.

## 11. Feature Flagging, Rollout & Migration

No feature flags present in this work item

## 12. Telemetry & Success Metrics

N/A

## 13. Risks & Mitigations

- Screen implementation sprawls into unstructured component-local logic: centralize derived summaries, grouping, and export mapping in pure modules.
- Screen-specific filters conflict with shared query state: map new controls onto the existing shared query contract wherever possible and only introduce narrowly justified extensions.
- Export output becomes inconsistent across screens: define explicit screen-to-export serializers rather than ad hoc row dumping.
- Some MVP workflows reveal small gaps in the normalized model: allow tightly scoped selector or normalizer follow-ups only when they unblock a required screen behavior.

## 14. Open Questions & Assumptions

### Open Questions

- Should export be exposed as one shell-level action that adapts to the current screen, or as screen-local actions inside each investigative view?
- For dense screen content, should narrow-screen behavior prefer stacked cards everywhere or retain selective horizontal scrolling for the most tabular surfaces?

### Assumptions

- The Findings screen remains deferred to Phase Six, even though some evidence-browsing capability overlaps with Phase Five through the detail drawer and export.
- Existing Phase Three query state is sufficient for most MVP filters, with only small targeted additions if a required screen view cannot be expressed cleanly.
- It is acceptable for the Overview shortcuts to navigate by setting shared state instead of adding a routing library.

## 15. QA Plan

- Automated validation:
  - add or update pure tests for new selectors, summary builders, and export serializers
  - keep the existing parser, normalization, and shared-state suites green
  - `npm test`
  - `npm run typecheck`
  - `npm run build`
- Manual validation:
  - load a representative scan and verify each MVP screen answers its intended core questions
  - verify shortcut navigation preserves meaningful filters
  - verify detail drawer content for supported record types
  - verify CSV and JSON exports reflect current filtered screen results
  - confirm the built static artifact still runs from disk after MVP screen implementation

## 16. Definition of Done

- [ ] PRD sections complete
- [ ] requirements.yml captured and valid
- [ ] validation passes
