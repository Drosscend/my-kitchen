# Keep notifications as facts

A push shows once, on the devices that accept it. The bell of the header keeps the same message for thirty days, for everyone, whatever the channels they chose: a setting only silences a mail or a device. `Notify` writes the row of `notifications` and then calls `NotifyDevices`.

A row holds a type and the facts that go with it, such as the name of a recipe, never a sentence: `notificationMessage` puts them into words, the same for the push and for the bell, in the language its reader has when they read it. Its household is a key to the membership, not to the household: leaving one takes its notifications away.

It is written after the commit of the change it tells, since the push services that follow must not hold a transaction, and a failure is logged. A crash in between loses a notification, never the change. The morning digest is the exception: its row is saved with its notices, or the next run would repeat it.

One date per user says until when they have read, instead of a mark on each row. Opening the bell shows them all, so following each one would only add writes. The page sends the date of the latest one it shows, so one that arrives in between stays unread.

The list goes with every page of the kitchen, at most fifty rows, which keeps the bell instant and its count right after any navigation, without polling.

An invitation is not a notification: the bell reads it from `household_invitations`, so it is there until it is answered, cancelled or expired, and is never stale. Its push is sent without waiting, because the time of the answer would tell the creator whether an address has an account.

An announcement is one row for everyone, joined to the list when it is read, instead of a copy per account. It is inserted by hand in the database, so there is neither a page nor a role to protect, and check constraints stand for its validation. A job looks every minute for one to push and claims it first: a crash in the middle leaves some devices without the push, never with two.
