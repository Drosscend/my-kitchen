# Give each language its own addresses, and each account its own language

Search engines file a page under one language, and never read the ones a cookie or a header would pick. Every public page therefore has an address per language, `/en/expiry-dates` for `/expiry-dates`, each naming the others with `hreflang`, in its HTML as in the sitemap; readers of any other language are pointed to English. French keeps the addresses it had, without a prefix, since they were already indexed. A page never redirects by the language of the browser: a crawler would only ever see one.

Behind a session, an address holds no language, since a household may speak several. The account has one, and a time zone, both taken from the browser at sign-up and changed in the profile. They follow the person rather than the request: a mail or a push is written in the language of whoever receives it, an expiry date is late by their clock, and the digest leaves at eight where they live. A visitor without an account gets the language of the last public page they read, else that of their browser.

Household names, ingredients and recipes stay as they were typed. What is common to kitchens, such as the usual products and their quantities, is a list per language and not a translation.
