---
paths:
  - '**/*.{ts,tsx}'
---

# Code

- Write a comment only when it says why: an external constraint, a library bug worked around, an invariant the code cannot show. None that paraphrases the code, titles a section or repeats a signature.
- Names carry no abbreviations. A boolean starts with `is`, `has`, `can`, `should` or a similar verb.
- Do not rewrite what a dependency already does (AdonisJS, Kysely, VineJS, Inertia, UI SDK, date-fns, TipTap): read its documentation or its types in `node_modules` before writing a helper.
- A few lines repeated in two places stay where they are: do not extract a helper that only links them.
- Write a value or a piece of schema where it is used. A constant needs several uses and a rule of the domain to name, such as `INVITATION_VALIDITY_DAYS`; never spread shared fields into schemas, except those several MCP tools describe to the assistant.
- Business logic lives in the Action, Query or domain object of its capability, never in a controller, a transformer or a React component. Move it into the existing file that owns it before creating one. The browser does not recompute a rule the server knows: the transformer sends the computed value.
- Do not declare a type that only relays data between two pieces of code. Derive it from its source: `types/db.ts`, a VineJS validator, a transformer (`Data.*` on the client), the return type of a Query or an Action.
- `utils/` holds the plain functions the server and the browser share, for dates and text. Dates go through `#utils/dates`: a calendar day is a `yyyy-MM-dd` text, and the current one is `today()`, in Paris.
- No unused export, file, prop or dependency, and no commented out code.
