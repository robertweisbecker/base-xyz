import * as stylex from "@stylexjs/stylex";
import type { StyleArg } from "./base";
import type { GapProps } from "./spacing.stylex";

const flexDirectionStyles = stylex.create({
	row: { flexDirection: "row" },
	"row-reverse": { flexDirection: "row-reverse" },
	column: { flexDirection: "column" },
	"column-reverse": { flexDirection: "column-reverse" },
});

export type FlexDirection = keyof typeof flexDirectionStyles;

export const alignItemsStyles = stylex.create({
	start: { alignItems: "start" },
	center: { alignItems: "center" },
	end: { alignItems: "end" },
	stretch: { alignItems: "stretch" },
	baseline: { alignItems: "baseline" },
});

export type AlignValue = keyof typeof alignItemsStyles;

const justifyContentStyles = stylex.create({
	start: { justifyContent: "start" },
	center: { justifyContent: "center" },
	end: { justifyContent: "end" },
	stretch: { justifyContent: "stretch" },
	"space-between": { justifyContent: "space-between" },
	"space-around": { justifyContent: "space-around" },
	"space-evenly": { justifyContent: "space-evenly" },
});

export type JustifyValue = keyof typeof justifyContentStyles;

const flexWrapStyles = stylex.create({
	nowrap: { flexWrap: "nowrap" },
	wrap: { flexWrap: "wrap" },
	"wrap-reverse": { flexWrap: "wrap-reverse" },
});

export type WrapValue = keyof typeof flexWrapStyles;

export const displayStyles = stylex.create({
	none: { display: "none" },
	block: { display: "block" },
	inline: { display: "inline" },
	"inline-block": { display: "inline-block" },
	contents: { display: "contents" },
	flex: { display: "flex" },
	"inline-flex": { display: "inline-flex" },
	grid: { display: "grid" },
	"inline-grid": { display: "inline-grid" },
});

export type DisplayValue = keyof typeof displayStyles;

export type DisplayProps = {
	display?: DisplayValue;
};

export type Orientation = "horizontal" | "vertical";

type FlexFlowProps = {
	orientation?: Orientation;
	reverse?: boolean;
	align?: AlignValue;
	justify?: JustifyValue;
	wrap?: WrapValue;
};

export type FlexLayoutProps = GapProps & FlexFlowProps;

const axisByOrientation = { horizontal: "row", vertical: "column" } as const;

/** Strip flex flow props; direction is emitted only when `orientation` or `reverse` is set. */
export function extractFlex<P extends FlexFlowProps>({
	orientation,
	reverse,
	align,
	justify,
	wrap,
	...rest
}: P): [StyleArg[], Omit<P, keyof FlexFlowProps>] {
	const styles = [
		(orientation !== undefined || reverse !== undefined) &&
			flexDirectionStyles[
				`${axisByOrientation[orientation ?? "vertical"]}${reverse ? "-reverse" : ""}` as const
			],
		align && alignItemsStyles[align],
		justify && justifyContentStyles[justify],
		wrap && flexWrapStyles[wrap],
	];
	return [styles, rest];
}
