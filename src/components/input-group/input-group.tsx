import { Input as BaseInput } from "@base-ui/react/input";
import * as stylex from "@stylexjs/stylex";
import type { ComponentProps } from "react";
import type { PartProps } from "@/components/field/field";
import { fieldControlSizes, fieldStyles, fieldTextStyles } from "@/components/field/field.stylex";
import type { FieldSize } from "@/components/field/field.types";
import { FieldTextarea } from "@/components/textarea/textarea";
import { Tooltip } from "@/components/tooltip/tooltip";
import { media } from "@/styles/constants.stylex";
import { rootProps, type RootStyleProps } from "@/styles/props/base";
import { focusRing } from "@/styles/recipes/focus";
import { tokens } from "@/theme/tokens.stylex";
import { attrJoin } from "@/utils/attr-join";

/** Disabled chrome follows a nested input/textarea, not addon action buttons. */
const GROUP_HAS_DISABLED = ":has(:is(input, textarea):is([data-disabled], :disabled))";

const GROUP_HOVER = `:hover:not(:focus-within):not(:has([aria-invalid="true"])):not(${GROUP_HAS_DISABLED}):not(:has([data-invalid])):not(:has([readonly]))`;
const GROUP_READONLY = `:has([readonly]):not(${GROUP_HAS_DISABLED}):not(:has([aria-invalid="true"],[data-invalid]))`;

export type InputGroupVariant = "standard" | "elevated" | "subtle";
/** Inline Addon placement relative to the control. Default `start`. */
export type InputGroupAddonPosition = "start" | "end";

export type InputGroupRootProps = Omit<ComponentProps<"div">, keyof RootStyleProps> &
	RootStyleProps & { size?: FieldSize; variant?: InputGroupVariant };
export type InputGroupInputProps = PartProps<BaseInput.Props>;
export type InputGroupTextareaProps = PartProps<ComponentProps<"textarea">> & {
	/** Enables content-based resizing with this minimum row count; defaults to `rows`. */
	minRows?: number;
	/** Enables content-based resizing with this maximum row count; content beyond this scrolls. */
	maxRows?: number;
};
export type InputGroupAddonProps = PartProps<ComponentProps<"span">> & {
	/** Inline placement relative to the control. Default `start`. */
	position?: InputGroupAddonPosition;
};
export type InputGroupActionsProps = PartProps<ComponentProps<"div">> & {
	/** Inline placement relative to the control. Default `end`. */
	position?: InputGroupAddonPosition;
};
export type InputGroupHeaderProps = PartProps<ComponentProps<"div">>;
export type InputGroupFooterProps = PartProps<ComponentProps<"div">>;

const INTERACTIVE =
	'button, a, input, select, textarea, [role="button"], [role="link"], [tabindex]:not([tabindex="-1"])';

export const InputGroup = {
	Root: ({ size = "md", variant = "standard", ...props }: InputGroupRootProps) => (
		<div
			{...rootProps(
				props,
				fieldStyles.input,
				inputGroupParts.root,
				focusRing.within,
				fieldControlSizes[size],
				fieldTextStyles[size],
				inputGroupSizes[size],
				variant !== "standard" && inputGroupVariants[variant],
			)}
			data-variant={variant}
			data-size={size}
		/>
	),
	Input: (props: InputGroupInputProps) => (
		<BaseInput {...rootProps(props, fieldStyles.inputUnstyled, inputGroupParts.input)} />
	),
	Textarea: ({ rows = 1, ...props }: InputGroupTextareaProps) => (
		<FieldTextarea
			rows={rows}
			{...rootProps(
				props,
				fieldStyles.inputUnstyled,
				inputGroupParts.input,
				inputGroupParts.textarea,
			)}
		/>
	),
	/** Clicking non-interactive addon content focuses the group's control. */
	Addon: ({ className, onClick, position = "start", ...props }: InputGroupAddonProps) => (
		<span
			data-position={position}
			onClick={(event) => {
				onClick?.(event);
				if (
					event.defaultPrevented ||
					(event.target instanceof Element && event.target.closest(INTERACTIVE))
				)
					return;
				event.currentTarget.parentElement?.querySelector<HTMLElement>("input, textarea")?.focus();
			}}
			{...rootProps(
				{ ...props, className: attrJoin("xyz-input-group-addon", className) },
				inputGroupParts.addon,
				inputGroupAddonPositions[position],
			)}
		/>
	),
	Header: (props: InputGroupHeaderProps) => (
		<div data-slot="header" {...rootProps(props, inputGroupParts.header)} />
	),
	Footer: (props: InputGroupFooterProps) => (
		<div data-slot="footer" {...rootProps(props, inputGroupParts.footer)} />
	),
	Actions: ({ position = "end", ...props }: InputGroupActionsProps) => (
		<Tooltip.Group>
			<div
				{...rootProps(
					props,
					inputGroupParts.addon,
					inputGroupAddonPositions[position],
					inputGroupParts.actions,
				)}
			/>
		</Tooltip.Group>
	),
} as const;

const inputGroupParts = stylex.create({
	root: {
		borderColor: {
			[GROUP_HAS_DISABLED]: tokens["--border-disabled"],
			// eslint-disable-next-line @stylexjs/valid-styles -- the compiler supports chained pseudo-class conditions; the lint rule is stricter than the compiler.
			[GROUP_HOVER]: {
				[media.canHover]: tokens["--border-input-hover"],
			},
			[GROUP_READONLY]: tokens["--border"],
			default: tokens["--border-input"],
			':has([aria-invalid="true"])': tokens["--bg-error-primary"],
			":has([data-invalid])": tokens["--bg-error-primary"],
		},
		overflow: "hidden",
		alignItems: "center",
		backgroundColor: {
			// Match field `input` disabled: transparent surface + root opacity.
			[GROUP_HAS_DISABLED]: "transparent",
			default: tokens["--surface"],
		},
		boxShadow: {
			[GROUP_HAS_DISABLED]: "none",
			default: null,
		},
		color: {
			[GROUP_HAS_DISABLED]: tokens["--fg-subtle"],
			default: null,
		},
		cursor: {
			[GROUP_HAS_DISABLED]: "not-allowed",
			default: null,
		},
		display: "flex",
		flexWrap: "wrap",
		minWidth: 0,
	},
	input: {
		borderWidth: 0,
		outline: "0",
		// Block padding stays on Textarea / Header / Footer; Input stays flush in the row.
		paddingBlock: tokens["--space-1"],
		paddingInline: "var(--_input-padding)",
		appearance: "none",
		backgroundColor: "transparent",
		flexBasis: "8rem",
		flexGrow: "1",
		flexShrink: "1",
		fontFamily: "inherit",
		height: "auto",
		minWidth: 0,
		width: "100%",
		"::placeholder": {
			color: tokens["--fg-placeholder"],
		},
	},
	textarea: {
		paddingBlock: "var(--_input-padding)",
		// Own top/bottom inset so placeholder is not flush; matches Header / Footer outer edge.
		paddingInline: "var(--_input-padding)",
		// Own a full row inside the wrapping Root (with Header/Footer).
		flexBasis: "100%",
		resize: "none",
		// Hug `rows` / content — callers that need a taller box pass `rows` or `style`.
		height: "auto",
		width: "100%",
	},
	addon: {
		alignItems: "center",
		color: tokens["--fg-subtle"],
		cursor: "text",
		display: "inline-flex",
		flexShrink: 0,
	},
	actions: {
		gap: tokens["--space-1"],
		alignItems: "center",
		cursor: null,
		display: "flex",
		flexShrink: 0,
		minWidth: 0,
	},
	header: {
		gap: tokens["--space-2"],
		paddingInline: "var(--_input-padding)",
		alignItems: "center",
		display: "flex",
		flexBasis: "100%",
		justifyContent: "flex-start",
		paddingBlockEnd: 0,
		paddingBlockStart: "var(--_input-padding)",
		minWidth: 0,
		width: "100%",
	},
	footer: {
		gap: tokens["--space-2"],
		alignItems: "center",
		display: "flex",
		flexBasis: "100%",
		justifyContent: "space-between",
		paddingBlockEnd: "var(--_input-group-padding)",
		paddingInlineEnd: "var(--_input-padding)",
		paddingInlineStart: "var(--_input-group-padding)",
		minWidth: 0,
		width: "100%",
	},
});

const inputGroupAddonPositions = stylex.create({
	start: {
		paddingBlock: 0,
		order: -1,
		paddingInlineEnd: 0,
		paddingInlineStart: "var(--_input-group-padding)",
	},
	end: {
		paddingBlock: 0,
		order: 1,
		paddingInlineEnd: {
			default: "var(--_input-group-padding)",
			":has(button)": "calc(var(--_input-padding) / 2)",
		},
		paddingInlineStart: 0,
	},
});

const inputGroupVariants = stylex.create({
	elevated: {
		borderWidth: 0,
		backgroundColor: {
			[GROUP_HAS_DISABLED]: tokens["--panel"],
			default: tokens["--elevated"],
		},
		boxShadow: {
			[GROUP_HAS_DISABLED]: tokens["--shadow-xs"],
			default: tokens["--shadow-sm"],
		},
	},
	subtle: {
		borderWidth: 0,
		backgroundColor: {
			[GROUP_HAS_DISABLED]: "transparent",
			default: tokens["--surface-subtle"],
			":hover:not(:focus-within)": tokens["--surface-subtle-hover"],
		},
	},
});

/**
 * Size chrome: Root keeps size padding for every layout (solo, addons, Header /
 * Footer). Height stays auto with a control minHeight so Textarea rows can grow;
 * denser product shells override via `style`.
 */
const inputGroupSizes = stylex.create({
	sm: {
		"--_input-group-icon-size": "0.875rem",
		"--_input-group-padding": tokens["--space-1"],
		"--_input-padding": tokens["--space-1"],
		paddingBlock: tokens["--space-0"],
		paddingInline: tokens["--space-1"],
		height: {
			default: tokens["--size-control-sm"],
			":has(textarea)": "auto",
		},
		minHeight: tokens["--size-control-sm"],
	},
	md: {
		"--_input-group-icon-size": "1rem",
		"--_input-group-padding": tokens["--space-2"],
		"--_input-padding": tokens["--space-2"],
		height: "auto",
		minHeight: tokens["--size-control-md"],
	},
	lg: {
		"--_input-group-icon-size": "1rem",
		"--_input-group-padding": tokens["--space-3"],
		"--_input-padding": tokens["--space-3"],
		height: "auto",
		minHeight: tokens["--size-control-lg"],
	},
});
