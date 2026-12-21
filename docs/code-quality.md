# Code quality

These rules complete the [architecture](architecture/application.md) and the lint, which is the `@boringnode/tooling` preset plus the project rules of `tools/oxlint/project-style`. They favour simple, well ordered code over many small files.

## Comments

Write a comment only when it says why: an external constraint, a library bug worked around, an invariant the code cannot show. A function that carries its name well needs none. Remove comments that paraphrase the code, section titles, doc comments that repeat a signature, and commented out code.

## Names

A name says what the value is in the words of [the glossary](../CONTEXT.md), without abbreviations. A boolean starts with `is`, `has`, `can`, `should` or a similar verb.

## Libraries before code

Do not rewrite what a dependency already does: date-fns for every calendar computation, Kysely, VineJS, AdonisJS, Inertia, Base UI and the shadcn components, TipTap. Look in their documentation before writing a helper.

## Duplication

A few lines repeated in two places stay where they are: do not extract a four line helper that only links them. Generic utilities (dates, text, plurals, formatting) are the exception and live in `utils/`, which both the server and the browser import. Business logic lives in one place, in the capability that owns it.

## Where business logic goes

Business logic lives in the Action, Query or domain object of its capability, never in a controller, a transformer or a React component. Move it into the existing file that owns it before creating a new one. Lengths and formats are written once, in the validator of the Action, and what a user may do in a household is asked to `HouseholdRoleQuery`, never compared by hand ([ADR 0018](adr/0018-self-contained-operations.md)). The browser does not recompute a rule the server knows: the transformer sends the computed value.

A capability may call the Action or Query of a capability below it instead of duplicating it, never one above it ([ADR 0015](adr/0015-one-way-dependencies-between-capabilities.md)). It never reaches into another capability's repository, nor into its tables beyond the reads ADR 0015 lists.

## Queries

A Kysely query is written in full where it runs. Do not keep a query, a query fragment or a shared builder in a constant or a helper reused by other code.

## Types

Do not declare a type or an interface that only relays data between two pieces of code. Derive it from its source instead: `types/db.ts`, a transformer, the return type of a Query or an Action.

## Dead code

No unused export, file, prop or dependency.
