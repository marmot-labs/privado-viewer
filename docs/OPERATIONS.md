# Operations

<!-- AC-004: release-readiness build, hosting, and regression guidance -->

## Observability

- No production observability provider is configured yet.
- Runtime failures should be surfaced through in-app error states and console diagnostics during development.
- Any future telemetry should remain optional and compatible with a static hosting model.

## Performance

- Target scan load and normalization time is under 1 second for files around 1 MB.
- Parse and normalize once per file load, then reuse memoized derived structures.
- Avoid re-flattening flow paths during render.
- Consider list virtualization only if real data volume justifies it.

## Rollout

- Primary local mode: open `dist/index.html` directly from disk.
- Secondary local mode: `npm run dev` during iterative development.
- Deployment target: static hosting that serves the built `dist/` directory.
- No server rollout coordination is required because there is no backend runtime.

## Static Hosting Notes

- Build with `npm run build`.
- Publish the contents of `dist/` as static files.
- The required runtime artifact shape is:
  - `dist/index.html`
  - `dist/app.js`
- No rewrite rules, API proxying, or backend environment are required.

## Regression Checklist

- Run:
  - `npm test`
  - `npm run typecheck`
  - `npm run build`
- Verify local disk mode by opening `dist/index.html` directly.
- Verify dev mode with `npm run dev`.
- Verify a representative `privado.json` still:
  - loads successfully
  - restores supported view state from URL and local storage
  - clears stale selections safely
  - shows parse and normalize timing after successful load
  - exports CSV and JSON from active screens
