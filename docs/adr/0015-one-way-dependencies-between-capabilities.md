# One way dependencies between capabilities

The pantry and the shopping list called each other and wrote the same product logic twice, so shopping is now part of `inventory`. Capabilities depend in one direction:

```text
notifications -> cooking -> recipes -> inventory -> households -> identity
```

A capability may call the Actions and Queries of one below it and use its domain types, never its repositories, never one above it. `households` also lends the capabilities above it its `HouseholdLock` ([ADR 0018](0018-self-contained-operations.md)). `src/core`, `src/shared` and `types/` sit under all of them. `identity` announces account changes with `AccountAlert` `households` an invitation and the comings and goings of its members with `InvitationSent`, `MemberJoined` and `MemberLeft`, and `cooking` a started recipe with `CookingStarted`, which `notifications` handles; `identity` also dispatches `AccountCreated`, `UserRenamed` and `AccountDeleted`, which `households` handles ([ADR 0016](0016-households-own-the-data.md)). `inventory` announces every change of the pantry with `StockChanged`, which `recipes` handles to list again what the planned recipes lack. Three reads of `notifications` cross into tables below it, where a Query would load whole accounts or pantries: the digest recipients from `users`, the devices of an account from `sessions`, the stale notices against `ingredient_batches`. Writes never cross.
