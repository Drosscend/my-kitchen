---
paths:
  - 'database/**'
---

# Migrations

- Create a migration with `node ace make:migration <name>`, so its file name starts with the time it was created, then run `npm run db:migrate` and `npm run db:codegen`.
- The migrator runs every pending migration in name order, even one older than a migration already applied: migrations from parallel branches must not depend on each other.
- Once a migration is on `main`, leave it unchanged. Production holds real data: a new migration brings the existing rows to the new shape, and its `down` undoes it.
- Migrations hold the database invariants, the last defense for uniqueness and relations. The units, categories, states and expiry kinds of the catalog are check constraints: a new value needs a migration.
- An identifier is a `text` column holding a cuid2 made by the application, never a database default.
