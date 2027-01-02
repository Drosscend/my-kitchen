# Application architecture

A modular monolith: one slice per capability, delivery in `app`, application code in `src` ([ADR 0001](../adr/0001-adonis-bff-and-modular-core.md)). This page describes the layers and what happens to a request; the rules to follow in each folder are in [.claude/rules](../../.claude/rules).

## Layout

```text
app/<capability>/   routes, controllers, middleware, transformers, error messages, jobs
src/<capability>/   actions, queries, domain, repositories, services, mails, events, listeners
inertia/            pages, layouts, components, browser state
```

The capabilities are `identity`, `households` (the people sharing a kitchen), `inventory` (pantry and shopping list), `recipes`, `cooking` and `notifications`. `oxlint.config.ts` checks the direction of their dependencies ([ADR 0015](../adr/0015-one-way-dependencies-between-capabilities.md)).

`app/shared` and `src/shared` hold what several capabilities need, `src/core` the domain building blocks and the plain functions the server and the browser share, the only code of `src` a page imports. `app/mcp` adapts the MCP SDK to the same Actions and Queries as the pages, `app/oauth` mounts the authorization server that issues its tokens, and `app/welcome` holds the steps that come before the first pantry, which read several capabilities ([ADR 0024](../adr/0024-welcome-with-the-components-of-the-application.md)). `config`, `start`, `commands` and `database` keep their AdonisJS roles.

## A page

A route on the content of a household lives under `/households/:household`. After `auth`, the `household` middleware checks the membership on every request, sets `ctx.householdId`, which the controller hands to the operations, and shares the household with the pages, whose links and forms carry it. A route without the parameter, such as the short address of a section, gets the remembered household.

`render` composes Queries and renders the Inertia page. `execute` calls an Action and turns its outcome into a redirect and a flash. The layout shows the flashed messages, and sends to Umami the outcome flashed under `event`.

Without the network, `OfflineClient` answers the visits to the shopping list in the browser, and sends its writes later ([ADR 0026](../adr/0026-play-the-server-while-it-cannot-be-reached.md)).

## A call of an assistant

The route of the MCP endpoint checks the access token, loads its owner as `ctx.tokenOwner`, counts the request against the limit of its account, and only then reads the body. `McpController` gives each request an MCP server of its own, whose tools share one `McpToolbox`: it finds the household among those of the owner, turns a `Result` error into its French message, and logs an unexpected failure, of which the assistant only reads a generic message.

An operation validates its arguments itself, so its tool advertises the JSON Schema of the validator, with `household` in place of `householdId`, and passes them on untouched. The tools that write a recipe are the exception: they name `id` what the document calls `ref`.

## Events and mails

An operation announces what a capability above its own reacts to with an event dispatched inside its transaction. The emitter awaits the listener, so its writes join the transaction. `AccountAlert`, `CookingStarted` and the events of `households` are dispatched after the commit instead: their listeners keep a notification and call the push services, which must not hold a transaction ([ADR 0021](../adr/0021-keep-notifications-as-facts.md)).

`mail.sendLater` stores the mail in the queue, where the worker of the web process sends it ([ADR 0017](../adr/0017-queue-the-mails-in-postgres.md)).

## Texts

`resources/lang` holds every text a person reads, except the content of the kitchens. `ctx.i18n` speaks the language of the request, which the messages of the validators follow: that of the address on a public page, that of the account behind a session or an access token, else the best one for the browser ([ADR 0019](../adr/0019-one-address-per-language.md)). A mail or a push speaks the one of whoever receives it.

`InertiaMiddleware` shares the texts with the pages: a public page carries in its HTML the only files it needs, listed in `app/shared/public_pages.ts`, and the other pages receive those of the application once per visit.

## Database

`TransactionManager` keeps the open transaction in an `AsyncLocalStorage`, so repositories and Queries join it without receiving it. In the web process, a statement waits at most 20 seconds for a lock and PostgreSQL ends a transaction left idle for 5 minutes. Ace commands, the migrations among them, have neither limit.
