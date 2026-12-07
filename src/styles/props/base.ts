import * as stylex from "@stylexjs/stylex";
import type { CompiledStyles, InlineStyles, StyleXArray, StyleXStyles } from "@stylexjs/stylex";
import type { CSSProperties } from "react";
import { attrJoin } from "@/utils/attr-join";
import { marginStyles, type MarginProps } from "./spacing.stylex";

/** Shared override contract from ADR 0011: native inline style plus StyleX overrides merged last. */
export type BaseStyleProps = {
	style?: CSSProperties;
	xstyle?: StyleXStyles;
};

/** Styling props every normal-flow component root accepts. */
export type RootStyleProps = BaseStyleProps & MarginProps & { className?: string };

/** Exactly what `stylex.props` accepts per argument. */
export type StyleArg = StyleXArray<
	CompiledStyles | boolean | null | undefined | Readonly<[CompiledStyles, InlineStyles]>
>;

/** Merge StyleX-produced inline style with the consumer's native style; consumer values win. */
export function mergeStyle(
	stylexStyle: CSSProperties | undefined,
	style: CSSProperties | undefined,
): CSSProperties | undefined {
	return stylexStyle && style ? { ...stylexStyle, ...style } : (style ?? stylexStyle);
}

/**
 * Resolve root styling in ADR 0011 order — component styles, margins, `xstyle`, then the consumer's
 * `className` and `style` — and return the remaining props with the merged `className`/`style`.
 */
export function rootProps<P extends RootStyleProps>(props: P, ...styles: StyleArg[]) {
	const { className, style, xstyle, m, mx, my, mt, mb, ms, me, ...rest } = props;
	const sx = stylex.props(...styles, ...marginStyles({ m, mx, my, mt, mb, ms, me }), xstyle);
	return {
		...rest,
		className: attrJoin(sx.className, className),
		style: mergeStyle(sx.style, style),
	};
}
