import { Radio as BaseRadio } from "@base-ui/react/radio";
import { RadioGroup as BaseRadioGroup } from "@base-ui/react/radio-group";
import * as stylex from "@stylexjs/stylex";
import type { StyleXStyles } from "@stylexjs/stylex";
import { createContext, type ReactNode, useContext } from "react";
import type { ButtonSize } from "@/components/button/button";
import { typescaleStyles, fontWeightStyles } from "@/components/text/text.stylex";
import { media } from "@/styles/constants.stylex";
import { focusRing } from "@/styles/recipes/focus";
import { rootProps, type BaseStyleProps, type RootStyleProps } from "@/styles/props/base";
import { tokens } from "@/theme/tokens.stylex";

export type SegmentedControlSize = Extract<ButtonSize, "sm" | "md" | "lg">;

const ENABLED_ACTIVE = ":active:not([data-disabled],[data-readonly])";
const ENABLED_HOVER = ":hover:not([data-disabled],[data-readonly])";
const UNSELECTED_ENABLED_HOVER = ":hover:not([data-checked],[data-disabled],[data-readonly])";

const SizeContext = createContext<SegmentedControlSize>("md");

export type SegmentedControlRootProps = Omit<
	BaseRadioGroup.Props,
	"color" | "orientation" | keyof RootStyleProps
> &
	RootStyleProps & { size?: SegmentedControlSize };

function Root({ size = "md", ...props }: SegmentedControlRootProps) {
	return (
		<SizeContext value={size}>
			<BaseRadioGroup {...rootProps(props, segmentedControlParts.root, rootSizeStyles[size])} />
		</SizeContext>
	);
}

export type SegmentedControlItemProps = Omit<
	BaseRadio.Root.Props,
	"children" | "color" | keyof RootStyleProps
> &
	BaseStyleProps & {
		className?: string;
		children: ReactNode;
		/** Visual content positioned before the label. */
		startSlot?: ReactNode;
		/** Visual content positioned after the label. */
		endSlot?: ReactNode;
	};

function Item({ children, endSlot, startSlot, ...props }: SegmentedControlItemProps) {
	const size = useContext(SizeContext);
	const slot = (content: ReactNode, offset: StyleXStyles) =>
		content == null || typeof content === "boolean" ? null : (
			<span aria-hidden {...stylex.props(segmentedControlParts.slot, slotSizeStyles[size], offset)}>
				{content}
			</span>
		);

	return (
		<BaseRadio.Root
			{...rootProps(
				props,
				focusRing.offset,
				segmentedControlParts.item,
				fontWeightStyles.medium,
				itemTextSizeStyles[size],
				itemSizeStyles[size],
				itemRadiusStyles[size],
			)}
		>
			{slot(startSlot, startSlotOffsetStyles[size])}
			{children}
			{slot(endSlot, endSlotOffsetStyles[size])}
		</BaseRadio.Root>
	);
}

export const SegmentedControl = { Root, Item } as const;

const segmentedControlParts = stylex.create({
	root: {
		margin: 0,
		padding: 1,
		borderWidth: 0,
		cornerShape: "superellipse(1.3)",
		gap: tokens["--space-0-5"],
		backgroundColor: {
			"[data-disabled]": "transparent",
			default: tokens["--inset"],
		},
		boxSizing: "border-box",
		display: "inline-flex",
		isolation: "isolate",
		outlineColor: tokens["--border"],
		outlineOffset: -1,
		outlineStyle: "solid",
		outlineWidth: 1,
		maxWidth: "100%",
	},
	item: {
		margin: 0,
		borderWidth: 0,
		cornerShape: "superellipse(1.3)",
		gap: tokens["--space-1-5"],
		paddingBlock: 0,
		alignItems: "center",
		appearance: "none",
		backgroundColor: {
			[ENABLED_ACTIVE]: tokens["--surface-subtle-active"],
			// eslint-disable-next-line @stylexjs/valid-styles -- the compiler supports chained pseudo-class conditions; the lint rule is stricter than the compiler.
			[UNSELECTED_ENABLED_HOVER]: {
				[media.canHover]: tokens["--surface-subtle-hover"],
			},
			"[data-checked]": tokens["--elevated"],
			"[data-checked][data-disabled]": tokens["--bg-disabled"],
			default: "transparent",
		},
		boxShadow: {
			"[data-checked]": tokens["--shadow-sm"],
			"[data-checked][data-disabled]": "none",
			"[data-checked][data-readonly]": "none",
			"[data-disabled]": "none",
			"[data-readonly]": "none",
			default: "none",
		},
		boxSizing: "border-box",
		color: {
			[ENABLED_HOVER]: tokens["--fg"],
			"[data-checked]": tokens["--fg"],
			"[data-disabled]": tokens["--fg-subtle"],
			default: tokens["--fg-muted"],
		},
		cursor: {
			"[data-disabled]": "not-allowed",
			default: "default",
		},
		display: "inline-flex",
		flexBasis: 0,
		flexGrow: 1,
		fontFamily: "inherit",
		justifyContent: "center",
		opacity: {
			"[data-disabled]": 0.48,
			default: 1,
		},
		position: "relative",
		transitionDuration: {
			default: tokens["--motion-duration-medium"],
			[media.reducedMotion]: "0ms",
		},
		transitionProperty: "background-color, box-shadow, color, transform",
		transitionTimingFunction: tokens["--motion-ease-smooth-out"],
		userSelect: "none",
		whiteSpace: "nowrap",
	},
	slot: {
		flex: "none",
		alignItems: "center",
		color: "currentColor",
		display: "inline-flex",
		justifyContent: "center",
		lineHeight: 0,
		opacity: {
			default: 1,
			":has(svg)": 0.72,
		},
		pointerEvents: "none",
	},
});

const rootSizeStyles = stylex.create({
	sm: { borderRadius: tokens["--radius-md"], height: tokens["--size-control-sm"] },
	md: { borderRadius: tokens["--radius-md"], height: tokens["--size-control-md"] },
	lg: { borderRadius: tokens["--radius-lg"], height: tokens["--size-control-lg"] },
});

const itemRadiusStyles = stylex.create({
	sm: {
		borderRadius: `calc(${tokens["--radius-md"]} - 1px)`,
	},
	md: {
		borderRadius: `calc(${tokens["--radius-md"]} - 1px)`,
	},
	lg: {
		borderRadius: `calc(${tokens["--radius-lg"]} - 1px)`,
	},
});

const itemTextSizeStyles = {
	sm: typescaleStyles["1"],
	md: typescaleStyles["2"],
	lg: typescaleStyles["3"],
} as const;

const itemSizeStyles = stylex.create({
	sm: {
		paddingInline: tokens["--space-3"],
		minWidth: tokens["--size-control-sm"],
	},
	md: {
		paddingInline: tokens["--space-3"],
		minWidth: tokens["--size-control-md"],
	},
	lg: {
		paddingInline: tokens["--space-4"],
		minWidth: tokens["--size-control-lg"],
	},
});

const slotSizeStyles = stylex.create({
	sm: { fontSize: tokens["--font-size-2"] },
	md: { fontSize: tokens["--font-size-3"] },
	lg: { fontSize: tokens["--font-size-4"] },
});

const startSlotOffsetStyles = stylex.create({
	sm: { marginInlineStart: "-0.25rem" },
	md: { marginInlineStart: "-0.25rem" },
	lg: { marginInlineStart: "-0.1875rem" },
});

const endSlotOffsetStyles = stylex.create({
	sm: { marginInlineEnd: "-0.25rem" },
	md: { marginInlineEnd: "-0.25rem" },
	lg: { marginInlineEnd: "-0.1875rem" },
});
