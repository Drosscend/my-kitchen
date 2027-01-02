---
paths:
  - 'inertia/**'
---

# Interface

`inertia/pages` holds the pages, `inertia/components/ui` the components of the shadcn registry, `inertia/components` every other component, unclassified, `inertia/lib` the hooks and helpers, one file per subject, and `inertia/shops` the logos of the shops, one file per chain, named after it.

## Components

- `inertia/components/ui/` is shadcn registry code built on UI SDK: never reformat, lint or clean it. Only an import path and a text the user gets are adapted, and `toast.tsx` and `button.tsx` carry our look ([ADR 0006](../../docs/adr/0006-vendor-shadcn-components-instead-of-a-design-system.md)). Look there before writing a component.
- Import a part of UI SDK directly only when `ui/` has no component for it, as the suggestions of a field do, or in a wrapper such as `FormField` and `DialogSheet`. Read `node_modules/@ui-sdk/react/docs/llms.txt` and the page of the component first.
- A list or a menu renders in place, above the page: it inherits the styles of its parent and its events bubble there.
- A page of the kitchen or of the settings goes in `Page`, and a settings page is made of the parts of `components/settings.tsx`. The title of the browser tab names the page as its heading or its tab does.
- Settings with several sections use `SettingsPage`: a menu of `SettingsMenuLink`, each giving the state of its section, and one page per section. Their own frame, such as `AccountPage`, holds the heading and the menu, so a page only gives its title and its content.
- A row of a list with more than one thing to say or do, such as a device or a member, opens on a sheet that holds its actions.
- A control says what it changes, and shows only while it changes something: when it could touch several things, such as the batches of a product, it opens the sheet where each has its own. What a stamp or a heading says is not written again beside it.
- A control with its label is a `FormField`, or a `TextField` for an input: it ties the label and the error to the control.
- A dialog is a `DialogSheet`, docked to the bottom on phones; a confirmation is an `AlertSheetContent`, or a `ConfirmDeleteDialog` when it deletes. A dialog with a form closes only once its submission succeeds.
- A button is `lg` in a dialog, in a form that fills its page and in the bar at the bottom of a phone, and keeps its default height elsewhere. On a phone, two buttons side by side share the whole width of the page, as `PageHeader` does. Something to choose is a `Chip`. What leaves a list shows a bin, what leaves its own sheet a red link, or a red button when leaving is its main action.
- A search box is a `SearchBox`, and filters with `search` of `inertia/lib/search.ts`.
- Recipe steps and notes are edited with TipTap.
- A text is written with `useTranslate`, or `RichText` when it holds a link or a bold part, from `resources/lang` ([texts](translations.md)); a quantity with its unit with `useQuantityFormat`, a date with `useDateFormat`.

## Styles

- The theme lives in `inertia/css/app.css`, light only: no `dark:` class. Use its colours, its sizes of text, its radiuses and its utilities, such as `magnet`, `pinned`, `highlight`, `paper-stack`, `ruled` and `page-width`: a value between brackets is for a drawing or a layout. A text keeps a contrast of 4.5 with its background.
- Tailwind classes live in `className` only, never in a constant or a lookup table: a variant goes through a `data-*` attribute, a colour through `data-swatch`, a grid shared by siblings through a CSS variable on their parent, a recurring block through an `@utility`. Merge them with `cn`.

## Animations

- An animation says where a product went or what just changed, never more. The work is already done when it plays, and nobody waits for it.
- One pace: `SETTLE` of `inertia/lib/motion.ts`, or `duration-300 ease-settle` in CSS. A list that moves row after row takes its delays from `staggerDelay`, so a hundred rows last no longer than eight.
- What plays on appearing is a CSS animation of `app.css`, under `motion-safe:`. What leaves or follows the finger goes through Motion, with `m` of `motion/react-m` and never `motion`. The page still works when its engine never loads.
- The same event looks the same everywhere: `useDeparture` sends a product to the shopping list or the basket, `SlammedStamp` marks a state that begins.
- `MotionProvider` is not on the indexed pages: an `m` with an `initial` state would stay hidden there.

## Navigation and forms

- Navigate and submit with `Link`, `Form` and `useRouter` of `@adonisjs/inertia/react` and a route name. A URL text comes from `client.urlFor`, never from a string built by hand.
- A link to a public page is a `PublicLink`, which leads to the current language.
- A link or a form on the content of a household carries the one of `useHousehold`, and what it follows, dates or prices, comes from `useInventorySettings`.
- A gesture on something already on screen, such as a quantity, a switch or a removal, shows at once with the `optimistic` option of the visit, through `inertia/lib/optimistic.ts` for a list. Show only the gesture: what the server derives from it, such as a low stock, comes with its answer. A creation, a new unit, and the removal of a member or an access wait for the server. Presses on plus and minus first wait two seconds together in `inertia/lib/stock_presses.ts`, so a slip put right changes nothing.
- The shopping list works without the network ([ADR 0026](../../docs/adr/0026-play-the-server-while-it-cannot-be-reached.md)). A new write of this page gets its effect in `inertia/lib/shopping_gestures.ts` when the server may receive it twice without harm; otherwise it needs the network.
- Each form of a settings page has its own `errorBag`.
- `onSuccess` also runs for a refusal flashed as `error`: check `page.flash.error` before emptying or closing a form.
- An answer without navigation, such as a text to copy or the state of a cooking session, goes through `useHttp`, never `fetch`.

## Rendering on the server

The pages listed in `config/inertia.ts` are rendered on the server ([ADR 0013](../../docs/adr/0013-render-the-indexed-pages-on-the-server.md)): they and the layout read nothing from `window`, the clock or the local time zone during render. The current day is the `today` shared prop.
