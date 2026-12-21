# Self-contained operations

Pages and the MCP server reach the same Actions and Queries. As long as only the doors check who asks, one that forgets opens the kitchen of someone else. An operation therefore holds its rules by itself, and a door only translates the request and the outcome.

- **The actor comes first**: `execute(actor, input)`, where the actor is the `User` of the session, of the access token (`ctx.tokenOwner`) or of the event. Only an operation that runs with no one signed in, such as the morning digest or a password reset, takes none.
- **It validates its own input**, with the VineJS schema it exposes as `static readonly validator`. Lengths and formats are written there and nowhere else, and the schema turns identifiers into their type; the domain keeps the invariants of its objects.
- **It checks the right itself** through `HouseholdRoleQuery`, which every capability above `identity` may call: `creator`, `member`, or null for a stranger, who gets the same answer as for a household that does not exist. An Action refuses with `household_not_found`, or `not_creator` when only the creator may act; a Query returns null. A read about the user alone, such as the households they belong to, has nothing to check.
- **It reads, decides and writes in one transaction**, after locking the row its decision depends on: the account for its password, its address and the links mailed to it, the household for its members and invitations, an ingredient for its stock. The lock comes first and the check after it, so the check sees what the previous holder committed.
- **It refuses with a `Result`** whose errors are named facts ([ADR 0004](0004-use-result-for-expected-business-outcomes.md)). Invalid input throws the VineJS error, which AdonisJS turns into form errors and the MCP toolbox into a message.
- **It reaches a capability above its own with an event**: a class in the `events` folder of the capability that dispatches it, inside its transaction, and a listener in the `listeners` folder of the one that answers, which calls one of its Actions. An event that only reaches outside services, such as `AccountAlert`, waits for the commit.

Joining the members in each query was the other way to check. It saves one read by primary key per operation, but has to be repeated in every statement, several for one screen, and answers a stranger with an empty pantry that looks like a real one. The shared check is one line, the same in an Action and in a Query. The `household` middleware keeps its own check, which chooses the household of the page and answers a stranger with a 404 before any work.

`identity` and `households` are written this way. The other capabilities still trust the household their door hands them, and move to this form one at a time.
