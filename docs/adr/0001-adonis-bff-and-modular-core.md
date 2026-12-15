# Separate the Adonis BFF from the modular core

`app` holds the AdonisJS delivery and the Inertia composition, `src` the capabilities with their Actions, Queries, domain and repositories, and `src` never imports `app`. Controllers stay thin while the core may still use the framework where it helps. One npm package, one lockfile, one deployable.
