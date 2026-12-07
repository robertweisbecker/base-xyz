import * as stylex from "@stylexjs/stylex";
import { typescaleStyles, textStyles } from "@/components/text/text.stylex";
import { tokens } from "@/theme/tokens.stylex";
import { menuItemVars } from "./menu-item-vars.stylex";

/** Marker for selectable item roots shared by Menu, Select, Combobox, Autocomplete, and related components. */
export const itemMarker = stylex.defineMarker();

/** Marks Menu.Trigger so Menu.TriggerIcon can rotate while the popup is open. */
export const menuTriggerMarker = stylex.defineMarker();

/** Canonical selectable-row styles owned by Menu; Select, Combobox, and others compose them. */
const parts = stylex.create({
	item: {
		borderRadius: tokens["--radius-md"],
		cornerShape: "superellipse(1.4)",
		outline: "0",
		paddingBlock: menuItemVars.paddingBlock,
		textDecoration: "none",
		alignItems: "center",
		columnGap: menuItemVars.columnGap,
		cursor: { default: "default", ":any-link": "pointer" },
		display: "grid",
		gridTemplateColumns: menuItemVars.columns,
		opacity: { "[data-disabled]": 0.48, default: 1 },
		paddingInlineEnd: menuItemVars.paddingInlineEnd,
		paddingInlineStart: menuItemVars.paddingInlineStart,
		rowGap: menuItemVars.rowGap,
		userSelect: "none",
		minHeight: menuItemVars.minHeight,
	},
	label: { gridColumn: "2", minWidth: 0 },
	indicator: {
		gridColumn: "1",
		alignItems: "center",
		alignSelf: "start",
		color: menuItemVars.indicatorColor,
		display: "inline-flex",
		justifyContent: "center",
		visibility: { "[data-checked]": "visible", "[data-selected]": "visible", default: "hidden" },
		minHeight: "1lh",
		width: tokens["--space-4"],
	},
	sm: {
		paddingBlock: tokens["--space-1"],
		lineHeight: tokens["--line-height-2"],
		minHeight: tokens["--size-control-sm"],
	},
	md: {
		paddingBlock: tokens["--space-1-5"],
		lineHeight: tokens["--line-height-2"],
		minHeight: tokens["--size-control-md"],
	},
	lg: {
		paddingBlock: tokens["--space-2"],
		lineHeight: tokens["--line-height-3"],
		minHeight: tokens["--size-control-lg"],
	},
});

export const menuItemStyles = {
	item: [itemMarker, textStyles.body, parts.item],
	label: parts.label,
	indicator: parts.indicator,
} as const;

/** Selectable-row typography and height aligned with the shared field-control sizes. */
export const menuItemSizeStyles = {
	sm: [typescaleStyles["1"], parts.sm],
	md: [typescaleStyles["2"], parts.md],
	lg: [typescaleStyles["3"], parts.lg],
} as const;

export type MenuItemSize = keyof typeof menuItemSizeStyles;

export const menuItemVariantStyles = stylex.create({
	default: {
		backgroundColor: { "[data-highlighted]": tokens["--bg-highlight"], default: "transparent" },
		color: { "[data-highlighted]": tokens["--fg"], default: tokens["--fg"] },
		[menuItemVars.indicatorColor]: tokens["--fg-accent"],
	},
	primary: {
		backgroundColor: { "[data-highlighted]": tokens["--bg-primary"], default: "transparent" },
		color: { "[data-highlighted]": tokens["--fg-accent-contrast"], default: tokens["--fg"] },
	},
	error: {
		backgroundColor: { "[data-highlighted]": tokens["--bg-error"], default: "transparent" },
		color: {
			"[data-highlighted]": tokens["--bg-error-primary"],
			default: tokens["--bg-error-primary"],
		},
	},
});

export type MenuItemVariant = keyof typeof menuItemVariantStyles;
