import * as stylex from "@stylexjs/stylex";
import type { ComponentProps, ReactNode } from "react";
import { zIndex } from "@/styles/constants.stylex";
import { rootProps, type BaseStyleProps } from "@/styles/props/base";
import { tokens } from "@/theme/tokens.stylex";

export type NavbarPosition = "absolute" | "fixed" | "sticky";

export type NavbarProps = Omit<ComponentProps<"header">, "children" | "className" | "style"> &
	BaseStyleProps & {
		className?: string;
		end?: ReactNode;
		position?: NavbarPosition;
		start?: ReactNode;
	};

export function Navbar({ end, position = "fixed", start, ...props }: NavbarProps) {
	return (
		<header
			{...rootProps(
				props,
				styles.root,
				positionStyles.anchor,
				(position === "absolute" || position === "fixed") && positionStyles.inlineEdges,
				positionStyles[position],
			)}
		>
			{start == null ? null : <div {...stylex.props(styles.section)}>{start}</div>}
			{end == null ? null : <div {...stylex.props(styles.section, styles.end)}>{end}</div>}
		</header>
	);
}

const styles = stylex.create({
	root: {
		gap: tokens["--space-3"],
		paddingInline: tokens["--space-4"],
		alignItems: "center",
		backgroundColor: tokens["--surface"],
		boxSizing: "border-box",
		color: tokens["--fg"],
		display: "flex",
		borderBottomColor: tokens["--border"],
		borderBottomStyle: "solid",
		borderBottomWidth: tokens["--border-width"],
		minHeight: tokens["--size-navbar-height"],
	},
	section: {
		gap: tokens["--space-3"],
		alignItems: "center",
		display: "flex",
		minWidth: 0,
	},
	end: {
		marginInlineStart: "auto",
	},
});

const positionStyles = stylex.create({
	anchor: {
		zIndex: zIndex.sticky,
		top: 0,
	},
	inlineEdges: {
		insetInline: 0,
	},
	absolute: {
		position: "absolute",
	},
	fixed: {
		position: "fixed",
	},
	sticky: {
		position: "sticky",
	},
});
