import * as stylex from "@stylexjs/stylex";
import type { ComponentProps } from "react";
import { rootProps, type RootStyleProps } from "@/styles/props/base";
import { tokens } from "@/theme/tokens.stylex";

export type CodeProps = Omit<ComponentProps<"code">, keyof RootStyleProps> & RootStyleProps;

export function Code(props: CodeProps) {
	return <code {...rootProps(props, styles.root)} />;
}

const styles = stylex.create({
	root: {
		borderRadius: "0.45em",
		marginBlock: "-0.25em",
		paddingBlock: "0.125lh",
		paddingInline: "0.45em",
		backgroundColor: tokens["--bg-inset"],
		color: tokens["--fg"],
		display: "inline",
		fontFamily: tokens["--font-family-mono"],
		fontSize: "0.875em",
		fontWeight: tokens["--font-weight-regular"],
		lineHeight: "1em",
		outlineColor: "color-mix(in srgb, currentColor 10%, transparent)",
		outlineStyle: "solid",
		outlineWidth: "0.0625rem",
		verticalAlign: "baseline",
		whiteSpace: "nowrap",
	},
});
