# Schedule the expiry digest inside the web process

The application is a single Dokploy service with one replica, which keeps the run unique without a second process. The daily digest is a `croner` job preloaded in the web environment only, so tests and Ace commands never start it, and `protect` skips a run while the last one is going. It does not go through the queue of [ADR 0017](0017-queue-the-mails-in-postgres.md): a missed run is not caught up, since the next digest compares each batch with its last notice, so nothing is lost.
