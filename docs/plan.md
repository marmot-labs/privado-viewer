# Privado JSON Viewer Development Plan

## Goal

Implement the full static React + TypeScript application described in [spec.md](/Users/darren/dev/privado-viewer/docs/spec.md) in a bottom-up sequence that establishes the data model first, then adds reusable query and state infrastructure, and only then builds the higher-level screens and workflows.

## Planning Principles

- Keep the app fully static and client-side.
- Parse and normalize `privado.json` once per load.
- Build around shared normalized entities and shared query state, not screen-specific ad hoc transforms.
- Favor reusable data selectors over component-local business logic.
- Limit automated testing to lower-level non-UI logic where it adds leverage.
- Defer polish and stretch features until the core investigative workflows are complete.

## Proposed Architecture Layers

1. Input layer
   - file loading
   - JSON parsing
   - runtime validation
   - warning generation

2. Domain layer
   - normalized entity model
   - derived summaries
   - query primitives
   - export serializers

3. App state layer
   - loaded scan state
   - screen routing
   - shared filters/search
   - URL and local storage persistence
   - detail drawer selection state

4. Presentation layer
   - shell
   - reusable list/detail components
   - six primary screens

## Phase 0: Project Foundation

### Objective

Stabilize the scaffold so the remaining work has a predictable structure.

### Deliverables

- Finalize `src/` layout for:
  - `components/`
  - `screens/`
  - `domain/`
  - `state/`
  - `utils/`
- Add a lightweight test runner for non-UI logic only.
  - Recommended: `vitest`
- Add npm scripts for:
  - build
  - dev
  - typecheck
  - test
- Add a sample development fixture strategy.
  - Store one or more small sanitized JSON fixtures under `fixtures/` or `src/dev/`

### Exit Criteria

- The project still builds to `dist/index.html` and `dist/app.js`.
- Test runner executes simple TypeScript unit tests in Node.

## Phase 1: File Loading, Validation, and Raw Parsing

### Objective

Load a user-provided `privado.json`, validate the top-level structure, and surface errors and warnings cleanly.

### Deliverables

- `FileLoader` component that accepts local JSON files.
- Runtime schema validation for top-level sections and core record shapes.
  - Recommended: `zod`
- Error states for:
  - invalid JSON
  - missing top-level keys
  - empty file
  - clearly unsupported structure
- Non-fatal warning collection for:
  - missing optional sections
  - unknown sink types
  - null-heavy metadata
  - empty flow groups
- Raw parsed payload retained in memory for debugging.

### Verification

- Unit tests for schema parsing and warning generation.
- Manual verification with:
  - valid file
  - malformed JSON
  - partial but still usable JSON

### Exit Criteria

- A user can load a file and reliably see either a usable parsed result or a precise validation message.

## Phase 2: Normalization and Semantic Indexing

### Objective

Convert raw scan data into the normalized domain model described in the spec.

### Deliverables

- Normalizers for:
  - source taxonomy
  - sink taxonomy
  - source occurrences
  - sink occurrences
  - endpoint occurrences
  - flow paths
  - flow steps
  - file summaries
- Canonical `AppIndex` shape in memory.
- Derived helpers for:
  - module extraction from file paths
  - display-name fallback rules
  - stable generated IDs for occurrences and path steps
- Graceful handling of null and missing fields without inventing false certainty.

### Verification

- Unit tests for normalization against realistic fixture input.
- Assertions around:
  - counts
  - missing-field handling
  - flow flattening
  - file summary generation

### Exit Criteria

- All downstream UI can depend on a stable normalized model and no screen needs to read raw JSON directly.

## Phase 3: Derived Queries, Search, and Shared App State

### Objective

Build the reusable query/state layer that every screen will depend on.

### Deliverables

- Shared `QueryState` implementation matching the spec.
- Selector library for:
  - filtering by source, sink, endpoint, module, file path, record type
  - has-third-party / has-leakage / has-endpoint flags
  - top sources, sinks, files
  - counts by screen
  - search ranking and match reasons
- URL query-string serialization and hydration.
- Local storage persistence for last loaded screen state.
- App shell state for:
  - current screen
  - active filters
  - selected row/item
  - detail drawer open state

### Verification

- Unit tests for selectors, search ranking, and URL/local-storage round trips.
- Manual checks that filters behave consistently across screens.

### Exit Criteria

- All major investigative questions can be expressed through the shared query model.

## Phase 4: Core Shell and Reusable UI Primitives

### Objective

Build the UI framework that the feature screens will compose.

### Deliverables

- `AppShell` with primary navigation across the six screens.
- `GlobalSearch` component.
- Shared `FilterBar`.
- Shared table/list patterns for long result sets.
- `DetailDrawer` scaffold with common evidence presentation.
- Common formatting utilities for:
  - file paths
  - line/column
  - null values
  - counts
  - timestamps

### Verification

- Manual navigation across shell and drawer interactions.
- Smoke test that the shell remains responsive with realistic fixture data.

### Exit Criteria

- Screen development can proceed by wiring selectors into common primitives rather than reinventing layout and interaction patterns.

## Phase 5: MVP Investigative Screens

### Objective

Deliver the minimum useful product recommended by the spec.

### Scope

- Overview
- Data Types
- Endpoints
- Flow Explorer
- Files
- Global search
- Detail drawer
- Export

### Deliverables

- Overview screen
  - metadata
  - summary metrics
  - top sources/sinks/files
  - module distribution
  - shortcut links into filtered views
- Data Types screen
  - filterable source list
  - source detail tabs
  - linked flows/endpoints/files
- Endpoints screen
  - endpoint table
  - endpoint detail panel
- Flow Explorer screen
  - grouped flow results
  - path timeline viewer
  - sink/source/module filters
- Files screen
  - file list
  - file summary
  - evidence tabs
- CSV and JSON export for filtered result sets

### Verification

- Manual scenario checks against the acceptance criteria:
  - find all sensitive data types
  - inspect a source type
  - inspect related endpoints
  - inspect DB, third-party, and leakage flows
  - investigate a privacy-relevant file
  - export filtered results

### Exit Criteria

- The app can answer the primary exploratory questions without external tools.

## Phase 6: Findings Screen and Cross-Cutting Refinement

### Objective

Complete the unified evidence browser and tighten cross-screen consistency.

### Deliverables

- Findings screen over:
  - source occurrences
  - sink occurrences
  - endpoint occurrences
  - flow paths
  - flow steps
- Search-result match highlighting by matched field.
- Consistent empty states and “data not present in this scan” messaging.
- Better evidence linking inside the detail drawer.
- Performance pass on long lists.
  - Add virtualization only if the data size justifies it.

### Verification

- Unit tests for findings projections and export shaping.
- Manual checks that cross-navigation between screens preserves state and intent.

### Exit Criteria

- The full six-screen information architecture from the spec is present and coherent.

## Phase 7: Persistence, Hardening, and Release Readiness

### Objective

Make the app robust enough for routine use and static hosting.

### Deliverables

- Reliable restoration of:
  - current screen
  - filters
  - search query
  - selected item
- Graceful degradation when sections are missing from a scan.
- Basic performance instrumentation around parse and normalize timing.
- Production cleanup:
  - remove dead code
  - tighten types
  - improve error copy
  - document build and hosting expectations

### Verification

- Manual regression checklist across:
  - disk-opened local build
  - local dev server
  - static server deployment
- Confirm target expectations:
  - parse and normalize around 1 MB files in under 1 second
  - common interactions under 100 ms

### Exit Criteria

- The app is ready to be used locally from built static files and later hosted remotely as a static site.

## Testing Strategy

### In Scope

- Unit tests for:
  - parsing
  - schema validation
  - normalization
  - selectors
  - search ranking
  - query-state serialization
  - export formatting

### Out of Scope

- Complex React component tests
- Browser automation
- Snapshot-heavy UI tests

### Rationale

Most product risk here is in data interpretation, filtering, and cross-linking rather than low-level component rendering. Testing the domain and selector layers will catch the most expensive mistakes with the least maintenance overhead.

## Recommended Delivery Order Within Phases

1. Build and test the parser and normalizer first.
2. Lock the normalized model and selector interfaces.
3. Implement the app shell and shared state.
4. Ship Overview, Data Types, and Flow Explorer first.
5. Add Endpoints and Files next.
6. Add Findings after the core investigative workflows are stable.
7. Finish with export, persistence polish, and hardening.

## Suggested Milestones

### Milestone A

Phases 0-2 complete.

Result:
The app can load a scan and produce a trusted semantic index, even if the UI is still minimal.

### Milestone B

Phases 3-5 complete.

Result:
The app is useful for real exploratory analysis and covers the MVP recommendation in the spec.

### Milestone C

Phases 6-7 complete.

Result:
The full planned product is present, stable, and ready for routine local or hosted use.
