# Phase One - Product Requirements Document

## 1. Overview

Phase One establishes the first real product slice of the Privado JSON Viewer: reliable local file loading, runtime validation, and raw parsed scan state for `privado.json`. The outcome of this phase is not a feature-complete analysis UI. It is a trustworthy ingestion layer that can accept a local scan file, reject clearly invalid inputs, warn on partial or irregular scan structures, and expose validated raw data to the rest of the application.

## 2. Background & Problem Statement

The overall product depends on correctly interpreting Privado scan output in the browser. If file loading and validation are weak, every downstream screen becomes unreliable because it will be built on malformed or misunderstood data. The spec also calls out important structure constraints in the JSON: taxonomy records are separate from evidence records, some fields are often null, some sections may be missing, and future scan variants may introduce unsupported shapes. Phase One therefore needs to create a stable ingestion boundary before normalization, querying, and higher-level screens are implemented.

## 3. Goals & Non-Goals

### Goals

- Let a user select a local `privado.json` file in the browser and parse it entirely client-side.
- Validate the top-level shape and core record families with runtime checks that tolerate optional or null-heavy fields.
- Distinguish between fatal load failures and non-fatal scan-quality warnings.
- Store parsed raw scan data in application state so later phases can normalize it without reparsing.
- Keep the implementation compatible with both static hosting and direct `file://` execution.

### Non-Goals

- Normalizing the raw scan into the final semantic index
- Implementing the Overview, Data Types, Endpoints, Flow Explorer, Files, or Findings screens
- Building export support
- Adding complex React component tests or browser automation
- Introducing any backend or remote upload flow

## 4. Users & Use Cases

- Engineer reviewing a repository scan: loads a local `privado.json` and needs a clear signal that the file is valid enough to continue.
- Privacy or security reviewer: loads a partial or irregular scan and needs warnings that explain what data may be missing or degraded.
- Developer working locally from disk: opens the built app from `file://`, selects a scan file, and expects the upload and validation flow to work without a dev server.

## 5. UX / UI Requirements

- The landing state must provide a clear local file picker for `privado.json`.
- The UI must show a distinct success, error, or warning state after file selection.
- Fatal validation errors must explain why the file cannot be used.
- Non-fatal warnings must explain what parts of the scan are partial, missing, unknown, or sparse.
- The UI should not imply that downstream analysis screens are available until the parsed data is present.
- Error and warning copy should remain plain and evidence-oriented rather than speculative.

## 6. Functional Requirements
Requirements are found in requirements.yml

## 7. Acceptance Criteria (Testable)
Requirements are found in requirements.yml

## 8. Non-Functional Requirements

- All parsing and validation must remain client-side.
- The phase must preserve compatibility with direct `file://` execution of the built artifact.
- Validation logic must tolerate optional and null-heavy fields without crashing.
- The implementation should be structured so later normalization logic can consume parsed raw data without reparsing the file.
- Automated verification should focus on lower-level logic such as schema validation and warning generation rather than component-heavy UI tests.

## 9. Data, Interfaces & Dependencies

- Input interface: browser file selection of a user-provided JSON file.
- Primary data dependency: the raw `privado.json` structure described in `docs/spec.md`.
- Recommended dependency: a lightweight runtime validator such as `zod`.
- Output interface from this phase: validated raw scan payload plus structured warnings and fatal error information in app state.
- Future downstream dependency: Phase Two normalization logic will consume the parsed raw payload produced here.

## 10. Repository & Platform Considerations

- The repository is a static React + TypeScript app built with `esbuild`.
- Production output must remain `dist/index.html` and `dist/app.js`.
- The repo explicitly avoids backend assumptions.
- The harness testing guidance favors unit tests for non-UI logic and avoids complex React testing infrastructure.
- The product spec expects graceful handling of invalid JSON, missing keys, empty sections, null fields, and unsupported future scan variants.
- Local disk execution is a core platform constraint and must not regress during this phase.

## 11. Feature Flagging, Rollout & Migration

No feature flags present in this work item

## 12. Telemetry & Success Metrics

N/A

## 13. Risks & Mitigations

- Runtime validation is too strict and rejects usable scans: model optional and nullable fields conservatively and reserve fatal failures for truly unusable files.
- Runtime validation is too loose and allows corrupted state into later phases: validate required top-level sections and core collection types before accepting the file.
- The file-loading flow works only in served mode: keep browser APIs and bundle output compatible with direct `file://` execution and manually verify that path.
- Warning output becomes noisy or vague: group warnings into concrete categories such as missing sections, unsupported sink types, empty flow groups, and null-heavy metadata.

## 14. Open Questions & Assumptions

### Open Questions

- Should Phase One include a small developer-only sample fixture wired into the app for faster manual iteration, or should that remain internal to tests only?
- Which exact top-level sections should be treated as required versus merely warning-producing when absent?

### Assumptions

- The current scan format described in `docs/spec.md` is the primary shape to support first.
- Future phases will build on a single parsed raw-scan state object rather than reparsing file contents per screen.
- It is acceptable in this phase to expose parsed-state details in a simple bootstrap UI rather than a polished production screen.

## 15. QA Plan

- Automated validation:
  - unit tests for runtime schema validation
  - unit tests for warning generation from partial scan fixtures
  - `npm run typecheck`
  - `npm run build`
- Manual validation:
  - open `dist/index.html` from disk and verify the file-selection flow still works
  - load a valid `privado.json` and confirm success state
  - load malformed JSON and confirm fatal error state
  - load a partial JSON fixture and confirm non-fatal warnings are shown

## 16. Definition of Done

- [ ] PRD sections complete
- [ ] requirements.yml captured and valid
- [ ] validation passes
