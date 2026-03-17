# Product Sense

## Product Goals

- Let a user inspect a local `privado.json` without relying on the Privado hosted dashboard.
- Help users answer exploratory privacy-analysis questions quickly:
  - what sensitive data exists
  - where it appears in code
  - which endpoints handle it
  - where it flows
  - which files are most privacy-relevant
- Present evidence clearly enough for users to validate whether a finding is plausible or noisy.
- Preserve investigative momentum with fast search, filtering, drill-down, and export.

## Primary Users

- engineers reviewing repository privacy findings
- security or privacy reviewers validating sink and flow behavior
- developers who want a local, portable analysis UI

## Product Boundaries

- No scan execution
- No finding edits
- No source-file write-back
- No multi-repo aggregation
- No authentication or backend persistence
