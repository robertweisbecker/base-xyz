# design-sync notes

- **Scope (user's choice, 2026-11-28): tokens, type and simple components.** `components.json` is the list; `titleMap` nulls every other story title. To add a component, add it there, remove or replace its `titleMap` entry, rebuild, grade.
- **Setup on a clone:** `npm ci`; stage `.ds-sync/`; build the reference storybook; then `buildCmd` before every converter or driver run. Built from `origin/main` with Node 24.9 (the token script needs `registerHooks` and type stripping).
- `build-lib.mjs`: the app has no library build, so this makes one under `.cache/pkg`. Stories are a second entry only so their StyleX atoms reach the stylesheet. `use-sync-external-store` stays external because rolldown would leave its `require("react")`. `fonts.css` is left out (library mode inlines fonts) and shipped by `extraFonts`.
- **React 18:** the artifact ships React 19, but a design canvas supplies its own React, and the artifact type lists 18. `react18/jsx-runtime.js` wraps components in `forwardRef` there (18 drops a `ref` prop on function components, which breaks refs, `render` composition and tooltips), and `build-lib.mjs` rewrites `<Context value>` to `<Context.Provider value>` (18 crashes on it). On React 19 nothing is wrapped. The type's `artifact-type/demo.json` carries React 18 builds to test with. Previews run on 19, so grading cannot see this.
- `build-tokens.mjs`: writes readable tokens, because compiled StyleX turns `light-dark()` into `--lightningcss-*` helpers that tokens.json cannot read. It sets those helpers with each mode: without them, component styles that use `light-dark()` directly (secondary buttons) lose their background outside a ThemeProvider.
- Tokens are repeated on `[data-mode]` elements so the aliases resolve again in a nested theme.
- `overrides/story-imports.mjs`: StyleX transform for story source, `@/` alias, shims only the shipped modules, inlines `public/*.svg`. Marked `FORK`.
- Decorators do not bundle (`.woff2`). That is fine: theme and mode come from `<html>`. Do not set `provider` to ThemeProvider, it would take the mode away from the page's theme picker.
- Type extraction across all 66 public components ran over 6 minutes without finishing; 20 take seconds.

## Verified 2026-11-28

- All 158 color tokens against the unsplit source, 2 themes x 2 modes, at the root and nested.
- 74 stories in light and dark, 18 computed properties per element against Storybook: 146 of 148 renders match. The other two are Kbd Composition, whose tooltip portal is outside the compared root; checked by eye.

## Known warns

- `[TOKENS_MISSING]`: variables set at runtime (`--x-*`, Base UI's `--popup-*`, drawer, toast and tabs), all from story code or inline styles.
- `[REFERENCE_STALE?]` after a build change with no source change.

## Re-sync risks

- The preview page is white, Storybook is `--canvas`: a missing background on a white component is invisible in the images. Compare computed styles.
- A new React 19-only API in a synced component (`use`, `useEffectEvent`, `useActionState`, `<Activity>`) would crash on 18 again. Render and ref-check every component on 18 before publishing.
- `synced`/`support` names must exist in `src/components/index.ts`, whose `export { } from` form `build-lib.mjs` parses.
- Story helpers in component READMEs are called out in `conventions.md`; keep its component list equal to `components.json`.
- Apercu is a commercial font; the user was told to check its license.
