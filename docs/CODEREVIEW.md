# Code Review

## Policy

- Review parsing, normalization, query behavior, and export semantics first.
- Treat regressions in local `file://` execution as high-severity issues.
- Prefer focused diffs that separate domain logic from presentation changes where possible.

## Review Guides

- Check that raw JSON is not read directly from multiple screens when normalized entities should be used.
- Check that null and partial scan data are handled without crashes or misleading labels.
- Check that new dependencies are justified against the repository’s static-build goal.
- Check that `npm run typecheck` and `npm run build` still pass.
