# Use Postgres through Kysely

Postgres is the only database and Kysely the persistence layer, with types generated from the schema and TypeScript migrations. Lucid's active records were left out: behavior belongs to the domain, and the mapping stays visible in the repositories.
