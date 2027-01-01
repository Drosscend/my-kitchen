---
paths:
  - 'app/**'
  - 'start/**'
---

# Delivery

## Controllers

- A controller has at most two public methods, named in the route: `render` reads through Queries and renders the page; `execute` passes the request to an Action. No query, validation or transaction of its own.
- A page with several forms gets one `execute` controller per form. Both methods share a controller only when the page exists for that one command, such as `LoginController`.
- Each section of a settings page has its own route, controller and page, never a parameter that picks one. What they all show comes from one class of `app/<capability>`, such as `HouseholdOverview`, injected in each.
- A form shown on several pages answers with `response.redirect().back(urlFor(...))`, so its sheet and what it flashed stay on the page it was sent from.
- The device of a request is its session, `currentSessionId(ctx)`, never an identifier the browser sends.
- `execute` gives the Action the signed-in user, then the fields of its form with `request.only([...])` before the identifiers of the route, so the body never replaces them.
- The controller of a form exposes the validator of its Action as `static readonly validator`, which only types the route.
- It throws `OperationRefused` with the `Result` error of the operation: its message, in `refusals.json` under the type of the error, shows on the page the form came from, or on the address given when that page may be gone. A refusal the user can fix in a field goes there instead with `session.flashInputErrors()`, as in `InviteByEmailController`.
- Throw `errors.E_HTTP_EXCEPTION.invoke('Not found', 404)` when a Query returns null: the exception handler renders the page.
- An outcome worth counting is flashed under `event`, such as `{ name: 'signup-complete', data: { method: 'email' } }`: the name in kebab-case, nothing personal in the data.

## Routes

- A route on the content of a household lives under `/households/:household` and goes through `auth`, `verified` and `household`. Read the household from `ctx.householdId`, never from the body.
- A route that sends a mail on demand or accepts a guessable code takes a throttle of `start/limiter.ts`.
- A route whose address holds a secret, such as a token or a code, is hidden from Umami by `withoutSecrets` in `resources/views/inertia_layout.edge`, which also replaces every identifier with `:id`.
- A page search engines index is one of `publicPages` in `app/shared/routes.ts`, which gives it an address per language, and of `app/shared/public_pages.ts`. It is rendered on the server by `config/inertia.ts` and passes its `seo` props.

## Transformers

- Transformers define what the browser sees: stable names for enums, never their label, and named fields, never a whole domain object, an exception or a secret.

## MCP tools

- A tool is a thin adapter like a controller: one Action or Query, called in `inHousehold`, answered with `result` or `refusal`, its handler wrapped in `guard`.
- Its schemas are written with VineJS, never zod: `operationInput` advertises the validator of an operation, with `household` in place of `householdId` and what the assistant should know of each field, `toolSchema` serves the input of a tool that is no operation and the output of any.
- What the assistant reads about a tool is in English; its title and its refusals, which the user may see, come from `resources/lang`.
- A boolean is `vine.boolean({ strict: true })`, or its JSON Schema lists every text a form may send.

## Jobs

- A task that runs at a fixed time is a job scheduled in `start/scheduler.ts`, which only calls an Action.
- A job keeps its thrown errors for the retry policy and never logs what it carries.
