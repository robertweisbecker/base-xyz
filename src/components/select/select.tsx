import { Select as BaseSelect } from "@base-ui/react/select";
import { IconCheck, IconChevronDown, IconChevronUp, IconChevronsUpDown } from "fyicons";
import * as stylex from "@stylexjs/stylex";
import { createContext, useContext, type ReactNode } from "react";
import { modalMotionStyles } from "@/components/dialog/dialog.stylex";
import { fieldControlStyles, fieldStyles } from "@/components/field/field.stylex";
import type { FieldSize } from "@/components/field/field.types";
import {
	menuItemSizeStyles,
	menuItemStyles,
	menuItemVariantStyles,
	type MenuItemVariant,
} from "@/components/menu/menu-item.stylex";
import { popupMotionStyles, popupPositionerStyles } from "@/components/popover/popover.stylex";
import { popupVars } from "@/components/popover/popover-vars.stylex";
import { media } from "@/styles/constants.stylex";
import { rootProps, type BaseStyleProps } from "@/styles/props/base";
import { focusRing } from "@/styles/recipes/focus";
import { tokens } from "@/theme/tokens.stylex";

const HOVER_WHEN_INACTIVE =
	":hover:not([data-disabled]):not([data-popup-open]):not([data-pressed])";
const SizeContext = createContext<FieldSize>("md");

type Styled<T> = Omit<T, "className" | "style"> & BaseStyleProps & { className?: string };

export type SelectTriggerVariant = "default" | "inline";
export type SelectItemVariant = MenuItemVariant;
export type SelectRootProps<
	Value,
	Multiple extends boolean | undefined = false,
> = BaseSelect.Root.Props<Value, Multiple> & { size?: FieldSize };
export type SelectLabelProps = Styled<BaseSelect.Label.Props>;
export type SelectTriggerProps = Omit<Styled<BaseSelect.Trigger.Props>, "children"> & {
	children?: BaseSelect.Value.Props["children"];
	placeholder?: ReactNode;
	variant?: SelectTriggerVariant;
};
export type SelectBackdropProps = Styled<BaseSelect.Backdrop.Props>;
export type SelectPositionerProps = Styled<BaseSelect.Positioner.Props>;
export type SelectPopupProps = Styled<BaseSelect.Popup.Props> & {
	backdrop?: boolean;
	backdropProps?: SelectBackdropProps;
	portalProps?: Omit<BaseSelect.Portal.Props, "children">;
	positionerProps?: SelectPositionerProps;
};
export type SelectListProps = Styled<BaseSelect.List.Props>;
export type SelectItemProps = Omit<Styled<BaseSelect.Item.Props>, "children"> & {
	children?: ReactNode;
	variant?: SelectItemVariant;
};
export type SelectGroupProps = Styled<BaseSelect.Group.Props> & { label?: ReactNode };
export type SelectSeparatorProps = Styled<BaseSelect.Separator.Props>;

export function Root<Value, Multiple extends boolean | undefined = false>({
	size = "md",
	...props
}: SelectRootProps<Value, Multiple>) {
	return (
		<SizeContext value={size}>
			<BaseSelect.Root {...props} />
		</SizeContext>
	);
}

export function Label(props: SelectLabelProps) {
	return <BaseSelect.Label {...rootProps(props, fieldStyles.label)} />;
}

export function Trigger({
	children,
	placeholder = "Select an option",
	variant = "default",
	...props
}: SelectTriggerProps) {
	const size = useContext(SizeContext);
	const inline = variant === "inline";
	return (
		<BaseSelect.Trigger
			{...rootProps(
				props,
				fieldControlStyles[size],
				sizeStyles[size],
				parts.trigger,
				inline && parts.inlineTrigger,
				focusRing.inset,
			)}
		>
			<BaseSelect.Value placeholder={placeholder} {...stylex.props(parts.value)}>
				{children}
			</BaseSelect.Value>
			<BaseSelect.Icon {...stylex.props(parts.triggerIcon)}>
				{inline ? (
					<IconChevronDown aria-hidden size=".875em" />
				) : (
					<IconChevronsUpDown aria-hidden size="1em" />
				)}
			</BaseSelect.Icon>
		</BaseSelect.Trigger>
	);
}

export function Popup({
	backdrop = false,
	backdropProps = {},
	portalProps,
	positionerProps: {
		align = "start",
		alignItemWithTrigger = true,
		side = "bottom",
		sideOffset = 6,
		...positioner
	} = {},
	...props
}: SelectPopupProps) {
	return (
		<BaseSelect.Portal {...portalProps}>
			{backdrop ? (
				<BaseSelect.Backdrop
					{...rootProps(backdropProps, parts.backdrop, modalMotionStyles.backdrop)}
				/>
			) : null}
			<BaseSelect.Positioner
				align={align}
				alignItemWithTrigger={alignItemWithTrigger}
				side={side}
				sideOffset={sideOffset}
				{...rootProps(positioner, popupPositionerStyles, parts.positioner)}
			>
				<BaseSelect.Popup
					{...rootProps(props, parts.panelSurface, parts.popup, popupMotionStyles.anchoredPopup)}
				/>
			</BaseSelect.Positioner>
		</BaseSelect.Portal>
	);
}

export function List(props: SelectListProps) {
	return (
		<>
			<BaseSelect.ScrollUpArrow {...stylex.props(parts.scrollArrow, parts.scrollUp)}>
				<IconChevronUp aria-hidden size={14} {...stylex.props(parts.scrollArrowIcon)} />
			</BaseSelect.ScrollUpArrow>
			<BaseSelect.List {...rootProps(props, parts.list)} />
			<BaseSelect.ScrollDownArrow {...stylex.props(parts.scrollArrow, parts.scrollDown)}>
				<IconChevronDown aria-hidden size={14} {...stylex.props(parts.scrollArrowIcon)} />
			</BaseSelect.ScrollDownArrow>
		</>
	);
}

export function Item({ children, variant = "primary", ...props }: SelectItemProps) {
	const size = useContext(SizeContext);
	return (
		<BaseSelect.Item
			{...rootProps(
				props,
				menuItemStyles.item,
				menuItemSizeStyles[size],
				menuItemVariantStyles[variant],
				focusRing.inset,
			)}
		>
			<BaseSelect.ItemIndicator keepMounted {...stylex.props(menuItemStyles.indicator)}>
				<IconCheck width="1em" height="1em" />
			</BaseSelect.ItemIndicator>
			<BaseSelect.ItemText {...stylex.props(menuItemStyles.label, parts.itemText)}>
				{children}
			</BaseSelect.ItemText>
		</BaseSelect.Item>
	);
}

export function Group({ children, label, ...props }: SelectGroupProps) {
	return (
		<BaseSelect.Group {...rootProps(props, parts.group)}>
			{label ? (
				<BaseSelect.GroupLabel {...stylex.props(parts.groupLabel)}>{label}</BaseSelect.GroupLabel>
			) : null}
			{children}
		</BaseSelect.Group>
	);
}

export function Separator(props: SelectSeparatorProps) {
	return <BaseSelect.Separator {...rootProps(props, parts.separator)} />;
}

const parts = stylex.create({
	panelSurface: {
		borderRadius: tokens["--radius-lg"],
		cornerShape: "superellipse(1.3)",
		overscrollBehavior: "contain",
		backgroundColor: popupVars.background,
		boxShadow: tokens["--shadow-md"],
		color: popupVars.foreground,
		minWidth: "calc(var(--anchor-width) + 1.75rem)",
	},
	trigger: {
		alignItems: "center",
		color: { "[data-placeholder]": tokens["--fg-muted"], default: tokens["--fg"] },
		columnGap: tokens["--space-3"],
		cursor: { "[data-disabled]": "not-allowed", default: "default" },
		display: "inline-flex",
		justifyContent: "space-between",
		opacity: { "[data-disabled]": 0.48, default: 1 },
		textAlign: "start",
		maxWidth: "min(24rem, calc(100vw - 2rem))",
		minWidth: "12rem",
		width: "auto",
	},
	inlineTrigger: {
		borderColor: {
			"[data-invalid]": tokens["--bg-error-primary"],
			default: "transparent",
			// eslint-disable-next-line @stylexjs/valid-styles -- the compiler supports chained pseudo-class conditions; the lint rule is stricter than the compiler.
			":hover:not([data-invalid])": { [media.canHover]: "transparent" },
		},
		borderRadius: tokens["--radius-xs"],
		paddingBlock: 0,
		textDecoration: "underline",
		backgroundColor: {
			// eslint-disable-next-line @stylexjs/valid-styles -- the compiler supports chained pseudo-class conditions; the lint rule is stricter than the compiler.
			[HOVER_WHEN_INACTIVE]: { [media.canHover]: tokens["--surface-accent-hover"] },
			"[data-popup-open]": tokens["--surface-accent"],
			default: "transparent",
			":active": tokens["--bg-accent"],
		},
		color: {
			"[data-placeholder]": tokens["--fg-subtle"],
			"[data-placeholder]:hover": tokens["--fg-accent"],
			default: tokens["--fg-accent"],
		},
		columnGap: "2px",
		marginBlockEnd: "-1px",
		marginBlockStart: "-1px",
		paddingInlineEnd: "2px",
		paddingInlineStart: "2px",
		height: "auto",
		minHeight: 0,
		minWidth: 0,
	},
	value: {
		overflow: "hidden",
		opacity: { "[data-placeholder]": 0.72, default: 1 },
		textOverflow: "ellipsis",
		whiteSpace: "nowrap",
		minWidth: 0,
	},
	triggerIcon: {
		alignItems: "center",
		display: "inline-flex",
		flexShrink: 0,
		justifyContent: "center",
		marginInlineEnd: "-2px",
	},
	positioner: { minHeight: tokens["--size-control-md"] },
	popup: {
		outline: "0",
		opacity: { "[data-side='none']": 1, default: 1 },
		transitionDuration: { "[data-side='none']": 0, default: tokens["--motion-duration-content"] },
		maxWidth: "min(24rem, var(--available-width))",
		minWidth: {
			"[data-side='none']": "calc(var(--anchor-width) + var(--size-control-md))",
			default: "var(--anchor-width)",
		},
	},
	list: {
		padding: tokens["--space-1"],
		overscrollBehavior: "contain",
		scrollPaddingBlock: tokens["--space-6"],
		maxHeight: "var(--available-height)",
		overflowY: "auto",
	},
	scrollArrow: {
		insetInline: "1px",
		alignItems: "center",
		color: tokens["--fg-muted"],
		display: "flex",
		justifyContent: "center",
		zIndex: 2,
		height: tokens["--size-control-xs"],
		width: "auto",
	},
	scrollUp: {
		borderStartEndRadius: `calc(${tokens["--radius-lg"]} - 1px)`,
		borderStartStartRadius: `calc(${tokens["--radius-lg"]} - 1px)`,
		top: "1px",
		"::before": {
			insetInline: 0,
			backgroundImage: `linear-gradient(
				to bottom,
				${tokens["--elevated"]} 10%,
				transparent 100%
			)`,
			borderStartEndRadius: `calc(${tokens["--radius-lg"]} - 1px)`,
			borderStartStartRadius: `calc(${tokens["--radius-lg"]} - 1px)`,
			content: '""',
			pointerEvents: "none",
			position: "absolute",
			height: tokens["--space-10"],
			top: 0,
		},
	},
	scrollDown: {
		borderEndEndRadius: `calc(${tokens["--radius-lg"]} - 1px)`,
		borderEndStartRadius: `calc(${tokens["--radius-lg"]} - 1px)`,
		bottom: "1px",
		"::before": {
			insetInline: 0,
			backgroundImage: `linear-gradient(
				to top,
				${tokens["--elevated"]} 10%,
				transparent 100%
			)`,
			borderEndEndRadius: `calc(${tokens["--radius-lg"]} - 1px)`,
			borderEndStartRadius: `calc(${tokens["--radius-lg"]} - 1px)`,
			content: '""',
			pointerEvents: "none",
			position: "absolute",
			bottom: 0,
			height: tokens["--space-10"],
		},
	},
	scrollArrowIcon: { position: "relative", zIndex: 1 },
	itemText: { overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" },
	group: { display: "flex", flexDirection: "column" },
	groupLabel: {
		paddingBlock: tokens["--space-2"],
		paddingInline: tokens["--space-3"],
		color: tokens["--fg-muted"],
		fontSize: tokens["--font-size-1"],
		fontWeight: tokens["--font-weight-semibold"],
		letterSpacing: tokens["--letter-spacing-1"],
		lineHeight: tokens["--line-height-1"],
	},
	separator: {
		marginBlock: tokens["--space-1"],
		marginInline: tokens["--space-3"],
		backgroundColor: tokens["--border"],
		height: "1px",
	},
	backdrop: {
		inset: 0,
		backdropFilter: "blur(8px)",
		backgroundColor: "rgb(0 0 0 / 16%)",
		position: "fixed",
	},
});

const sizeStyles = stylex.create({
	sm: { fontSize: tokens["--font-size-1"], lineHeight: tokens["--line-height-1"] },
	md: { fontSize: tokens["--font-size-2"], lineHeight: tokens["--line-height-2"] },
	lg: { fontSize: tokens["--font-size-3"], lineHeight: tokens["--line-height-3"] },
});

export const Select = { Root, Label, Trigger, Popup, List, Item, Group, Separator } as const;
