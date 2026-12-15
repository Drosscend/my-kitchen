# Vendor shadcn components

The UI primitives are shadcn components (Base UI, Vega style) copied into `inertia/components/ui`; one application uses them, so no design system package or Storybook. They stay identical to the registry, the Toaster pinned to the light theme aside, and lint and format skip them. The shadcn CLI does not resolve the `~` alias from this repository: generate a component in a scratch project (style `base-vega`, `cn` as utils alias) and copy it over.
