# Sign a phone in with a code shown on a computer

Typing an address and a password on a phone is where people give up. The devices of the account page therefore show a QR code that signs a phone in without either.

The code is a secure token, valid two minutes and stored as a hash in `phone_sign_in_codes`, one row per user: a new code replaces the previous one, and an expired one stays until then, useless. The row also names the session the code opened. That says at once that it served, so it never serves twice, and which phone to name on the computer. The row goes with that session, or a code whose phone is signed out within the two minutes would be valid again.

Opening the link only shows whose account it leads to, as previews of links open it too. The button of that page signs in: `SignInWithPhoneCode` opens the session and records it on the code in one transaction, under the lock of the account, so two phones never share one. It opens the session itself, where the other sign-ins leave it to the guard, which could not do it in that transaction. A new password, and any device signed out, cancel the code, and a device being signed out gets none: making one and closing a session take the same lock.

Whoever reads the code within two minutes gets in, without a confirmation on the computer. The mail and the notification each sign-in sends, and the list of the devices, are there to notice and undo it. The other way round, a link sent to make somebody use the account of another: the page names that account before anything happens.

The computer asks every two seconds whether the code served, as the cooking mode does, while the code is on the screen. The application has no other live channel, and one more would only serve here.

On an iPhone, Safari copies its cookies to the application when it is added to the home screen, [since iOS 17.2](https://webkit.org/blog/14787/webkit-features-in-safari-17-2/). Installing comes after signing in for that reason. Both then share one session: a single device in the list, signed out together.
