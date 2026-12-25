# Render the indexed pages on the server

Link previews, Bing and the crawlers of assistants read the HTML as served, and the Inertia shell holds no text. The landing page, the feature pages and the legal notice are therefore rendered on the server and hydrated, each with its own `seo` props. Every other page stays client side and gets a noindex tag from the layout, so `robots.txt` blocks no page. The indexed pages are listed in `app/shared/public_pages.ts`, which the sitemap follows, and matched in `config/inertia.ts`.
