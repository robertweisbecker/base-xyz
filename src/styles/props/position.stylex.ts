import * as stylex from "@stylexjs/stylex";
import type { StyleArg } from "./base";
import { spacingStyles, type SpaceValue } from "./spacing.stylex";

const positionStyles = stylex.create({
	static: { position: "static" },
	relative: { position: "relative" },
	absolute: { position: "absolute" },
	fixed: { position: "fixed" },
	sticky: { position: "sticky" },
});

export type PositionValue = keyof typeof positionStyles;

/** CSS-var indirection keeps xstyle and media-query overrides winning over inline style. */
const dynamicStyles = stylex.create({
	blockStart: (value: string) => ({ top: value }),
	blockEnd: (value: string) => ({ bottom: value }),
	inlineStart: (value: string) => ({ insetInlineStart: value }),
	inlineEnd: (value: string) => ({ insetInlineEnd: value }),
	zIndex: (value: number | string) => ({ zIndex: value }),
});

export type PositionProps = {
	position?: PositionValue;
	inset?: SpaceValue;
	insetX?: SpaceValue;
	insetY?: SpaceValue;
	insetTop?: SpaceValue;
	insetBottom?: SpaceValue;
	insetStart?: SpaceValue;
	insetEnd?: SpaceValue;
	zIndex?: number | string;
};

export function extractPosition<P extends PositionProps>({
	position,
	inset,
	insetX,
	insetY,
	insetTop,
	insetBottom,
	insetStart,
	insetEnd,
	zIndex,
	...rest
}: P): [StyleArg[], Omit<P, keyof PositionProps>] {
	const styles = [
		position && positionStyles[position],
		...spacingStyles([
			[dynamicStyles.blockStart, insetTop ?? insetY ?? inset],
			[dynamicStyles.blockEnd, insetBottom ?? insetY ?? inset],
			[dynamicStyles.inlineStart, insetStart ?? insetX ?? inset],
			[dynamicStyles.inlineEnd, insetEnd ?? insetX ?? inset],
		]),
		zIndex !== undefined && dynamicStyles.zIndex(zIndex),
	];
	return [styles, rest];
}
