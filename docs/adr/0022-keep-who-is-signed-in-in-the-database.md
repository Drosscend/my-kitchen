# Keep who is signed in in the database

A session held by a cookie alone cannot be listed, nor ended from another device. Each sign-in therefore opens a row of `sessions`, and the cookie names that row instead of the account: deleting the row signs the device out at its next request. `ResumeSession` reads the row with its user, in one query, and writes its last use at most once an hour.

The rest of the session stays in the encrypted cookie: the flashed messages, the page to go back to, the secret of the forms. Every visitor has some, robots included, so storing it would add a row per visitor and a write per page. Only signing in adds one. The session tagging of AdonisJS, which also lists and ends the sessions of a user, needs all of it stored, in Redis or through Lucid: the application has neither.

A row holds the browser, the system and the last use, enough for somebody to recognise a device. Neither the IP address nor a location is kept.

A push subscription belongs to a session and goes with it, so the devices of the account page are one list: what is not in it receives nothing. The browser keeps its side of the subscription, and the layout sends it again after each sign-in, unless somebody signed out there by hand: signing out drops it, or the next person to sign in would be notified on a device they never chose. A password reset closes every session, so only the mail and the bell tell of it.

A new password deletes the other sessions in the transaction that writes it, and a reset deletes them all. `OpenSession` locks the account and compares the password it was given with the stored one, or a sign-in under way during the change would outlive it.
