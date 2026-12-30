---
paths:
  - '**/*.{ts,tsx}'
---

# Code

- No comment by default. One stays only where, without it, someone would break a business rule, a security measure, an external constraint or a workaround. It is made of plain, complete sentences, two lines at most, above the code it is about. Files that come from the AdonisJS starter kit or a generator keep their comments.
- A comment never says again what a name says: remove it, or make the name clear. None announces a step or a section, nor describes a component, a prop or a part of its JSX.
- Names carry no abbreviations. A function that acts starts with a verb, such as `sendEmail`; one that computes is named after its result, such as `deadlineOf`. A boolean starts with `is`, `has`, `can`, `should` or a similar verb.
- Do not rewrite what a dependency already does (AdonisJS, Kysely, VineJS, Inertia, UI SDK, Luxon, TipTap): read its documentation or its types in `node_modules` before writing a helper.
- A few lines repeated in two places stay where they are. The same preparation written a third time moves to the module that owns it.
- What belongs together is declared together: a column holds its heading and its value in one object, never in two lists that must keep the same order.
- Write a value or a piece of schema where it is used. A constant needs several uses and a rule of the domain to name, such as `INVITATION_VALIDITY_DAYS`; never spread shared fields into schemas, except those several MCP tools describe to the assistant.
- Business logic lives in the Action, Query or domain object of its capability, never in a controller, a transformer or a React component. Move it into the existing file that owns it before creating one. The browser does not recompute a rule the server knows: the transformer sends the computed value.
- Do not declare a type that only relays data between two pieces of code. Derive it from its source: `types/db.ts`, a VineJS validator, a transformer (`Data.*` on the client), the return type of a Query or an Action.
- `src/core` holds the plain functions the server and the browser share, for dates, text and quantities. Dates are read, compared and formatted with Luxon. A calendar day is a `yyyy-MM-dd` text, and the current one is `today(timeZone)` of `#core/dates`, by the clock of the account.
- Tailwind classes are written on the element they style, never in a constant, an object or a function that returns them: a look used twice becomes a component. Merge them with `cn`.
- No unused export, file, prop or dependency, and no commented out code.
