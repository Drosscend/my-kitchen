# Confirm an address with a code

An account opens once its address is confirmed, so the whole application relies on one rule, kept by the `verified` middleware: who is signed in owns their address. Letting people in first was tried, to lose nobody at sign-up. Every operation that rests on the address then had to wait on its own, from joining a household to connecting an assistant, every screen had to say so, and one omission gave a stranger a lasting way into the account.

The sign-up mails six digits instead of a link. They are typed on the page already open, which goes on to the welcome or to the invitation that led there, where a link opened another tab, often on another device. The mail says the code in its subject, so a notification is enough to read it. A mistyped address is corrected on the same page, and the account only takes the new one with its code.

Six digits are guessable. A code lasts an hour, only opens the account it was sent for, and is tried five times a quarter of an hour per account. It is stored hashed with the links, in `email_verification_tokens`.

Changing the address of an account keeps its link: it is opened from the new mailbox, while the account goes on with the former address.
