import * as stylex from "@stylexjs/stylex";
import type { StyleArg } from "./base";
import type { AlignValue } from "./flex.stylex";
import { gridColumnSpanStyles, gridRowSpanStyles, type GridSpan } from "./grid.stylex";
import { resolveSize } from "./sizing.stylex";
import type { SpaceStep } from "./spacing.stylex";

const alignSelfStyles = stylex.create({
	start: { alignSelf: "start" },
	center: { alignSelf: "center" },
	end: { alignSelf: "end" },
	stretch: { alignSelf: "stretch" },
	baseline: { alignSelf: "baseline" },
	auto: { alignSelf: "auto" },
});

const justifySelfStyles = stylex.create({
	start: { justifySelf: "start" },
	center: { justifySelf: "center" },
	end: { justifySelf: "end" },
	stretch: { justifySelf: "stretch" },
	baseline: { justifySelf: "baseline" },
	auto: { justifySelf: "auto" },
});

/** CSS-var indirection keeps xstyle and media-query overrides winning over inline style. */
const dynamicStyles = stylex.create({
	flexGrow: (value: number) => ({ flexGrow: value }),
	flexShrink: (value: number) => ({ flexShrink: value }),
	order: (value: number) => ({ order: value }),
	flexBasis: (value: string) => ({ flexBasis: value }),
});

export type ChildLayoutProps = {
	alignSelf?: AlignValue | "auto";
	justifySelf?: AlignValue | "auto";
	flexBasis?: SpaceStep | string;
	flexGrow?: number;
	flexShrink?: number;
	order?: number;
	columnSpan?: GridSpan;
	rowSpan?: GridSpan;
};

export function extractChildLayout<P extends ChildLayoutProps>({
	alignSelf,
	justifySelf,
	flexBasis,
	flexGrow,
	flexShrink,
	order,
	columnSpan,
	rowSpan,
	...rest
}: P): [StyleArg[], Omit<P, keyof ChildLayoutProps>] {
	const basis = resolveSize(flexBasis);
	const styles = [
		alignSelf && alignSelfStyles[alignSelf],
		justifySelf && justifySelfStyles[justifySelf],
		basis !== undefined && dynamicStyles.flexBasis(basis),
		flexGrow !== undefined && dynamicStyles.flexGrow(flexGrow),
		flexShrink !== undefined && dynamicStyles.flexShrink(flexShrink),
		order !== undefined && dynamicStyles.order(order),
		columnSpan && gridColumnSpanStyles[columnSpan],
		rowSpan && gridRowSpanStyles[rowSpan],
	];
	return [styles, rest];
}
