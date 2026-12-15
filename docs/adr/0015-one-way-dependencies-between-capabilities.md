# One way dependencies between capabilities

The pantry and the shopping list were two capabilities that called each other: a product running out joined the list through the shopping repository, and storing the purchases went back through `AddIngredient`. Both share the same products, the same catalog and the same way of recognizing a name, which ended up written twice. Shopping is therefore part of `inventory`, the pantry, and its routes and screens stay as they were.

Capabilities now depend on each other in one direction only:

```text
cooking -> recipes -> inventory -> identity
           notifications -> inventory
```

A capability may call the Actions and Queries of a capability below it and use its domain types, never its repositories, and never one above it. Adding a recipe to the shopping list belongs to `recipes`, which reads the recipe and asks the pantry to list what is missing, so that recipes can later read and use the pantry without a cycle. `src/core`, `src/shared`, `utils/` and `types/` sit under every capability.
