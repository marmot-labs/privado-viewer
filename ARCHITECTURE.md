# Architecture

## System Map

`privado-viewer` is a static browser application with no backend service. A user loads a local `privado.json` file in the browser, the app parses and normalizes it into an in-memory semantic index, and the UI renders investigative views over that index.

The intended architecture has four layers:

1. Input layer
   - local file selection
   - JSON parsing
   - runtime validation
   - warning generation
2. Domain layer
   - normalized entities for source types, sink types, occurrences, endpoints, flow paths, flow steps, and file summaries
   - derived counts and summaries
   - query and export helpers
3. State layer
   - loaded scan state
   - shared query state
   - screen navigation
   - detail drawer state
   - URL and local-storage persistence
4. Presentation layer
   - app shell
   - reusable search and filtering controls
   - screen-level views for Overview, Data Types, Endpoints, Flow Explorer, Files, and Findings

## Runtime Boundaries

- Browser-only execution
- No API server
- No server-side persistence
- Static build output only
- Tailwind currently loaded from CDN at runtime

## Current Repository State

- React + TypeScript scaffold exists
- `esbuild` produces `dist/index.html` and `dist/app.js`
- the built artifact works from `file://`
- product scope is defined in `docs/spec.md`
- phased delivery is defined in `docs/plan.md`

## Planned Data Flow

1. User chooses a local `privado.json` file.
2. Raw JSON is parsed and runtime-validated.
3. Raw structures are normalized into canonical in-memory entities.
4. Derived selectors compute filtered lists, summaries, and cross-links.
5. Shared query state drives all screens.
6. Export helpers serialize the current investigative slice as CSV or JSON.

## Key Constraints

- `sources` and `sinks` are metadata layers, not the main evidence records.
- `processing`, `sinkProcessing`, `collections`, and `dataFlow` contain the concrete evidence.
- Null and incomplete metadata are expected and must not crash the UI.
- Parse and normalize once per file load and avoid recomputing heavy structures during render.
- Missing sections should degrade gracefully into empty or unavailable views.
