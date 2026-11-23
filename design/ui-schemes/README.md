# Prompt Keeper UI direction studies

Five static studies of the same Prompt Keeper screen, each rendered through a different brand system. The goal is to choose a visual direction before changing the application.

## View the studies

Open [`index.html`](./index.html) in a browser. It contains:

- a comparison card for each direction, linked to the full-size page;
- a decision table across density, signature move, and risk;
- a recommendation and a short post-selection plan.

Direct links:

1. [`scheme-01-linear.html`](./scheme-01-linear.html) — Linear, Precision Dark
2. [`scheme-02-raycast.html`](./scheme-02-raycast.html) — Raycast, Command Dark
3. [`scheme-03-notion.html`](./scheme-03-notion.html) — Notion, Warm Library
4. [`scheme-04-supabase.html`](./scheme-04-supabase.html) — Supabase, Developer Green
5. [`scheme-05-cursor.html`](./scheme-05-cursor.html) — Cursor, Editor Paper

## What is identical

Every study uses the same 1440 × 900 desktop frame and the same content:

- sidebar with four asset types, sync state, repository card, and settings;
- search, sync, and create actions in the top bar;
- six prompt rows with tags, versions, and sync state;
- a prompt detail view with variables, delivery targets, and activity;
- the same prompt body, including `{{language}}` and `{{code}}` variables.

Only the visual system changes. That keeps the comparison honest: you are choosing a tone and hierarchy, not a different information architecture.

## Source references

| Direction | Reference file |
| --- | --- |
| Linear | `brands-design-md/brands/linear.app/DESIGN.md` |
| Raycast | `brands-design-md/brands/raycast/DESIGN.md` |
| Notion | `brands-design-md/brands/notion/DESIGN.md` |
| Supabase | `brands-design-md/brands/supabase/DESIGN.md` |
| Cursor | `brands-design-md/brands/cursor/DESIGN.md` |

The studies are interpretations, not pixel replicas of the source products. Brand-specific tokens are applied to a product UI rather than a marketing page.

## Files

```text
design/ui-schemes/
  index.html                 comparison gallery
  preview.template.html      shared markup for the five studies
  generate-previews.mjs      generates the five scheme pages from the template
  capture-previews.mjs       renders screenshots with Playwright + installed Chrome
  scheme-*.html              generated studies
  assets/base.css            shared app-frame structure and semantic tokens
  assets/{brand}.css         brand token values and component overrides
  previews/*.png             rendered screenshots used by the gallery
```

The generated `scheme-*.html` files are checked in for easy viewing. Edit `preview.template.html` or the brand CSS, then regenerate:

```bash
node design/ui-schemes/generate-previews.mjs
node design/ui-schemes/capture-previews.mjs
```

The capture script uses `channel: "chrome"` because the local Playwright browser cache may not match the project's Playwright version. Chrome must be installed.

## Decision status

**Selected: 02 Raycast — Command Dark.** The direction is documented in [`docs/design.md`](../../docs/design.md) and applied to the application. Dark is the canonical default; light is a derived high-contrast variant.

The complete token set is mapped to `src/renderer/index.css`. The renderer uses the `dark` class on the root element and `readThemePreference` defaults to `dark` for new and unset preferences.

## Notes

- These pages are static. Sample data is not connected to SQLite, Git, or IPC.
- The studies are English-only like the rest of the repository.
- No runtime dependency was added to the application.
