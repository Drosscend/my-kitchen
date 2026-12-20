# Households own the data

People who share a kitchen share its pantry, its shopping list and its recipes, each with an account of their own. A household ("Foyer") owns them instead of a user.

- Every account has a household of its own from its sign-up, which its creator never leaves. A person may join other households and moves between them from a menu shown once they belong to two.
- The creator manages a household: its members, invitations, name and expiry warnings. Every member manages its content: recipes, pantry, shopping list. A household whose creator deleted their account stays with its members, managed by nobody; one without members is deleted with its data.
- The household is part of the page address, so every tab and every link writes where it shows; a device only remembers the last one to open the app there. Every request checks the membership and its role for the household of the address, never from a cache: a switch of household must not carry the rights of another.
- Nothing travels between households: a person joins a household as it is, and leaves or is removed from it without taking anything. What they added stays with it. The creator removes members, any other member may leave; the last member to leave a household deletes it with its data.
- Invitations go by mail or by a link, valid seven days for whoever opens them, and need an account with a confirmed address. Notification channels and devices stay personal; Notifications holds one switch per household for its alerts. Assistants see every household of their user and ask which one when a request is ambiguous.

`households` sits between `identity` and `inventory`. `identity` announces `account:created` and `account:deleted` inside the transaction of the change, so the household of a new account and the deletion of the households left empty commit or fail with it.

The change ships in steps that leave a lone user's app unchanged: the households, then the recipes, the pantry and the cooking sessions moving to them, the first names of existing accounts guessed from their address, the household in the address and its menu, invitations, leaving and removing, notifications and assistants across households, and the cooking sessions of the household.
