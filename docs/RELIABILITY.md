# Reliability

## Expectations

- The application should fail gracefully on malformed or partial scan files.
- Missing sections should degrade into unavailable views or empty states, not crashes.
- Local static execution from `file://` is a core reliability requirement.
