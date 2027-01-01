---
paths:
  - 'src/**'
  - 'commands/**'
  - 'resources/views/**'
---

# Operations, queries and domain

Create only the folders a capability needs, among those of the [layout](../../docs/architecture/application.md#layout).

Every operation you add or change takes the form of [ADR 0018](../../docs/adr/0018-self-contained-operations.md). Copy `RemoveMember` for an Action, `HouseholdDetailsQuery` for a Query and `tests/unit/households/operations.spec.ts` for their tests.

## Actions

- An Action changes state. It is named as an imperative (`RenameHousehold`) and has one method, `execute(actor, input)`, where the input is `InferInput<typeof RenameHousehold.validator>` and the result an explicit `Result` type.
- It builds Value Objects from its validated input and loads whole aggregates before asking them to decide.
- Only Actions and services open a transaction, with `TransactionManager.run`; nested work joins it.
- It knows nothing of HTTP, and `src` writes no text a person reads: a mail, a push or a default name takes its messages from `resources/lang`, with `i18nManager.locale` in the language of whoever reads it. A name of the domain, such as a category or a departure reason, has no label: its reader translates it.
- A mail extends `ApplicationMail` and only gives its `content`. Its views write the colours of the theme in full, since a mail reads no CSS variable. The queue renders its views later, out of JSON: hand them texts, never an object with methods such as `I18n`.
- A mail leaves with `mail.sendLater`, in the transaction that writes what it tells: both are saved, or neither is.
- It may call another Action that is an operation on its own. Shared implementation details go in a private method or in `src/<capability>/services`.
- An Ace command that changes the data of the application calls an Action, as `create:user` calls `RegisterUser`. `db:seed`, a development tool, also writes directly.

## Queries

- A Query is a read with business meaning: joins, aggregates, filters, a screen. It selects its columns, returns a projection shaped for its caller, and opens no transaction.
- A Kysely query is written in full where it runs: no query, fragment or builder shared through a constant or a helper.
- Queries and repositories read the database from `TransactionManager.currentDatabase()`, so they see the transaction of their caller.

## Domain and persistence

- An aggregate root takes its cuid2 from a subclass of `Identifier` ([ADR 0005](../../docs/adr/0005-use-cuid2-identifiers-generated-in-the-domain.md)). Value Objects are immutable and validate themselves; aggregates protect their invariants on command paths. A write with no behavior may stay in an Action and its repository.
- Repositories load and save whole aggregates, own the row mapping, and set `updated_at` in every update of a table that has it.
- A failed statement aborts its Postgres transaction: catching the error to carry on, or to return a `Result`, makes the commit fail. Avoid the conflict instead, with `onConflict` as in `HouseholdRepository.addMember`.

## Results and errors

- An expected refusal is a `Result` error of `#core/result`: a fact such as `{ type: 'not_creator' }`, with no status, field name or message.
- An infrastructure failure, invalid stored data or an impossible state throws. `src` throws no HTTP exception.

## Other capabilities

- Call the Action or the Query of a capability below instead of writing its logic again. Never touch its tables, beyond the three reads [ADR 0015](../../docs/adr/0015-one-way-dependencies-between-capabilities.md) lists.
- What a capability above must know is a class-based event, such as `AccountDeleted`. Its listener is registered in `start/events.ts` and only calls Actions.
