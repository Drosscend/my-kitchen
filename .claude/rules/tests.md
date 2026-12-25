---
paths:
  - 'tests/**'
  - 'inertia/**/*.spec.ts'
---

# Tests

- Test the application: the rules and edge cases of each operation; security (every refusal of a right, a household out of reach of a stranger, tokens and OAuth); non-trivial queries, such as search and filters.
- Do not test the interface, in components or in a browser, nor the tooling, lint rules included, nor what TypeScript, the lint or the build already check.
- Japa tests the Actions, Queries and domain in `tests/unit`, and the routes in `tests/functional`. Test the operation first, then only the essential delivery behavior. A rule that runs in the browser, such as a timer or a unit conversion, has its spec next to its file in `inertia/`.
- A group that writes to the database calls `resetState()` in `group.each.setup`. A new table that does not hang off `users` or `households` by a cascading key is emptied in `resetDatabase()`.
- The API client follows no redirect and sends a CSRF token with every request. Shared helpers live in `tests/helpers`.
- `tests/functional/shared/signed_out.spec.ts` and `tests/functional/households/other_household.spec.ts` read every route from the router, to keep visitors and strangers out. List a new route there only if it is public, and give the second one a real id for a new kind of object.
- A new list of names a person reads joins `tests/unit/shared/translations.spec.ts`, or a missing message shows its identifier.
- A new MCP tool that takes an id joins the calls of `tests/functional/mcp/other_household.spec.ts`.
- Two operations that race are tested with one holding its transaction open, as `overlap` of `tests/helpers/overlap.ts` does: `Promise.all` proves nothing.
