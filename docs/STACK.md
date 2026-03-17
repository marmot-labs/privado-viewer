# Stack

## Languages

- TypeScript for application code and build scripts
- HTML for the static shell
- Tailwind utility classes loaded from CDN
- JavaScript browser bundle generated for production
- Markdown for product and harness documentation

## Frameworks

- React
- React DOM
- Zod
- esbuild
- TypeScript compiler
- Vitest

## Storage

- No backend database
- No server-side persistence
- Browser memory for loaded scan data
- URL query parameters for shareable view state
- Local storage for restoring recent UI state

## Architectural Implications

- All scan parsing and analysis logic must run client-side.
- The domain and selector layers are core product infrastructure because there is no backend query engine.
- New dependencies should be justified against the goal of keeping the static build simple and disk-runnable.
