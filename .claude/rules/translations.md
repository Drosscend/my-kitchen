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
- Use the words of the [glossary](../../CONTEXT.md) in French, and in another language those its files already use. « Mon Garde-Manger » is never translated.
- An apostrophe is `’`: a straight one quotes what follows it.
- A language also has its common products in `src/inventory/domain/common_products`, its recipe units in `inertia/lib/recipe_units.ts`, and its pictures in `public/landing` and `public/og`.
- The texts of a page search engines read are listed with it in `app/shared/public_pages.ts`. Those no page shows, or no page behind a session, are listed in `app/shared/page_texts.ts`.
