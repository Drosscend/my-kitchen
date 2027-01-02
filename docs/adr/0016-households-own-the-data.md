# Households own the data

People who share a kitchen share its pantry, its shopping list and its recipes, each with an account of their own. A household ("Foyer") owns them instead of a user.

- Every account has a household of its own from its sign-up, which its creator never leaves. A person may join other households and moves between them from a menu shown once they belong to two.
- The creator manages a household: its members, invitations, name and expiry warnings. Every member manages its content: recipes, pantry, shopping list. A household whose creator deleted their account stays with its members, managed by nobody; one without members is deleted with its data.
- The household is part of the page address, so every tab and every link writes where it shows; a device only remembers the last one to open the app there. Every request reads the membership afresh, never from a cache, and the operation checks what it allows ([ADR 0018](0018-self-contained-operations.md)): a switch of household must not carry the rights of another.
- Nothing travels between households: a person joins a household as it is, and leaves or is removed from it without taking anything. What they added stays with it. The creator removes members, any other member may leave; the last member to leave a household, or to delete their account, deletes it with its data.
- Invitations go by mail or by a link, valid seven days for whoever opens them, and need an account with a confirmed address. Removing a member ends the links not yet expired and the invitation of their address, so they only come back with a new one; the invitations mailed to other addresses stay. Notification channels and devices stay personal; Notifications holds one switch per household for its alerts. Assistants see every household of their user and ask which one when a request is ambiguous.

`households` sits between `identity` and `inventory`. `identity` dispatches `AccountCreated`, `UserRenamed` and `AccountDeleted` inside the transaction of the change, so the household of a new account, its new name and the deletion of the households left empty commit or fail with it.
