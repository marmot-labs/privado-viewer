# AGENTS

Use this file as the table of contents for repository-local harness context.

## Repository Summary

This repository hosts `privado-viewer`, a static single-page React and TypeScript application for loading, exploring, searching, and exporting findings from a local `privado.json` scan result.

The built artifact is intentionally simple:

- `dist/index.html`
- `dist/app.js`

The application must remain usable both from static hosting and when `dist/index.html` is opened directly from disk via `file://`.

## Product Context

- Product scope source of truth: `docs/spec.md`
- High-level implementation roadmap: `docs/plan.md`
- Future work-item plans: `docs/exec-plans/current/`

## Repository Map

- `src/`: React application code
- `scripts/`: build and dev tooling
- `docs/spec.md`: product specification
- `docs/plan.md`: phased implementation plan
- `dist/`: generated static output

## Harness Context Files

- `ARCHITECTURE.md`: system shape and runtime boundaries
- `harness.yml`: harness capability contract
- `docs/STACK.md`: language, framework, and storage choices
- `docs/TOOLING.md`: commands and required gates
- `docs/TESTING.md`: verification strategy
- `docs/OPERATIONS.md`: rollout and performance expectations
- `docs/FRONTEND.md`: UI implementation rules
- `docs/BACKEND.md`: explicit no-backend boundary
- `docs/PRODUCT_SENSE.md`: user goals and product priorities
- `docs/CODEREVIEW.md`: review focus
- `docs/ISSUE_TRACKING.md`: current planning workflow

## Working Notes

- Favor domain-level correctness over premature UI complexity.
- Keep runtime dependencies minimal unless they materially reduce implementation risk.
- Do not introduce server assumptions into the architecture without updating the contract docs.
