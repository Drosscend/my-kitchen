# Application architecture

A modular monolith: one slice per capability, delivery in `app`, application code in `src`.

## Layout

```text
app/<capability>/   routes.ts, controllers, validators, transformers, jobs
src/<capability>/   actions, queries, domain, repositories, services, mails, events, listeners
inertia/            pages, layouts, browser state
```

`app/shared` and `src/shared` hold what several capabilities need. `config`, `start`, `commands` and `database` keep their AdonisJS roles. Create only the folders a capability needs.

## Controllers

A controller has at most two public methods, named in the route:

- `render` composes Queries and renders the Inertia page;
- `execute` calls an Action with the signed-in user and the fields of its form, which the Action validates, and maps each outcome to a redirect, a flash or a response. The controller of a form exposes the validator of its Action as `static readonly validator`, which only types the route.

Both stay together when the page exists for that one command, such as `LoginController`. A page hosting several forms gets a `render` controller and one `execute` controller per form: `AccountController.render`, `UpdateProfileController.execute`, `ChangePasswordController.execute`. A controller holds no business rule and no query.

A route on the content of a household (its pantry, shopping list, warning days, recipes and cooking sessions) lives under `/households/:household` and goes through the `household` middleware after `auth`. The middleware checks the membership on every request, sets `ctx.householdId`, which the controller hands to the Actions and Queries, and shares the household with the pages, whose links and forms carry it. A route without the parameter, such as the short address of a section, gets the remembered household. The household is never read from the request body. The operation then checks what the user may do there through `HouseholdRoleQuery`: every operation of `households`, and elsewhere only those kept for the creator or for the alerts of a member, until their capability moves to [ADR 0018](../adr/0018-self-contained-operations.md).

An outcome worth counting is flashed under `event`, such as `{ name: 'signup-complete', data: { method: 'email' } }`, and the layout sends it to Umami. Event names are kebab-case and their data carries nothing personal.

## MCP tools

The route of the endpoint checks the access token, loads its owner as `ctx.tokenOwner`, counts the request against the limit of its account, and only then reads the body. `McpController` gives each request an MCP server of its own, whose tools share one `McpToolbox`. A tool of `app/mcp/tools` is a thin adapter like a controller: it calls one Action or Query for a household of the token's owner (`inHousehold`) and answers with `result`, or with `refusal`, which turns a `Result` error into its French message. Its handler goes through `guard`: an unexpected failure is logged and the assistant only reads a generic message. A schema is written with VineJS: `operationInput` advertises the validator of an operation, which validates the arguments itself, and `toolSchema` serves the input of a tool that is no operation and the output of any. A boolean is `strict` there, or its JSON Schema lists every text a form may send. The tools of the pantry, the shopping list and the recipes still use zod.

## Actions

An Action is an operation that changes state, named as an imperative (`RegisterUser`), with an `execute` method, explicit input and result types, and its VineJS validator as `static readonly validator`. It is self-contained as [ADR 0018](../adr/0018-self-contained-operations.md) states and `RemoveMember` shows. `identity` and `households` follow it so far: the Actions of the other capabilities take validated parameters from their controller.

- It builds Value Objects from its validated input and loads whole aggregates before asking them to decide.
- It owns the transaction when its writes must be atomic, or when it reads before writing, with a lock on the row its decision depends on; nested work reuses it through `TransactionManager`. Controllers never open one.
- It knows nothing of HTTP: no status, redirect, flash or translated text.
- It may call another Action that is a use case on its own. Shared implementation details go in a private method or in `src/<capability>/services`.

`mail.sendLater` stores the mail in the queue, where the worker of the web process sends it ([ADR 0017](../adr/0017-queue-the-mails-in-postgres.md)). A job keeps its thrown errors for the retry policy and never logs what it carries.

Ace commands are thin adapters: `create:user` calls `RegisterUser`, like the signup form. `db:seed`, a development tool, also writes directly to empty the account and backdate its sample recipes.

## Queries

A Query is a read with business meaning: joins, aggregates, filters, a screen. It selects its columns, returns a projection shaped for its caller and opens no transaction ([ADR 0003](../adr/0003-use-command-models-and-read-model-projections.md)). One that reads a household takes the actor first and returns null to a stranger ([ADR 0018](../adr/0018-self-contained-operations.md)).

## Events

An operation announces what a capability above its own reacts to with a class of its `events` folder, dispatched inside its transaction. The listener, in the `listeners` folder of the other capability, is registered in `start/events.ts` and calls one of its Actions; the emitter awaits it, so its writes join the transaction. `AccountAlert` is dispatched after the commit instead: its listener only calls the push services, which must not hold a transaction. `cooking:started` is still a named event. The listeners of these two live in `app/notifications`.

## Domain and persistence

Aggregate roots take a cuid2 from an `Identifier` subclass ([ADR 0005](../adr/0005-use-cuid2-identifiers-generated-in-the-domain.md)). Value Objects are immutable and validate themselves, aggregates protect their invariants on command paths. A write with no behavior may stay in an Action and its repository.

Repositories load and save whole aggregates and own the row mapping. Migrations hold the database invariants, the last defense for uniqueness and relations.

Create a migration with `node ace make:migration <name>`, so its file name starts with the time it was created. The migrator runs every pending one in name order, even when a newer one is already applied, so migrations from parallel branches must not depend on each other. Once a migration is on `main`, leave it unchanged.

A failed statement aborts its Postgres transaction: catching the error to carry on, or to return a `Result`, makes the commit raise `AbortedTransactionError`. Avoid the conflict instead, with `onConflict` for instance.

In the web process, a statement waits at most 20 seconds for a lock and PostgreSQL ends a transaction left idle for 5 minutes. Ace commands, the migrations among them, have neither limit.

## Results and errors

An expected refusal is a `Result` error, a discriminated union of facts such as `{ type: 'email_already_taken' }`, with no status, field name or message ([ADR 0004](../adr/0004-use-result-for-expected-business-outcomes.md)). The controller maps each variant. Infrastructure failures, invalid stored data and impossible states throw; `src` throws no HTTP exception.

## Tests

Japa tests the Actions, Queries and domain in `tests/unit`, and the routes through the API client in `tests/functional`; there is no browser suite. Test the use case first, then only the essential delivery behavior. The API client follows no redirect and sends a CSRF token with every request (`tests/bootstrap.ts`); the shared helpers live in `tests/helpers`.

`tests/functional/shared/signed_out.spec.ts` reads every route from the router and expects each one, except those it lists as public, to send a signed-out visitor to the login page (the MCP endpoint answers 401). `tests/functional/households/other_household.spec.ts` does the same for the routes of a household, which answer a signed-in non-member with a 404. A route added later is checked without being listed.
