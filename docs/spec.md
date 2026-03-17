# Privado JSON Viewer Spec

## Purpose

Build a static, client-side React + TypeScript application that loads a `privado.json` scan result and lets a user navigate, search, and understand the privacy findings without relying on Privado's hosted dashboard.

The app is intended to answer practical analysis questions such as:

- What sensitive data types were detected in this repository?
- Where in the codebase is a given data type defined or used?
- Which endpoints accept or expose a given sensitive field?
- Which storage sinks read or write a given data type?
- Which data types reach third-party services?
- Which data types appear in logs or other leakage sinks?
- What is the exact source-to-sink path for a finding?
- Which files, modules, controllers, entities, or services are most involved in privacy-relevant flows?

This spec is based on the current `privado.json` in this repository, which includes:

- 11 source types
- 3 sink types
- 33 source occurrences
- 16 sink occurrences
- 25 endpoint occurrences
- 161 storage flow paths
- 8 third-party flow paths
- 6 leakage flow paths

## Product Scope

### In Scope

- Static web app with no backend
- Local file upload for `privado.json`
- Client-side parsing, indexing, filtering, and search
- Navigation by source, sink, endpoint, file, and path
- Detailed path inspection with code excerpts from the JSON
- Export of filtered result sets
- Saved view state in URL and local storage

### Out of Scope

- Re-running Privado scans
- Editing findings
- Writing results back to source files
- Full source-code browsing beyond excerpts embedded in the JSON
- Multi-repo aggregation
- Authentication or server persistence

## Primary User Goals

The UI must let a user answer the kinds of exploratory questions implied by the pasted homework/request:

1. Inventory questions
   - What sensitive data exists here?
   - How much of each kind exists?
   - Which categories are highest risk?

2. Exposure questions
   - Which endpoints take or expose sensitive data?
   - Which controllers or modules are handling that data?

3. Flow questions
   - Where does a given data type flow?
   - Does it go to the database, logs, or a third party?
   - What are the exact code steps along the path?

4. File-oriented questions
   - Show all privacy-relevant findings in a given file.
   - Which files appear most often in paths?

5. Sink-oriented questions
   - What reaches `fast2sms.com`?
   - What reaches JPA reads and writes?
   - What is logged to console or warning logs?

6. Validation questions
   - Is a finding supported by concrete file/line evidence?
   - Does a path look plausible, heuristic, or noisy?

## Key Constraints From The JSON

The app must reflect the actual structure and quality of the scan data:

- `sources` and `sinks` are taxonomy definitions, not the main evidence records.
- Concrete source hits are in `processing`.
- Concrete sink hits are in `sinkProcessing`.
- Endpoint mappings are in `collections`.
- End-to-end flows are in `dataFlow`.
- Some fields are often null, including `sourceName`, `sinkName`, `policyName`, and `severity`.
- Some findings are heuristic and may look noisy or indirect.
- Code excerpts are present, but full file contents are not.

The UX should therefore bias toward:

- showing the raw evidence clearly
- exposing the path chain explicitly
- allowing quick filtering and cross-checking
- avoiding overconfident labels where the JSON is incomplete

## Information Architecture

The application will have six primary screens:

1. Overview
2. Data Types
3. Endpoints
4. Flow Explorer
5. Files
6. Findings

There will also be a reusable detail drawer/modal for drill-down on any record.

## Screen-by-Screen Spec

## 1. Overview Screen

### Purpose

Give the user immediate orientation after loading a file.

### Required Content

- Scan metadata card
  - repo name
  - language
  - scan timestamp
  - scan versions
  - commit id
  - branch name
  - original scan path
- Summary metrics
  - source type count
  - sink type count
  - source occurrence count
  - sink occurrence count
  - endpoint occurrence count
  - storage path count
  - third-party path count
  - leakage path count
- Top sensitive data types by evidence count
- Top sinks by path count
- Top files by total privacy evidence count
- Module distribution
  - `BackOfficeSystem`
  - `OnlineBanking`
  - `BankData`
  - `TransactionScheduling1`
- “Questions I Can Answer” shortcuts
  - What reaches third parties?
  - What endpoints handle account data?
  - What leaks to logs?
  - Show me flows for Account Password.

### Interactions

- Clicking a metric routes to the relevant filtered screen.
- Clicking a data type routes to Data Types with that source selected.
- Clicking a sink routes to Flow Explorer filtered to that sink.
- Clicking a file routes to Files filtered to that path.

### Success Criteria

The user can tell within a few seconds:

- whether the file loaded correctly
- what major kinds of evidence are present
- which areas are likely worth investigating first

## 2. Data Types Screen

### Purpose

Browse all sensitive source types and inspect where each one appears.

### Primary Layout

- Left pane: filterable source list
- Main pane: selected source detail
- Right drawer: optional record detail

### Source List Columns

- source id
- display name
- category
- sensitivity
- source occurrence count
- endpoint occurrence count
- path count to storages
- path count to third parties
- path count to leakages
- file count

### Source Detail Tabs

1. Summary
   - category
   - sensitivity
   - linked sinks
   - linked endpoints
   - files involved

2. Code Occurrences
   - all `processing` occurrences for the selected source
   - file path, line, column, sample, excerpt

3. Endpoints
   - all `collections` occurrences for the selected source
   - endpoint, controller file, line, excerpt

4. Flows
   - all `dataFlow` path groups for the selected source
   - grouped by sink type and sink id

5. Files
   - all files touched by this source across occurrences and flow paths

### Filters

- category
- sensitivity
- has endpoint exposure
- has third-party flow
- has leakage flow
- module
- file path substring

### Questions This Screen Must Answer

- Where does `AccountPassword` appear?
- Which endpoints handle `AccountID`?
- Which data types flow to `fast2sms.com`?
- Which data types are only seen in DB paths?

## 3. Endpoints Screen

### Purpose

Answer questions about inbound or exposed data at the web layer.

### Data Source

Derived from `collections`, especially `Collections.Annotation.Spring`.

### Primary Layout

- Table of endpoints
- Detail panel for selected endpoint

### Endpoint Table Columns

- endpoint path
- HTTP annotation if derivable from excerpt
- file path
- line number
- source count
- source categories
- module
- controller/class guess

### Endpoint Detail Content

- endpoint path
- controller file and line
- code excerpt
- all mapped sensitive sources
- grouped by category and sensitivity
- links to related flows and files

### Filters

- endpoint substring
- module
- source category
- sensitivity
- source id

### Questions This Screen Must Answer

- Which endpoints accept personal identification data?
- Which endpoints in `OnlineBanking` handle account identifiers?
- Which controller methods are associated with multiple sensitive fields?

## 4. Flow Explorer Screen

### Purpose

Inspect source-to-sink flows in detail.

### Primary Layout

- Filter bar
- Flow results list
- Path timeline viewer
- Evidence drawer

### Flow Result Card/Table Columns

- source id
- source display name
- sink id
- sink name
- sink type
- path count
- module coverage
- endpoint presence
- DB metadata or API URL where available

### Path Timeline Viewer

Each path is rendered as an ordered list of steps:

- file path
- line and column
- sample
- excerpt
- inferred role of step
  - source
  - intermediate propagation
  - endpoint/controller
  - sink call

### Flow Groupings

- by sink type
- by sink id
- by source id
- by file

### Filters

- source id
- source category
- sink type
- sink id
- module
- file path substring
- endpoint substring
- path length

### Questions This Screen Must Answer

- Show all flows from `AccountPassword`.
- Show all third-party flows.
- Show all DB write flows.
- Show me the exact path from a source field to `SmsService`.
- Show me everything that reaches logs.

## 5. Files Screen

### Purpose

Let the user investigate privacy findings from a file-centric perspective.

### Primary Layout

- File list sorted by evidence count
- Selected file summary
- Evidence tabs

### File List Columns

- file path
- module
- source occurrence count
- sink occurrence count
- endpoint occurrence count
- flow step count
- unique source count
- unique sink count

### File Detail Tabs

1. Summary
   - counts by evidence type
   - top sources
   - top sinks

2. Source Occurrences
   - `processing` hits in the file

3. Sink Occurrences
   - `sinkProcessing` hits in the file

4. Endpoint Occurrences
   - `collections` hits in the file

5. Flow Steps
   - all path steps in the file

### Questions This Screen Must Answer

- What privacy-relevant findings exist in `SmsService.java`?
- Which files in `BackOfficeSystem` are most involved?
- Which files combine endpoint handling and sink operations?

## 6. Findings Screen

### Purpose

Provide a unified evidence browser across all record types.

### Record Types Included

- source occurrence
- sink occurrence
- endpoint occurrence
- flow path
- flow path step

### Default Columns

- record type
- source id
- sink id
- endpoint
- file path
- line
- module
- sample

### Filters

- global text search
- record type
- source id
- sink id
- endpoint
- module
- file path

### Use Cases

- rapid ad hoc searching
- validating whether a term appears in excerpts
- cross-checking a questionable flow or heuristic match

## Global UX Requirements

### Global Search

A persistent search box must search across:

- source ids and names
- sink ids and names
- endpoint strings
- file paths
- excerpt text
- sample text

### Detail Drawer

Any row/card can open a detail drawer with:

- canonical IDs
- file path
- line and column
- excerpt
- related source
- related sink
- related endpoint
- related paths
- export/copy actions

### Saved Views

The app must preserve:

- current screen
- filters
- search query
- selected row/item

in both URL query parameters and local storage.

### Export

Support exporting current filtered results as:

- CSV for tabular lists
- JSON for path and evidence records

## Data Model

The app should parse the raw JSON into normalized client-side entities.

## Raw Input Types

The loader should keep the raw JSON available for debugging, but the UI should operate on normalized types.

```ts
type RawPrivadoJson = {
  repoName: string;
  language: string;
  createdAt: number;
  localScanPath: string;
  privadoCLIVersion: string;
  privadoCoreVersion: string;
  privadoMainVersion: string;
  privadoLanguageEngineVersion: string;
  gitMetadata: {
    branchName: string;
    commitId: string;
    remoteUrl: string;
  };
  sources: RawSourceTaxonomy[];
  sinks: RawSinkTaxonomy[];
  processing: RawProcessingRecord[];
  sinkProcessing: RawSinkProcessingRecord[];
  collections: RawCollectionRecord[];
  dataFlow: RawDataFlow;
  probableSinks: string[];
  violations: RawViolation[];
};
```

## Normalized Entity Types

```ts
type SourceType = {
  id: string;
  name: string;
  category: string | null;
  sensitivity: string | null;
};

type SinkType = {
  id: string;
  name: string;
  sinkType: "storages" | "third_parties" | "leakages" | "internal_apis" | "miscellaneous" | "unknown";
  category: string | null;
};

type EvidenceRef = {
  filePath: string;
  line: number | null;
  column: number | null;
  sample: string | null;
  excerpt: string | null;
  argumentsText: string | null;
  module: string | null;
};

type SourceOccurrence = {
  id: string;
  sourceId: string;
  evidence: EvidenceRef;
};

type SinkOccurrence = {
  id: string;
  sinkId: string;
  evidence: EvidenceRef;
};

type EndpointOccurrence = {
  id: string;
  collectionId: string;
  endpoint: string | null;
  sourceId: string;
  evidence: EvidenceRef;
};

type FlowStep = {
  id: string;
  order: number;
  flowPathId: string;
  evidence: EvidenceRef;
  inferredRole: "source" | "intermediate" | "endpoint" | "sink";
};

type FlowPath = {
  id: string;
  sourceId: string;
  sinkId: string;
  sinkType: "storages" | "third_parties" | "leakages" | "internal_apis" | "miscellaneous" | "unknown";
  apiUrls: string[];
  dbDetails: {
    dbName: string | null;
    dbVendor: string | null;
    dbLocation: string | null;
    dbOperation: string | null;
    configFile: string | null;
    schema: string | null;
  } | null;
  stepIds: string[];
  moduleSet: string[];
  endpointSet: string[];
};

type FileSummary = {
  filePath: string;
  module: string | null;
  sourceOccurrenceIds: string[];
  sinkOccurrenceIds: string[];
  endpointOccurrenceIds: string[];
  flowStepIds: string[];
  sourceIds: string[];
  sinkIds: string[];
};

type AppIndex = {
  sourceTypesById: Record<string, SourceType>;
  sinkTypesById: Record<string, SinkType>;
  sourceOccurrencesById: Record<string, SourceOccurrence>;
  sinkOccurrencesById: Record<string, SinkOccurrence>;
  endpointOccurrencesById: Record<string, EndpointOccurrence>;
  flowStepsById: Record<string, FlowStep>;
  flowPathsById: Record<string, FlowPath>;
  fileSummariesByPath: Record<string, FileSummary>;
  probableSinks: string[];
};
```

## Derived Fields

The normalization layer must derive:

- `module` from leading file path segment
- source occurrence counts by source id
- sink occurrence counts by sink id
- endpoint counts by source id and endpoint
- path counts by source id and sink id
- file heat scores
- top sink/source/file summaries

## Normalization Rules

1. Use taxonomy records in `sources` and `sinks` as the canonical metadata layer.
2. Use `processing` and `sinkProcessing` as the canonical occurrence layer.
3. Use `collections` as the endpoint mapping layer.
4. Flatten `dataFlow` into `FlowPath` and `FlowStep` records.
5. Preserve null or missing labels rather than inventing values.
6. Derive display names from IDs only when canonical names are absent.
7. Preserve raw excerpts exactly as received.

## Query Model

The frontend should support these query primitives:

```ts
type QueryState = {
  searchText: string;
  sourceIds: string[];
  sinkIds: string[];
  sinkTypes: string[];
  categories: string[];
  sensitivities: string[];
  modules: string[];
  endpoints: string[];
  filePathSubstring: string;
  recordTypes: string[];
  hasThirdPartyFlow: boolean | null;
  hasLeakageFlow: boolean | null;
  hasEndpointExposure: boolean | null;
};
```

Every primary screen should map cleanly onto this shared query state.

## Search Behavior

Search ranking should prioritize:

1. exact source id match
2. exact sink id match
3. exact endpoint match
4. file path match
5. source/sink name match
6. excerpt/sample text match

Search results should identify which field matched.

## Recommended Component Structure

```ts
App
  FileLoader
  AppShell
    GlobalSearch
    FilterBar
    OverviewScreen
    DataTypesScreen
    EndpointsScreen
    FlowExplorerScreen
    FilesScreen
    FindingsScreen
    DetailDrawer
```

## Parsing And Validation

Use Zod or equivalent runtime validation to:

- reject obviously invalid files
- tolerate missing optional fields
- show non-fatal warnings for partial data

Loader warnings should include:

- missing expected sections
- null-heavy metadata fields
- unsupported sink types
- empty flow groups

## Performance Requirements

The current file is small enough for client-side use, but the app should still:

- parse once on load
- normalize once
- memoize derived summaries
- virtualize long tables if needed
- avoid re-flattening paths during render

Target:

- file load and normalization under 1 second for files around 1 MB
- UI interactions under 100 ms for common filters

## Error Handling

The app must handle:

- invalid JSON
- missing top-level keys
- empty sections
- null fields
- unsupported future scan variants

Failures should degrade gracefully:

- hide unavailable screens if a section is absent
- show “data not present in this scan” rather than throwing

## Acceptance Criteria

The app is successful if a user can, without external tools:

1. Load `privado.json` and see scan metadata.
2. Find all sensitive data types detected in the repo.
3. Select a source type and see its code occurrences.
4. See which endpoints handle that source type.
5. See whether that source reaches DB, third-party, or leakage sinks.
6. Open a concrete flow path and inspect each code step.
7. Search by file path, endpoint, source id, or sink id.
8. Investigate a file like `SmsService.java` from a file-centric view.
9. Export filtered findings.
10. Preserve view state while navigating.

## Stretch Features

These are useful but not required for MVP:

- side-by-side path comparison
- heuristic confidence badges
- bookmarkable named investigations
- diffing two scan files
- optional upload of source tree to provide full file viewer beside excerpts

## MVP Recommendation

Phase 1 should include:

- file loader
- overview
- data types screen
- endpoints screen
- flow explorer
- files screen
- global search
- detail drawer
- CSV/JSON export

This is enough to answer the exploratory and navigation questions that motivated the tool in the first place.
