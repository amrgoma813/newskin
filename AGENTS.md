## Development

When starting the dev server, use background mode:

```
astro dev --background
```

Manage the background server with `astro dev stop`, `astro dev status`, and `astro dev logs`.

## Design tokens

Direction D "Natural Luxury", chosen by Amr on 7 Dec 2026. Cairo, weights 400 / 600 / 700.

- `src/styles/tokens.css` is the only place a colour or a type value is written down. Forest `#153B2D`, Warm Ivory `#F8F5ED`, Soft Sand `#EAE2D2`, Champagne Gold `#C6A66A`, Deep Charcoal `#292D29`, plus derived steps of each.
- `src/styles.css` maps the Tailwind names (`forest-*`, `gold-*`, `ivory-*`, `stone-*`, `brand-*`, the weight scale) onto those tokens and loads `src/styles/home.css`, the hand-written homepage CSS, which is scoped to `.page-home`.
- Every page loads the same single stylesheet. Do not add a hex, a font-family or a second stylesheet to a page; add or change a token instead.
- Gold is for hairlines and figures only. Buttons are forest on ivory, or ivory on forest.

## Documentation

Full documentation: https://docs.astro.build

Consult these guides before working on related tasks:

- [Adding pages, dynamic routes, or middleware](https://docs.astro.build/en/guides/routing/)
- [Working with Astro components](https://docs.astro.build/en/basics/astro-components/)
- [Using React, Vue, Svelte, or other framework components](https://docs.astro.build/en/guides/framework-components/)
- [Adding or managing content](https://docs.astro.build/en/guides/content-collections/)
- [Adding styles or using Tailwind](https://docs.astro.build/en/guides/styling/)
- [Supporting multiple languages](https://docs.astro.build/en/guides/internationalization/)
