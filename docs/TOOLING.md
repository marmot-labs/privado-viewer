# Tooling

## Commands

- `npm install`
  - install application dependencies
- `npm run dev`
  - run the esbuild watch server against `dist/`
- `npm run build`
  - generate the static production artifact
- `npm test`
  - run the non-UI unit test suite
- `npm run typecheck`
  - run the TypeScript compiler without emitting output

## Required Gates

- `npm test` must pass for domain-layer changes.
- `npm run typecheck` must pass before merging meaningful code changes.
- `npm run build` must succeed and continue producing `dist/index.html` and `dist/app.js`.

## Tooling Guidance

- Prefer small, local tooling over heavyweight frameworks.
- Keep the build compatible with direct `file://` execution of `dist/index.html`.
- Avoid introducing a required backend or proxy unless the product scope changes.
