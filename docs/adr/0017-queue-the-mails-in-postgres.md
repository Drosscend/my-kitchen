# Queue the mails in Postgres

A mail sent with `sendLater` waits in the `queue_jobs` table of `@adonisjs/queue`, through its Kysely driver, so it survives a restart. It is queued in the transaction that writes what it tells: both are saved, or neither is. The worker runs inside the web process: one replica needs no second service. It takes two jobs at a time, so the morning digest of [ADR 0011](0011-schedule-the-expiry-digest-inside-the-web-process.md) never holds the account mails back. The mails of the digest are sent directly, as its next run catches a failure up.

These mails carry the links that reset a password, confirm an address or join a household, while the database only keeps the hash of their tokens. The whole mail is therefore encrypted with `APP_KEY`, so a copy of the database opens no link. Its row goes as soon as the mail is sent or given up. Keeping the mails in clear and deleting them quickly was left out: a backup taken in between would hold live links.

A refused mail is tried again five times over about half an hour, so a reset link, valid one hour, still works when it arrives. After that only the error codes are logged, as an SMTP message names the recipient. A mail interrupted by a crash is sent again, at worst twice. Changing `APP_KEY` loses the mails still waiting.
