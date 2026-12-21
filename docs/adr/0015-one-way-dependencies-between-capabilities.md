# One way dependencies between capabilities

The pantry and the shopping list called each other and wrote the same product logic twice, so shopping is now part of `inventory`. Capabilities depend in one direction:

```text
cooking -> recipes -> inventory -> households -> identity
           notifications -> inventory
```

A capability may call the Actions and Queries of one below it and use its domain types, never its repositories, never one above it. `households` also lends the capabilities above it its `HouseholdLock` ([ADR 0018](0018-self-contained-operations.md)). `src/core`, `src/shared`, `utils/` and `types/` sit under all of them. `identity` announces account changes with the `account:alert` event and `cooking` a started recipe with `cooking:started`, which `notifications` handles; `identity` also dispatches `AccountCreated` and `AccountDeleted`, which `households` handles ([ADR 0016](0016-households-own-the-data.md)). Two reads of `notifications` cross into tables below it, where a Query would load whole accounts or pantries: the digest recipients from `users`, the stale notices against `ingredient_batches`. Writes never cross.
