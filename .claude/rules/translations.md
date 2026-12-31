---
paths:
  - 'resources/lang/**'
---

# Texts

- Every text a person reads is an ICU message of `resources/lang/<locale>`, one file per subject. Its identifier says what the text is for, never what it says.
- A sentence is one message, even when it holds a link or a bold part: a tag marks the part, and `RichText` gives its component. Never glue two messages together, nor a message to a word.
- A count is written with `{count, plural, …}` and `#`, never with a condition in the code.
- Every language is informal: "tu", "du", "tú", "tu", "ty", "je", and "você" in Brazil.
- The languages are those of `src/core/domain/locale.ts`, complete at every commit: a text added in French is written in all of them. `tests/unit/shared/translations.spec.ts` compares their identifiers, values, tags and plurals.
- One thing has one word: that of the [glossary](../../CONTEXT.md) in French, and in another language the one its navigation and its page titles use. Only the texts written for search engines and the first sentence of the home page may take the word people search for. « Mon Garde-Manger » is never translated.
- An apostrophe is `’`: a straight one quotes what follows it.
- A language also has its products in `src/inventory/domain/product_dictionary`, its recipe units in `inertia/lib/recipe_units.ts`, and its pictures in `public/landing` and `public/og`. When a screen they show changes, the pictures, their alternative texts and the words of the public pages follow in every language.
- The texts of a page search engines read are listed with it in `app/shared/public_pages.ts`. Those no page shows, or no page behind a session, are listed in `app/shared/page_texts.ts`.
