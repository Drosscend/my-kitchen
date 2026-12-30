# AGENTS.md

Mon Garde-Manger: a kitchen inventory, a shopping list, recipes and a shared cooking mode, kept by households, with an MCP server for assistants. AdonisJS 7, Inertia 3 with React 19, Kysely on PostgreSQL. It is in production: a push to `main` deploys it.

<critical>
- Use npm and keep `package-lock.json` in sync.
- Oxlint and Oxfmt are the only lint and format tools. `oxlint.config.ts` and `oxfmt.config.ts` extend the `@boringnode/tooling` presets; `tools/oxlint/project-style` holds only what no built-in rule can check. A rule is turned off in a config override with its reason, never by a directive in the code.
- Never edit generated code: `node ace codegen` writes `.adonisjs/`, `npm run db:codegen` writes `types/db.ts`, and the `cn` Vite plugin writes `inertia/cn_tables.ts`.
- Identifiers, file names, URL segments and comments are in English. Every text a user sees comes from `resources/lang`, never from the code.
- `app` receives and translates, `src` decides. `src` never imports `app` or `inertia`, and capabilities depend on each other one way ([ADR 0015](docs/adr/0015-one-way-dependencies-between-capabilities.md)).
</critical>

- `.claude/rules/` holds the rules of each folder, listed in the `paths` of each file: read those of the files you touch.
- Operations are self-contained, whatever the door: page or MCP ([ADR 0018](docs/adr/0018-self-contained-operations.md)).
- Name domain concepts with the words of the [glossary](CONTEXT.md).
- [Architecture](docs/architecture/application.md) describes the layers and the way of a request, [the ADRs](docs/adr) the reasons behind them. A rule is stated once: here, or in the `.claude/rules/` file of its folder.
- Before pushing, run `npm run lint`, `npm run format`, `npm run typecheck`, `npm run build` and `npm test`. Tests need the Postgres of `compose.yaml` and a `my_kitchen_test` database. Commits follow Conventional Commits, in English.
