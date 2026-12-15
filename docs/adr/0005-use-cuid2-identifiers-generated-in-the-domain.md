# cuid2 identifiers generated in the domain

Every aggregate root has a `text` primary key holding a cuid2 from `Identifier.generate()`, never from the database. Line items of an aggregate (recipe ingredients and steps, ingredient batches) take a raw cuid2; cooking sessions are keyed by their six digit code.
