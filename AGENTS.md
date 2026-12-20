# AGENTS.md

Mon Garde-Manger: kitchen inventory, shopping list, recipes and a shared cooking mode, one account per user, with an MCP server for assistants. AdonisJS 7, Inertia 3 with React 19, Kysely on PostgreSQL, deployed with Dokploy.

<critical>
- Use npm and keep `package-lock.json` in sync.
- Oxlint and Oxfmt are the only lint and format tools. `oxlint.config.ts` and `oxfmt.config.ts` extend the `@boringnode/tooling` presets; `tools/oxlint/project-style` holds only the rules they lack. A rule is turned off in a config override with its reason, never by a directive in the code.
- `.adonisjs/`, `types/db.ts` and `inertia/cn_tables.ts` are generated: run `node ace codegen` and `npm run db:codegen`; the `cn` Vite plugin rewrites the last one.
- `inertia/components/ui/` is shadcn registry code: never reformat, lint or clean it, only adapt an import path.
- Identifiers, file names, URL segments and comments are in English; every text a user sees is in French.
</critical>

## Read first

- [Architecture](docs/architecture/application.md) before adding a controller, Action, Query, repository or domain object.
- [Code quality](docs/code-quality.md) before writing or reviewing code.
- [Glossary](CONTEXT.md) before naming a domain concept.
- [Decisions](docs/adr) for the reasons behind the structure.

## Structure

- `app/<capability>` delivers HTTP and Inertia; `src/<capability>` holds the Actions, Queries, domain and repositories. `src` never imports `app` or `inertia`.
- The capabilities are `identity`, `households` (the people sharing a kitchen), `inventory` (pantry and shopping list), `recipes`, `cooking` and `notifications`. They depend on each other in one direction ([ADR 0015](docs/adr/0015-one-way-dependencies-between-capabilities.md)), which the `capability-dependency-order` lint rule checks.
- `utils/` holds plain functions shared by the server and the browser (dates, text): with `types/`, the only code that crosses that boundary.
- `app/mcp` adapts the MCP SDK to the same Actions and Queries, one stateless server per request bound to the token owner. `app/oauth` mounts the authorization server that issues those tokens.

## Interface

- Pages live in `inertia/pages`, built from `inertia/components/ui` and the theme of `inertia/css/app.css` (light only; magnet colours `mustard`, `tomato`, `sage`, `cornflower`, `cinnamon`; utilities `magnet`, `highlight`, `paper-stack`, `ruled`, `page-width`).
- Tailwind classes live in `className` only, never in a constant or a lookup table: a variant goes through a `data-*` attribute, a colour through `data-swatch`, a grid shared by siblings through a CSS variable on their parent, a recurring block through an `@utility`.
- Dialogs use `DialogSheet`, docked to the bottom on phones. Recipe steps and notes are edited with TipTap.
- Navigate and submit with `Link`, `Form` and `useRouter` of `@adonisjs/inertia/react` and a route name.
- Search boxes filter through `search` of `inertia/search.ts`. Dates go through `#utils/dates`. React Compiler is on: no `useMemo`, `useCallback` or `memo`.
- The landing page, the feature pages and the legal notice are rendered on the server ([ADR 0013](docs/adr/0013-render-the-indexed-pages-on-the-server.md)): nothing read from `window`, the clock or the local time zone during render; the current day is the `today` shared prop.

## Verification

Run `npm run lint && npm run format && npm run typecheck && npm test` before committing. Tests need the Postgres of `compose.yaml` and a `my_kitchen_test` database. Use Conventional Commits, in English.
