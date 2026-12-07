import * as stylex from "@stylexjs/stylex";
import type { FieldSize } from "@/components/field/field.types";
import { textStyles, fontWeightStyles } from "@/components/text/text.stylex";
import { breakpoints, media } from "@/styles/constants.stylex";
import { tokens } from "@/theme/tokens.stylex";

/** Marker for Field roots observed by descendant form-control styles. */
export const fieldMarker = stylex.defineMarker();

/** Marker for labels whose leading choice control aligns supporting text. */
export const fieldLabelMarker = stylex.defineMarker();

const INTERACTIVE_CONTROL_HOVER =
	':hover:not(:focus-within):not([aria-invalid="true"]):not([data-active]):not([data-disabled]):not([data-invalid]):not([data-panel-open]):not([data-popup-open]):not([data-pressed]):not([data-readonly]):not([readonly])';

/** Canonical Field-family styles: one export per element role; granular parts serve irregular controls. */
const parts = stylex.create({
	root: {
		gap: tokens["--space-1"],
		display: "flex",
		flexDirection: "column",
		minWidth: 0,
	},
	labelColor: {
		color: {
			"[data-disabled]": tokens["--fg-subtle"],
			default: tokens["--fg"],
		},
	},
	label: {
		lineHeight: tokens["--line-height-2"],
	},
	description: {
		color: tokens["--fg-muted"],
		paddingInlineStart: {
			default: null,
			[stylex.when.siblingBefore(':has(> [data-field-choice-size="md"])', fieldLabelMarker)]:
				`calc(${tokens["--size-indicator-md"]} + ${tokens["--space-2"]})`,
			[stylex.when.siblingBefore(':has(> [data-field-choice-size="sm"])', fieldLabelMarker)]:
				`calc(${tokens["--size-indicator-sm"]} + ${tokens["--space-2"]})`,
		},
	},
	error: {
		gap: tokens["--space-1"],
		alignItems: "center",
		color: tokens["--fg-error"],
		display: "inline-flex",
		opacity: {
			"[data-ending-style]": 1,
			"[data-starting-style]": 0,
			default: 1,
		},
		transform: {
			"[data-ending-style]": "translateY(0)",
			"[data-starting-style]": "translateY(-4px)",
			default: "translateY(0)",
		},
		transitionDuration: tokens["--motion-duration-short"],
		transitionProperty: "opacity, transform",
		transitionTimingFunction: tokens["--motion-ease-out"],
	},
	requiredIndicator: {
		color: tokens["--fg-error"],
		marginInlineStart: tokens["--space-1"],
	},
	input: {
		borderColor: {
			// eslint-disable-next-line @stylexjs/valid-styles -- the compiler supports chained pseudo-class conditions; the lint rule is stricter than the compiler.
			[INTERACTIVE_CONTROL_HOVER]: {
				[media.canHover]: tokens["--border-input-hover"],
			},
			'[aria-invalid="true"]': tokens["--bg-error-primary"],
			"[data-disabled]": tokens["--border-disabled"],
			"[data-invalid]": tokens["--bg-error-primary"],
			"[data-popup-open]": tokens["--border-input-hover"],
			"[data-readonly]": tokens["--border"],
			'[readonly]:not([data-disabled],[data-invalid],[aria-invalid="true"])': tokens["--border"],
			default: tokens["--border-input"],
		},
		borderStyle: "solid",
		borderWidth: "1px",
		backgroundColor: {
			// eslint-disable-next-line @stylexjs/valid-styles -- the compiler supports chained pseudo-class conditions; the lint rule is stricter than the compiler.
			[INTERACTIVE_CONTROL_HOVER]: {
				[media.canHover]: tokens["--panel"],
			},
			"[data-disabled]": tokens["--bg-disabled"],
			default: tokens["--surface"],
		},
		color: {
			"[data-disabled]": tokens["--fg-muted"],
			"[data-readonly]": tokens["--fg"],
			default: tokens["--fg"],
		},
		cursor: {
			"[data-disabled]": "not-allowed",
			default: null,
		},
		opacity: {
			"[data-disabled]": 0.5,
			default: 1,
			[stylex.when.ancestor("[data-disabled]", fieldMarker)]: 0.5,
		},
		width: "100%",
	},
	inputUnstyled: {
		outline: "none",
		color: {
			"[data-disabled]": tokens["--fg-subtle"],
			"[data-readonly]": tokens["--fg"],
			"[readonly]": tokens["--fg"],
			default: tokens["--fg"],
		},
		"::placeholder": {
			color: tokens["--fg-muted"],
		},
	},
	inputDefault: {
		cursor: {
			"[data-disabled]": "not-allowed",
			"[data-readonly]": "default",
			"[readonly]": "default",
			default: "text", // necessary since this style gets applied to InputGroup (a div) too
		},
		"::placeholder": {
			color: tokens["--fg-placeholder"],
		},
	},
});

export const fieldStyles = {
	root: [fieldMarker, parts.root],
	label: [textStyles.supporting, fontWeightStyles.medium, parts.labelColor, parts.label],
	groupLabel: [textStyles.body, fontWeightStyles.semibold, parts.labelColor],
	itemLabel: [textStyles.label, parts.labelColor],
	description: [textStyles.supporting, parts.description],
	error: [textStyles.supporting, parts.error],
	requiredIndicator: parts.requiredIndicator,
	input: parts.input,
	inputUnstyled: parts.inputUnstyled,
	inputDefault: parts.inputDefault,
} as const;

export const fieldControlSizes = stylex.create({
	sm: {
		borderRadius: tokens["--radius-md"],
		cornerShape: "superellipse(1.6)",
		height: tokens["--size-control-sm"],
		minHeight: tokens["--size-control-sm"],
	},
	md: {
		borderRadius: tokens["--radius-md"],
		cornerShape: "superellipse(1.3)",
		height: tokens["--size-control-md"],
		minHeight: tokens["--size-control-md"],
	},
	lg: {
		borderRadius: tokens["--radius-lg"],
		cornerShape: "superellipse(1.6)",
		height: tokens["--size-control-lg"],
		minHeight: tokens["--size-control-lg"],
	},
});

export const fieldPaddingSizes = stylex.create({
	sm: {
		paddingBlock: tokens["--space-1"],
		paddingInlineEnd: tokens["--space-2"],
		paddingInlineStart: tokens["--space-2"],
	},
	md: {
		paddingBlock: tokens["--space-1-5"],
		paddingInlineEnd: tokens["--space-2"],
		paddingInlineStart: tokens["--space-2"],
	},
	lg: {
		paddingBlock: tokens["--space-2"],
		paddingInlineEnd: tokens["--space-3"],
		paddingInlineStart: tokens["--space-3"],
	},
});

export const fieldChoiceSizes = stylex.create({
	sm: { height: tokens["--size-indicator-sm"], width: tokens["--size-indicator-sm"] },
	md: { height: tokens["--size-indicator-md"], width: tokens["--size-indicator-md"] },
});

const fieldFontSizes = stylex.create({
	responsive: {
		fontSize: {
			default: tokens["--font-size-3"],
			[breakpoints.sm]: tokens["--font-size-2"],
		},
		letterSpacing: {
			default: tokens["--letter-spacing-3"],
			[breakpoints.sm]: tokens["--letter-spacing-2"],
		},
		lineHeight: {
			default: tokens["--line-height-3"],
			[breakpoints.sm]: tokens["--line-height-2"],
		},
	},
	lg: {
		fontSize: tokens["--font-size-3"],
		letterSpacing: "normal",
		lineHeight: tokens["--line-height-3"],
	},
});

export const fieldTextStyles = {
	sm: fieldFontSizes.responsive,
	md: fieldFontSizes.responsive,
	lg: fieldFontSizes.lg,
} as const;

/** Field control bundle in cascade order; `cursor` is the text-input cursor/placeholder layer or none. */
const bundle = (size: FieldSize, cursor: typeof parts.inputDefault | null) =>
	[
		parts.input,
		parts.inputUnstyled,
		cursor,
		fieldTextStyles[size],
		fieldControlSizes[size],
		fieldPaddingSizes[size],
	] as const;

/** Apply to a text input (`input`, `textarea`): surface, text cursor, sizing. */
export const fieldInputStyles = {
	sm: bundle("sm", parts.inputDefault),
	md: bundle("md", parts.inputDefault),
	lg: bundle("lg", parts.inputDefault),
} as const;

/** Apply to a button-like field trigger (select, combobox): surface and sizing without the text cursor. */
export const fieldControlStyles = {
	sm: bundle("sm", null),
	md: bundle("md", null),
	lg: bundle("lg", null),
} as const;
