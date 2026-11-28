# base-xyz: tokens, type and simple components

`window.BaseXyz` holds 20 components: `Avatar`, `Badge`, `Box`, `Button`, `Callout`, `Checkbox`, `Code`, `Grid`, `Heading`, `IconButton`, `Kbd`, `Label`, `Link`, `LinkButton`, `Loader`, `Separator`, `Stack`, `Switch`, `Text`, `Textarea`. It also has `CheckboxGroup`, `KbdGroup`, `Field`, `ThemeProvider` and `useTheme`. There are no dialogs, menus, selects, tabs, tables or toasts here: build those from your own markup with the tokens below.

Component READMEs show Storybook source. `StateSpecimen`, `styles.*`, `xstyle` and any component not listed above are story helpers and are not available to you. `xstyle` needs a compiler: use `style` instead.

## Setup

Set theme and mode on `<html>`. No provider is required.

```html
<html data-theme="mp" data-mode="light"></html>
```

- `data-mode`: `light` (also when absent), `dark`, or `system`.
- `data-theme`: leave it off for the default theme (system fonts, blue accent). `mp` uses Apercu fonts, a violet accent and warmer grays. Use `mp` with `light` only: it is a light palette, and in dark mode just part of it changes.
- To theme one region, wrap it in `<ThemeProvider theme="default" mode="dark">`, or set both attributes on an element and give it `color: var(--fg)`. An outermost `ThemeProvider` also sets the attributes on `<html>`; nest a regional one inside a page-level one.
- The page background is `var(--canvas)`.

## Styling

Components: use props. `Button`, `IconButton` and `LinkButton` take `variant` (`primary`, `secondary`, `neutral`, `subtle`, `ghost`, `plain`, `error`) and `size` (`xs` to `lg`). `Badge` and `Callout` take `hue` (`neutral`, `accent`, `success`, `warning`, `error`). `Text` and `Heading` take `size` (`"1"` to `"9"`) and `color`. `IconButton` needs `icon` and `label`. Use `LinkButton`, not `Button`, to navigate. Icons are not shipped: pass an inline `<svg>`.

Layout: use `Box`, `Stack` and `Grid`. Their spacing props (`gap`, `p`, `px`, `py`, ...) and the margin props on most components (`m`, `mt`, ...) take steps, where `4` means `--space-4` (16px).

Your own markup: use `var(--*)`, never literals.

| Use           | Tokens                                                                                                                  |
| ------------- | ----------------------------------------------------------------------------------------------------------------------- |
| Backgrounds   | `--canvas`, `--page`, `--panel`, `--surface`, `--elevated`, `--bg-inset`, `--surface-subtle`                            |
| Text          | `--fg`, `--fg-muted`, `--fg-subtle`, `--fg-placeholder`, `--fg-disabled`, `--fg-inverse`                                |
| Accent        | `--bg-primary` with `--fg-accent-contrast`; `--bg-accent` with `--fg-accent`; `--focus` for rings                       |
| Status        | `--fg-success` on `--bg-success`; `--fg-warning` on `--bg-warning-subtle`; `--fg-error` on `--bg-error`                 |
| Borders       | `--border`, `--border-strong`, `--border-input`, width `--border-width`                                                 |
| Space, radius | `--space-0` to `--space-16`; `--radius-xs`, `--radius-sm`, `--radius-md`, `--radius-lg`, `--radius-xl`, `--radius-full` |
| Elevation     | `--shadow-xs`, `--shadow-sm`, `--shadow-md`, `--shadow-lg`                                                              |
| Motion        | `--motion-duration-quick`, `--motion-duration-short`, `--motion-ease-out`                                               |

Text roles are four tokens each, `--type-<role>-size`, `-line-height`, `-letter-spacing`, `-weight`: `body`, `large`, `label`, `supporting`, `code`, `heading-1` to `heading-6`, `display-1` to `display-3`.

Labels and metadata: sentence case, regular weight, `supporting`, `--fg-muted`. No all-caps or accent-colored eyebrows. `cursor: pointer` is for links only.

## Example

```jsx
const { Button, Field, Heading, Label, Stack, Text, Textarea } = window.BaseXyz;

<section
	style={{
		background: "var(--panel)",
		borderRadius: "var(--radius-lg)",
		boxShadow: "var(--shadow-sm)",
		padding: "var(--space-6)",
	}}
>
	<Stack gap={4}>
		<Heading size="5">Release notes</Heading>
		<Text color="muted" size="2">
			Shared with everyone in the workspace.
		</Text>
		<Field.Root>
			<Label>Summary</Label>
			<Textarea minRows={3} placeholder="What changed?" />
		</Field.Root>
		<Stack orientation="horizontal" gap={2}>
			<Button variant="primary">Publish</Button>
			<Button variant="ghost">Cancel</Button>
		</Stack>
	</Stack>
</section>;
```

Read `components/index.d.ts` for props and `components/bundle.css` for every token value before styling.
