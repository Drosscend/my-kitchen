# Play the server while it cannot be reached

A shop often has no network, or one that lets nothing through. The shopping list opens there all the same, and is ticked, filled and sorted. The rest of the application is used at home and says that there is no network, and so does putting the purchases away: what was ticked waits for it.

`OfflineClient` takes the place of the HTTP client of Inertia, its own extension point. When the server cannot be reached, fails, or stays silent for six seconds, one in airplane mode, it answers with the page it kept, changed by what the user just did. Forms, links and dialogs get an ordinary answer, so none of them knows about the network. Keeping the changes in the page instead would have made each form handle two cases. `GestureQueue` holds what waits, `ServerLink` sends it, and `OfflineRules` is all the three know of the application.

A **gesture** is a write held in the browser. `shopping_gestures.ts` says what each one shows, and nothing the server derives from it. A write it does not name needs the network, and leaves after the gestures, since it may speak of what they changed.

A gesture is held before it leaves, so it survives the page and keeps its place: two ticks made at once arrive in the order they were made. Gestures leave one by one, from one tab at a time, once the server answers again. One the server fails on holds back the others until it passes: a failure is a fault to fix, and giving the gesture up would lose it. Each says what it changes and not the whole row, so the last one to arrive wins only on the same field. One replaces the last change of the same field, if it still waits: an item ticked then put back is one change, not two. What one creates bears its identifier until the server names it: the gestures that follow are then corrected. A refusal is shown, and the page of the server replaces what was on screen.

A lost answer looks like a request that never left, so the server may receive a gesture twice. All of them may be: ticking twice ticks once, and an item asked for again is listed once. Putting purchases away or taking 100 g out would count twice, and would need the server to remember each request it received. That is why they are not gestures.

A band at the top of the page says that the server does not answer, and how many gestures wait for it. It follows what the client meets, not `navigator.onLine`, which knows nothing of a network that lets nothing through.

The service worker only opens the document and the files of the page. Without the network every address leads to the shopping list, the installed application included, which starts on the pantry. The page is kept for one build, since that of another one may not fit its components. It is read again each time the application opens or comes back to the screen, and after each write made elsewhere, or a list last seen a week ago would open in the shop. Signing out deletes it; the gestures not sent yet stay, and only the account that made them sends them.

The `XSRF-TOKEN` cookie lasts as long as the session, or the gestures of an afternoon would be refused.

Inertia has no offline mode, and the packages that add one are experiments for Vue. Workbox would replace the few lines of the service worker, not the gestures. TanStack Query would bring a second way to hold the data of the server. Background Sync does not exist on iOS, so gestures leave while the application is open.
