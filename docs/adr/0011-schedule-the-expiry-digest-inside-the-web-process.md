# Schedule the expiry digest inside the web process

The application is a single Dokploy service with one replica, so its scheduled tasks run in the web process, without a second service. Each one is a job of the queue of [ADR 0017](0017-queue-the-mails-in-postgres.md), scheduled in `start/scheduler.ts`, which only the web environment loads: tests and Ace commands never start it. The queue keeps the time of the next run in Postgres and lets a single worker claim it.

The digest runs every hour, for the accounts whose clock shows eight. It compares each batch with its last notice, so a run that is missed, interrupted or started again loses and repeats nothing. That notice is written as soon as the push leaves, and again once the mail did: a mail that fails is sent the next morning without repeating the push. A server asked to stop waits for the job under way, until Docker kills the container after ten seconds. A second job, each night, deletes the invitations that expired.
