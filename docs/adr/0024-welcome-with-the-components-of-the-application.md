# Welcome with the components of the application

The welcome explains the application to an account that never saw it. `welcomed_at`, on the account, is the only thing it stores, and the only condition to show it: the pantry leads to `/welcome` while it is empty, whatever the stock holds. A cookie would show it again on every device. What somebody says would help them only orders the steps and is counted without a name; what they choose on the way, their first name or whether dates are followed, is saved at once by the forms of the account and of the household, so leaving early loses nothing.

The date is written on reaching the last step, not on leaving it: that step connects a phone, which would otherwise start the welcome again.

Each step shows one thing, drawn by the component that draws it in the application, with the products of a made-up kitchen (`sampleKitchen`). Showing the real pages in a frame the size of a phone was tried first. It needed a page of its own, a second copy of the application and work to keep it fast, and drew menus, filters and buttons that explain nothing. Pictures would have to be taken again in every language at each change.

What belongs to no capability lives in `app/welcome`, as `app/mcp` does: its page reads the account, the household and the sample together.
