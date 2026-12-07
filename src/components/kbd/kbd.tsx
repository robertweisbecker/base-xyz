import type { ComponentProps } from "react";
import * as stylex from "@stylexjs/stylex";
import { rootProps, type RootStyleProps } from "@/styles/props/base";
import { tokens } from "@/theme/tokens.stylex";

export type KbdProps = Omit<ComponentProps<"kbd">, keyof RootStyleProps> &
	RootStyleProps & {
		size?: "sm" | "md";
		variant?: "default" | "inverse" | "outline" | "plain";
	};

export function Kbd({ size = "md", variant = "default", ...props }: KbdProps) {
	return (
		<kbd
			data-component="kbd"
			{...rootProps(props, kbdStyles.key, kbdSizes[size], kbdVariants[variant])}
		/>
	);
}

export type KbdGroupProps = Omit<ComponentProps<"kbd">, keyof RootStyleProps> & RootStyleProps;

export function KbdGroup(props: KbdGroupProps) {
	return <kbd data-component="kbd-group" {...rootProps(props, kbdStyles.group)} />;
}

const kbdStyles = stylex.create({
	key: {
		gap: tokens["--space-1"],
		alignItems: "center",
		backgroundColor: {
			default: tokens["--surface-subtle"],
			":hover": tokens["--surface-subtle-hover"],
		},
		boxSizing: "border-box",
		color: tokens["--fg-muted"],
		display: "inline-flex",
		flexShrink: 0,
		fontFamily: tokens["--font-family-sans"],
		justifyContent: "center",
		pointerEvents: "none",
		userSelect: "none",
		verticalAlign: "text-top",
		wordSpacing: "-0.1em",
		height: "fit-content",
	},
	group: { gap: tokens["--space-1"], alignItems: "center", display: "inline-flex" },
});

const kbdSizes = stylex.create({
	sm: {
		borderRadius: tokens["--radius-xxs"],
		paddingInline: tokens["--space-1"],
		fontSize: "11px",
		fontWeight: tokens["--font-weight-semibold"],
		letterSpacing: tokens["--letter-spacing-1"],
		lineHeight: tokens["--line-height-1"],
		minHeight: tokens["--space-4"],
		minWidth: tokens["--space-4"],
	},
	md: {
		borderRadius: tokens["--radius-sm"],
		paddingInline: tokens["--space-1-5"],
		fontSize: ".75em",
		fontWeight: tokens["--font-weight-medium"],
		letterSpacing: tokens["--letter-spacing-1"],
		lineHeight: tokens["--line-height-1"],
		minHeight: tokens["--space-5"],
		minWidth: tokens["--space-5"],
	},
});

const kbdVariants = stylex.create({
	default: { backgroundColor: tokens["--surface-subtle"], color: tokens["--fg-muted"] },
	inverse: {
		backgroundColor: `color-mix(in srgb, currentColor 10%, ${tokens["--bg-inverse"]})`,
		color: tokens["--fg-inverse"],
	},
	plain: {
		paddingInline: 0,
		backgroundColor: "transparent",
		color: tokens["--fg-subtle"],
		fontWeight: tokens["--font-weight-regular"],
	},
	outline: {
		backgroundColor: tokens["--surface"],
		outlineColor: { default: tokens["--border-input"], ":hover": tokens["--border-input-hover"] },
		outlineOffset: "-1px",
		outlineStyle: "solid",
		outlineWidth: "1px",
	},
});
