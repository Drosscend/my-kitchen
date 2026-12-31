# Vendor shadcn components

The UI primitives are shadcn components (UI SDK, Vega style) copied into `inertia/components/ui`; one application uses them, so no design system package or Storybook. They stay identical to the registry, the texts, the look of the messages and that of the buttons aside, and lint and format skip them. The shadcn CLI does not resolve the `~` alias from this repository: generate a component in a scratch project (style `ui-sdk-vega`, `cn` as utils alias) and copy it over.

UI SDK is a beta released every week, whose patches change behaviour. `@ui-sdk/react` and `@ui-sdk/core` are pinned to the same exact version: an update reads the changelog and tries the bottom sheets on an iPhone and an Android phone, which no test covers.
