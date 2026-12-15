# One way dependencies between capabilities

The pantry and the shopping list were two capabilities that called each other: a product running out joined the list through the shopping repository, and storing the purchases went back through `AddIngredient`. Both share the same products, the same catalog and the same way of recognizing a name, which ended up written twice. Shopping is therefore part of `inventory`, the pantry, and its routes and screens stay as they were.

Capabilities now depend on each other in one direction only:

```text
cooking -> recipes -> inventory -> identity
           notifications -> inventory
```

A capability may call the Actions and Queries of a capability below it and use its domain types, never its repositories, and never one above it. Adding a recipe to the shopping list belongs to `recipes`, which reads the recipe and asks the pantry to list what is missing, so that recipes can later read and use the pantry without a cycle. `src/core`, `src/shared`, `utils/` and `types/` sit under every capability.

`identity` announces account changes through the `account:alert` event, which `notifications` listens to: an import would point upward.

Two reads of `notifications` cross into the tables below it, inside a single query where calling a Query would load whole accounts or pantries: the digest recipients read `users`, and the notices of batches that no longer exist are found against `ingredient_batches`. Writes never cross.
