---
paths:
  - 'resources/lang/**'
---

# Texts

- Every text a person reads is an ICU message of `resources/lang/<locale>`, one file per subject. Its identifier says what the text is for, never what it says.
- A sentence is one message, even when it holds a link or a bold part: a tag marks the part, and `RichText` gives its component. Never glue two messages together, nor a message to a word.
- A count is written with `{count, plural, …}` and `#`, never with a condition in the code.
- French says "tu".
- An apostrophe is `’`: a straight one quotes what follows it.
- The texts of a page search engines read are listed with it in `app/shared/public_pages.ts`. Those no page shows, or no page behind a session, are listed in `app/shared/page_texts.ts`.
