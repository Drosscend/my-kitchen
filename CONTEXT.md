# Mon Garde-Manger domain

This glossary defines the domain language of the application.

## Identity

**User**:
A person who owns an account, identified by a confirmed e-mail address. Everything else in the application belongs to one user.

**E-mail verification token**:
A single use, hashed token mailed as a link to the address a user must confirm, either at signup or when changing address. The address becomes the account address once the link is opened. Changing or resetting the password revokes a link mailed for a new address.

**Password reset token**:
A single use, hashed token mailed as a link to a user who forgot their password. Changing the password revokes it.

**Google sign-in**:
Logging in with a Google account instead of a password. A user is linked to at most one Google account, identified by its Google subject rather than its address. The first Google sign-in with an address that belongs to a confirmed account links that account; with an unknown address it creates an account, confirmed and without a password, which can set one later from the account page.

**Connected application**:
An assistant a user authorized on the consent page to call the MCP endpoint in their name, an OAuth connection in the code. It holds rotating tokens, stored hashed, until it expires or the user revokes it from the account page.

## Inventory

**Ingredient**:
An item of the pantry: a name, one of eight units, one of fourteen categories, a state, a low stock threshold and its batches. Its quantity is the sum of its batches.

**Category**:
What an ingredient is: a vegetable, a drink, a cooked meal. A product in a can belongs to the cans ("Conserves"), even a vegetable or a fish; fresh or frozen, it stays with its family. Eggs go with dairy.

**State**:
How an ingredient is kept: fresh, frozen or dry. Dry means kept for long outside the fridge, a can or a bottle of oil as well as pasta. "Longue conservation" in the interface.

**Batch**:
A part of the stock of an ingredient sharing one expiry date, or none. Taking from an ingredient empties the batches that expire first, undated ones last; adding to it grows the latest batch. An empty batch disappears. "Lot" in the interface.

**Expiry date**:
The date printed on a batch, or the end of a duration chosen when adding it, of one of two kinds: a use by date (DLC) is a safety limit, a best before date (DDM) only a quality one. A new date takes the default kind of its category, a best before date for a dry ingredient. Dates are calendar days in the Paris time zone.

**Expiring soon**:
A batch whose use by date is past (expired), whose best before date is past (to check), or whose date falls within the warning days of its category. A batch that truly spoils, with a use by date or a perishable fresh product, warns a few days ahead; any other one, a best before date on a shelf stable product, two weeks ahead (a month for spices, cans and condiments). A user may set their own warning days per category from the account page ("Alertes de péremption"); an unset one keeps the catalog's. An ingredient takes the status of its most urgent batch. Freezing suspends expiry.

**Catalog**:
The fixed lists of categories, units, states and expiry kinds, with the perishability, the default state, the two default expiry warning days and the default expiry kind of each category. Constants of the code, never edited by users.

**Low stock**:
An ingredient whose quantity is under its low stock threshold, a quantity in its unit set by the user on each ingredient. Without a threshold (zero), an ingredient is never low.

**Common product**:
A product most kitchens buy, written in the code with its usual unit, category, state and quantity. It fills in the form that adds an ingredient, and a shopping item the pantry does not know. The ones of the other category are household products, which never reach the pantry unless the user asks.

**Perishable**:
A fresh ingredient of a perishable category. Freezing suspends perishability; a dry ingredient, a can or a packet of pasta, is never perishable.

## Shopping list

Part of the inventory capability.

**Shopping item**:
Something to buy: a name, a quantity, a unit, a category and a state. An item linked to an ingredient takes all but its quantity from it, and an ingredient has one item at most. "Article" in the interface.

**Running out**:
The moment an ingredient reaches zero or falls under its low stock threshold. It then joins the shopping list, with the quantity of its last purchase. An item removed from the list only comes back the next time its ingredient runs out.

**Last purchase**:
The quantity of the latest batch added to an ingredient, remembered once the batch is gone. A correction of the stock does not change it.

**Aisle**:
Where an item is found in a shop: fruits and vegetables, chilled, grocery, frozen or other. Derived from the category and the state. "Rayon" in the interface.

**Basket**:
The items ticked in the shop, still on the list until they are stored. "Panier" in the interface.

**Storing the purchases**:
Turning the basket into stock: each purchase becomes a batch of its ingredient, or a new ingredient, and leaves the list. A fresh product needs an expiry date, or the explicit choice of none. "Ranger les achats" in the interface.

## Recipes

**Recipe**:
A document owned by a user: title, description, base servings, notes, ingredients and steps.

**Ref**:
The short key of a recipe ingredient or step, chosen by the assistant or derived from the ingredient name by the recipe editor, and kept when the ingredient is renamed. A step mentions an ingredient as `{ref}` and its own timer as `{timer}`; timers of a cooking session are tracked under the step ref.

**Recipe document**:
The JSON shape assistants send to the MCP tools: snake_case keys, `id` as the ref.

## Cooking

**Cooking session**:
A frozen copy of a recipe under a six digit code, valid six hours after its last change. Whoever holds the code follows the steps and drives the timers, no account needed. An address that keeps asking for unknown codes is turned away for a minute. Sharing the cooking demo of the home page opens one that belongs to no account.

**Synced timer**:
A running timer stores when it started in server time; a paused one stores what is left. Every device derives the remaining time from the server clock.

## Notifications

**Expiry digest**:
The morning mail and push, sent at 8 h Paris time, listing the batches of a user that became expiring soon, expired or to check since the previous digest. A day with nothing new sends nothing. Only confirmed accounts receive it. "Point du matin" in the interface.

**Expiry notice**:
The memory that a batch was notified with a given status and date. A batch is notified again once its status or its date changes; the notice of a removed batch is forgotten.

**Notification settings**:
The channels a user chose for each alert, by e-mail and by push. The expiry digest is on until the user turns it off, from the account page or the unsubscribe button of their mailbox. Security mails, sent on a new connected application or a changed address or password, cannot be turned off. Push settings are on by default and only apply once the user added a device.

**Device**:
A browser that accepted push notifications for an account, named after its browser and system. The same browser added by another account moves to it. A device that unsubscribed or uninstalled the app is forgotten the next time a push reaches it. On iPhone and iPad, only the app installed on the home screen can be added. "Appareil" in the interface.
