# SET Active Theme

Custom Shopify theme — a TypeScript port of [Shopify Dawn](https://github.com/Shopify/dawn) (forked around Dawn v12) with a Vite-driven build pipeline, Web-Components-based interactivity, and a viewport-scaling design system.

This theme powers setactive.co — PDP, collections, cart drawer, build-set / Paint a SET drawer, and all marketing surfaces.

> **A note on inherited identifiers.** A few code-level names (the `UcoastEl` Web Component base class, the `snippets/ucoast-ax.liquid` Liquid helper, the `seed.*` metafield namespace, and a handful of utility-snippet filenames prefixed `ucoast-`) are inherited from an earlier theme starter. They're part of SET's codebase now and ship in production — rename freely if it suits your conventions, just update every callsite simultaneously to avoid breakage. They're called out by their real names throughout this README and the handoff site so you can find them.

---

## Stack at a glance

- **Liquid** — Shopify's templating language
- **TypeScript** — all interactive code in `src/scripts/` (strict types via `tsconfig.json`)
- **SCSS** — in `src/styles/`, post-processed with `cssnano` + `cssnano-preset-advanced`
- **Vite 5.2** with `vite-plugin-shopify` (a.k.a. "Volt" — see [shopify-vite docs](https://shopify-vite.barrelny.com/guide/))
- **Shopify CLI 3.x** — for theme dev/push/pull
- **theme-check** — Liquid linter (`.theme-check.yml`)
- **ESLint + Prettier + Stylelint**
- **Node 20 / pnpm 10** (per CI; corepack-managed)

---

## Quick start

### Local dev

```bash
corepack enable
pnpm install --frozen-lockfile
npm install -g @shopify/cli @shopify/theme   # if not installed globally
```

Edit `shopify.theme.toml` to point at your dev theme ID (the shipped config uses theme ID `133392269397` on store `set-active`).

In two terminals:

```bash
# Terminal 1 — Vite dev server (https://localhost:3000, self-signed)
pnpm dev

# Terminal 2 — Shopify theme dev tunnel
shopify theme dev -e dev
```

Click through the SSL warning the first time. Edits to `src/` hot-reload via Vite; Liquid edits trigger Shopify CLI re-uploads.

### Production build & push

```bash
pnpm build
pnpm push                    # excludes live JSON (templates/, sections/, settings_data)
# or
pnpm ci:push:live            # requires CONFIRM_LIVE_PUSH=true
```

CI/CD uses Buddy.works for the deploy pipeline; `.github/workflows/ci.yml` is build-verification only. See the **Build & Deploy** page in the handoff site for the full pipeline.

---

## Module system

### CSS — prio vs. defer split per resource route

Inside `src/styles/modules/` you'll find module files for each resource route (base, product, collection, page, blog, customer, etc.). Each route has two variants:

- **`*-prio`** — above-the-fold, render-critical CSS
- **`*-defer`** — below-the-fold, deferred to avoid blocking first paint

To add a new SCSS file:
1. Add the file to the relevant folder inside `src/styles/`
2. Import it in the matching module under `src/styles/modules/`

The final Vite entry points are in `src/entry/`. Each file in `src/entry/` compiles to one bundle in `assets/`. Defer everything you can — but be aware that deferred CSS for above-the-fold sections will cause CLS.

Bundles cascade: `css-dir-product-defer.scss` includes the `product-defer` module *plus* the `base-defer` module, and so on for every route.

> **Tip:** as long as a single CSS file stays under ~80 KB, one combined file usually beats per-component splitting. Adjust the entry layout to match your build's profile.

Most CSS files are loaded in `layout/theme.liquid`; exceptions: `featured-product.liquid`, `main-collection.liquid`, and `main-product.liquid` load their own assets.

### TypeScript — Web Components register from entry points

The framework assumes Web Components for interactivity. Base class is `UcoastEl` in `src/scripts/core/UcoastEl.ts` (extends `HTMLElement` with built-in animation/intersection-observer support). 62 components extend it.

To create a new component:
1. Add the file to the relevant folder under `src/scripts/`
2. Link it from the relevant entry in `src/entry/`

Most components auto-register via a static `htmlSelector` on the class — `TsDOM` (the typed query helper, aliased as `q` throughout) handles the `customElements.define()` call. A few components (4) call `define()` explicitly.

Unlike CSS, TS isn't grouped into prio/defer modules — entries map directly. Some builds prefer prio-vs-defer JS splits; restructure as your build profile suggests.

---

## AX (viewport scaling) system

The theme scales **everything** — type, spacing, headers, drawers, badges, buttons — relative to a single CSS custom property `--ax` that fluidly clamps based on viewport width.

Defined in `src/styles/global/critical-css.scss` and inlined into every page via `snippets/critical-css.liquid`:

```scss
:root {
  --ax: calc(clamp(9rem, 27.78vw, 10rem) * .01);  // mobile
}
@media (min-width: 750px) {
  :root {
    --ax: calc(clamp(8rem, 6.944vw, 10rem) * .01); // desktop
  }
}
```

Pre-computed multiples `--ax1` through `--ax50` are also defined for the most common values:

```scss
.card { font-size: var(--ax15); padding: var(--ax8) var(--ax12); }
.header { height: calc(var(--ax) * 45); }
```

For inline-style values where pre-computed multiples don't fit, use the Liquid helper:

```liquid
style="width: {% render 'ucoast-ax', value: settings.logo_width %};"
```

### Practical implications

- **Site looks proportionally identical at 320px, 750px, and 1440px** — every dimension scales with viewport.
- **Translating Figma to code**: divide the Figma desktop pixel value by 10 to get the AX multiple. A 150px element in a 1440px frame = `var(--ax15)`.
- Don't write raw `px` values in component CSS — use AX. Pixel-perfect "don't scale" values still go in plain `px` or `rem`.
- Built-in SCSS sugar: `$ax1`–`$ax50` variables are also available, plus an `ax(N)` function for arbitrary values.

The scaling parameters assume a 1440px desktop design and 375px mobile design. Adjust those in `functions.scss`/`variables.scss` if your design system is different.

---

## Critical CSS workflow

Critical CSS and JS files are not part of the standard Vite build. When you run `pnpm build`, a `critical.css` is emitted to `assets/`. Currently you'll need to copy that into `snippets/critical-css.liquid` (or wire up Shopify's `inline_asset_content` filter on a future refactor).

---

## Sections Rendering API for live updates

For interactions that depend on Liquid re-renders (variant change, swatch click, color group switch, inventory-status update), the theme uses Shopify's [Sections Rendering API](https://shopify.dev/docs/storefronts/themes/architecture/section-rendering-api):

```ts
fetch(`${product.url}?variant=${id}&section_id=${main_product_section_id}`)
```

Canonical example: `src/scripts/product/product-info.ts:97`. Same pattern in `src/scripts/theme/variant-selects.ts` for swatch hops between sibling products.

This is why the cart, swatches, inventory status, and pre-order box update without a page reload — they hit the section render endpoint and swap DOM. Anything that needs to be live in those updates must be inside the section's rendered HTML, not in JS-only state.

---

## GWP (Gift With Purchase) metaobject setup

The theme ships with a Gift-With-Purchase feature that runs primarily in Liquid and uses the Sections Rendering API on cart reload to re-render offer eligibility.

The cart features expect a specific metaobject definition structure. If you're spinning the theme up on a fresh store, use the [Shopify GraphiQL App](https://shopify.dev/docs/api/usage/api-exploration/admin-graphiql-explorer) (with read/write permissions for metaobject, metafield, customer, and product) to install these four definitions in order. **SET Active's store already has these set up — you only need this if you're cloning the theme to a new store.**

### 1. Offer Group (Product)

```graphql
mutation CreateMetaobjectDefinition($definition: MetaobjectDefinitionCreateInput!) {
  metaobjectDefinitionCreate(definition: $definition) {
    metaobjectDefinition { id }
    userErrors { field message code }
  }
}
```

Variables:

```json
{
  "definition": {
    "name": "Offer Group (Product)",
    "type": "offer_group_product",
    "description": "A group of products promoted for an offer. Attach this to an offer.",
    "fieldDefinitions": [
      { "key": "label", "name": "Label", "type": "single_line_text_field", "required": true, "validations": [] },
      { "key": "products", "name": "Products", "type": "list.product_reference", "required": false, "validations": [] }
    ],
    "capabilities": {
      "publishable": { "enabled": true },
      "translatable": { "enabled": true }
    }
  }
}
```

Save the returned `gid://shopify/MetaobjectDefinition/...` ID — you'll reference it in step 4.

### 2. Offer Condition (Customer)

```json
{
  "definition": {
    "name": "Offer Condition (Customer)",
    "type": "offer_condition_customer",
    "description": "Attach to an offer to enable or disable an offer for this customer group.",
    "fieldDefinitions": [
      { "key": "label", "name": "Label", "type": "single_line_text_field", "required": true, "validations": [] },
      {
        "key": "metafields_include",
        "name": "Include Customer Group",
        "type": "list.single_line_text_field",
        "required": false,
        "validations": [ { "name": "choices", "value": "[\"vip\"]" } ]
      },
      {
        "key": "metafields_exclude",
        "name": "Exclude Customer Group",
        "type": "list.single_line_text_field",
        "required": false,
        "validations": [ { "name": "choices", "value": "[\"vip\"]" } ]
      }
    ],
    "capabilities": {
      "publishable": { "enabled": true },
      "translatable": { "enabled": true }
    }
  }
}
```

The `choices` enum lists the customer-group tags merchants can include/exclude. Add additional tags here as your customer segments grow.

### 3. Offer Condition (Cart Threshold)

```json
{
  "definition": {
    "name": "Offer Condition (Cart Threshold)",
    "type": "offer_condition_cart_threshold",
    "description": "Attach to an offer to enable or disable based on cart subtotal.",
    "fieldDefinitions": [
      { "key": "label", "name": "Label", "type": "single_line_text_field", "required": true, "validations": [] },
      { "key": "minimum_cart_value", "name": "Minimum Cart Value", "type": "money", "required": true, "validations": [] },
      { "key": "maximum_cart_value", "name": "Maximum Cart Value", "type": "money", "required": false, "validations": [] }
    ],
    "capabilities": {
      "publishable": { "enabled": true },
      "translatable": { "enabled": true }
    }
  }
}
```

### 4. GWP Offer (top-level)

You'll need the three IDs from steps 1–3 to fill in the placeholders below. Replace `<offer_group_product_id>`, `<offer_condition_customer_id>`, `<offer_condition_cart_threshold_id>` with the real `gid://shopify/MetaobjectDefinition/...` values.

```json
{
  "definition": {
    "name": "GWP Offer",
    "type": "gwp_offer",
    "description": "Top-level offer configuration. Add all conditions and the product offer group here.",
    "fieldDefinitions": [
      { "key": "label", "name": "Label", "type": "single_line_text_field", "required": true, "validations": [] },
      { "key": "display_title", "name": "Success Message", "type": "single_line_text_field", "required": true,
        "validations": [ { "name": "max", "value": "36" } ] },
      { "key": "display_cta", "name": "Display CTA", "type": "single_line_text_field", "required": true,
        "validations": [ { "name": "max", "value": "18" } ] },
      { "key": "product_offer", "name": "Product Offer", "type": "metaobject_reference", "required": true,
        "validations": [ { "name": "metaobject_definition_id", "value": "<offer_group_product_id>" } ] },
      { "key": "enable_condition_operator", "name": "Enable Condition Operator", "type": "single_line_text_field", "required": false,
        "validations": [ { "name": "choices", "value": "[\"OR\",\"AND\"]" } ] },
      { "key": "enable_conditions", "name": "Enable Conditions", "type": "list.mixed_reference", "required": false,
        "validations": [ { "name": "metaobject_definition_ids",
          "value": "[\"<offer_condition_customer_id>\",\"<offer_condition_cart_threshold_id>\"]" } ] },
      { "key": "disable_condition_operator", "name": "Disable Condition Operator", "type": "single_line_text_field", "required": false,
        "validations": [ { "name": "choices", "value": "[\"OR\",\"AND\"]" } ] },
      { "key": "disable_conditions", "name": "Disable Conditions", "type": "list.mixed_reference", "required": true,
        "validations": [ { "name": "metaobject_definition_ids",
          "value": "[\"<offer_condition_customer_id>\",\"<offer_condition_cart_threshold_id>\"]" } ] },
      { "key": "json", "name": "JSON", "type": "json", "required": false, "validations": [] }
    ],
    "capabilities": {
      "publishable": { "enabled": true },
      "translatable": { "enabled": true }
    }
  }
}
```

Once installed, merchants attach a `GWP Offer` metaobject entry to a product via the `custom.gwp_offers` metafield and the cart-side rendering takes care of the rest.

---

## Optimization checklist before a major release

The theme is configured to hit ~1.5s mobile LCP with no CLS when used as designed, but it's worth pruning before any major handoff to a new agency or merchant:

1. **Strip unused code** — sections, snippets, optional bundles, theme blocks that aren't currently active.
2. **Audit the Vite entry layout** — once you know what's live, regroup `src/entry/` files for the best balance of prio/defer per route.
3. **Audit `loading="lazy"` and `fetchpriority="high"`** — see the Theme page in the handoff site for known gaps.
4. **Run Lighthouse** on the actual live theme, not the dev preview. The Buddy pipeline has a Lighthouse step (currently disabled) that you can re-enable as a CI gate.

---

## What was removed before zipping

To keep the handoff free of internal IP, the following were stripped during sanitization:

- `.git/` history — start fresh: `git init && git add . && git commit -m "Initial commit (from SET Active handoff)"`
- `.github/` workflow files — see the handoff site's Build & Deploy page for the GitHub Actions / Buddy pipeline reference
- Internal planning docs (`docs/plans/`)
- Editor / agent configuration (`.cursor/`, `AGENTS.md`, `CLAUDE.md`)
- Original `README.md` (replaced by this file)
- `release-notes.md` and `TODO.md` (rewritten and embedded in the handoff site)
- `node_modules/` (run `pnpm install`)
- `.shopify/` directory (regenerated on first `shopify theme dev`)
- `.env*` files

---

## Where to go next

The handoff site (in the parent folder of this zip — open `index.html` in a browser) is the structured reference for everything beyond the codebase itself:

- **Architecture** — system map, data flow, trust boundaries
- **Theme** — folder map, conventions, customizer surface, known performance backlog
- **Custom Apps** — Time-Based Discount, Urgency Messaging, Paint a SET
- **Metafields & Metaobjects** — full inventory with code references
- **Product Logic** — sold-out, pre-order, back-ordered, urgency, swatches
- **Drops** — drop playbook, page templates, drop-day operator guide
- **Build & Deploy** — Buddy pipeline, GitHub Actions, custom shell scripts
- **Integrations** — full 70-app inventory grouped by purpose
- **Gotchas** — older base theme notes, planned migrations, app stack
- **Runbooks** — step-by-step recipes for common edits
