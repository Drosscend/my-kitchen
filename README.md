# Mon Garde-Manger

Kitchen inventory, shopping list, recipe library, shared cooking mode and an MCP server for assistants, shared by the members of a household. AdonisJS 7 with Inertia 3 and React 19, PostgreSQL through Kysely, deployed on a Dokploy VPS.

## Features

- Pantry with categories, units, fresh, frozen or dry state, batches with their own expiry date, a low stock threshold per ingredient, Markdown copy for assistants.
- Shopping list sorted by aisle, filled by what runs out or by the missing ingredients of a recipe, then stored back into the pantry.
- Recipe library written in the app or by assistants through MCP, with ingredient mentions in the steps, timers and a unit converter.
- Cooking mode step by step with synced timers, shared with any phone through a QR code or a six digit code.
- Households: a pantry, a shopping list and recipes shared by several people, invited by mail or by link.
- Notifications under the bell of the header and pushed to devices: what expires each morning, also by mail, invitations, who joins or leaves a household, what is new in the application, a recipe somebody starts, changes to the account.
- Accounts with confirmed e-mail addresses and password reset by mail, or sign-in with Google.
- MCP endpoint at `/mcp` exposing the pantry, the shopping list and the recipes as tools, authorized through the embedded OAuth server.

## Requirements

- Node.js 26 or newer;
- Docker with Docker Compose.

## Installation

```bash
npm install
cp .env.example .env
node ace generate:key
docker compose up -d
npm run db:migrate
npm run dev
```

The application is served at [http://localhost:3333](http://localhost:3333). Mails sent locally land in Mailpit at [http://localhost:8025](http://localhost:8025).

Tests run on a separate database, created once:

```bash
docker exec my-kitchen-postgres-1 psql -U my_kitchen -c "CREATE DATABASE my_kitchen_test"
npm test
```

## Commands

| Command              | Purpose                                      |
| -------------------- | -------------------------------------------- |
| `npm run dev`        | Start AdonisJS with HMR                      |
| `npm run build`      | Production build                             |
| `npm test`           | Run the unit and functional suites           |
| `npm run typecheck`  | Type-check the server and the Inertia client |
| `npm run lint`       | Check the repository with Oxlint             |
| `npm run format`     | Check formatting with Oxfmt                  |
| `npm run db:migrate` | Execute pending Kysely migrations            |
| `npm run db:fresh`   | Drop every table and rerun the migrations    |
| `npm run db:codegen` | Regenerate `types/db.ts` from the database   |

Create a user with an already confirmed address from the command line:

```bash
node ace create:user --name='Ada' --email='ada@example.com' --password='a-secure-password'
```

Then replace its pantry, shopping list, shopping trips and recipes with about a hundred sample ingredients, nine items, two years of receipts from invented shops and sixteen recipes (disabled in production):

```bash
npm run db:seed -- --email=ada@example.com
```

## Announcements

An announcement is a row of `announcements`, inserted by hand: `kind` is `news` or `information`, `texts` holds the `title`, `summary` and `message` of each of the eight languages, and `action`, the text of its button, when `path` gives a page to open. The bell shows it at once, or from `published_at` when it is later, and the devices receive it within a minute, unless `is_pushed` is false.

```sql
insert into announcements (id, kind, path, texts) values (
  '<a cuid2>', 'news', '/shopping',
  '{"fr": {"title": "…", "summary": "…", "message": "…", "action": "…"}, "en": {}, "de": {}, "es": {}, "it": {}, "nl": {}, "pl": {}, "pt-BR": {}}'
);
```

The table refuses a missing language or text. A pushed announcement cannot be called back: read the texts again first.

## Google sign-in

Optional, off while `GOOGLE_CLIENT_ID` or `GOOGLE_CLIENT_SECRET` is empty. In the Google Cloud console:

1. configure the OAuth consent screen, audience "External", with the `openid`, `email` and `profile` scopes, then publish it to production;
2. create an OAuth client ID of type "Web application" with `<APP_URL>/auth/google/callback` as authorized redirect URI, one per environment (`http://localhost:3333/auth/google/callback` locally);
3. copy the client ID and secret into `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET`.

## MCP

Add `https://<domain>/mcp` as a server in the client, without any header: it discovers the OAuth server from the endpoint, opens the consent page in the browser and keeps its tokens itself.

- claude.ai, Claude Desktop and ChatGPT: add a custom connector with the server URL;
- Claude Code: `claude mcp add --transport http garde-manger https://<domain>/mcp`, then `/mcp` to sign in.

The account page lists the connected assistants and revokes their access. The authorization server lives under `/oauth`: discovery at `/.well-known/oauth-authorization-server`, protected resource metadata at `/.well-known/oauth-protected-resource/mcp`, clients identified by a metadata document or registered dynamically, PKCE required, rotating refresh tokens.

Tools: `list_households`, `list_ingredients`, `add_ingredients`, `update_ingredient`, `add_ingredient_batch`, `update_ingredient_batch`, `consume_ingredients`, `remove_ingredient`, `list_shopping_items`, `add_shopping_items`, `update_shopping_item`, `remove_shopping_items`, `store_purchases`, `list_recipes`, `get_recipe`, `add_recipe`, `update_recipe`, `delete_recipe`. Recipes are JSON documents with `title`, `description`, `baseServings`, `ingredients` with `id`, `name`, `amount`, `unit`, `steps` with `id`, `title`, `content` mentioning ingredients as `{id}` and the step timer as `{timer}`, `timerSeconds`, and `notes`.

## Deployment

`docker-compose.yml` is the production stack read by Dokploy: the application image built from `Dockerfile`, a PostgreSQL 17 service on an internal network, and the Caddy of `proxy/`, which the domain points to on port 80. It holds the requests while the application restarts, then shows `proxy/maintenance.html` ([ADR 0027](docs/adr/0027-hold-the-requests-while-the-application-restarts.md)). Every variable it references is set in the Dokploy environment, see `.env.example` for the list. Migrations run when the container starts.

## Documentation

- [Agent instructions](AGENTS.md): repository-wide rules and verification commands, completed by the rules of each folder in [.claude/rules](.claude/rules).
- [Domain glossary](CONTEXT.md): canonical language of the capabilities.
- [Application architecture](docs/architecture/application.md): the layers and the way of a request.
- [Decision records](docs/adr): the choices behind the structure.
