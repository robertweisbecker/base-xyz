import * as stylex from "@stylexjs/stylex";
import type { StyleXStyles } from "@stylexjs/stylex";
import { tokens } from "@/theme/tokens.stylex";

export type SpaceStep =
	0 | 0.5 | 1 | 1.5 | 2 | 2.5 | 3 | 3.5 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 12 | 16;
export type SpaceValue =
	| SpaceStep
	| -0.5
	| -1
	| -1.5
	| -2
	| -2.5
	| -3
	| -3.5
	| -4
	| -5
	| -6
	| -7
	| -8
	| -9
	| -10
	| -12
	| -16
	| string;

const spaceValues = {
	0: tokens["--space-0"],
	0.5: tokens["--space-0-5"],
	1: tokens["--space-1"],
	1.5: tokens["--space-1-5"],
	2: tokens["--space-2"],
	2.5: tokens["--space-2-5"],
	3: tokens["--space-3"],
	3.5: tokens["--space-3-5"],
	4: tokens["--space-4"],
	5: tokens["--space-5"],
	6: tokens["--space-6"],
	7: tokens["--space-7"],
	8: tokens["--space-8"],
	9: tokens["--space-9"],
	10: tokens["--space-10"],
	12: tokens["--space-12"],
	16: tokens["--space-16"],
} satisfies Record<SpaceStep, string>;

/** Numeric steps resolve to themeable tokens, negatives subtract them, and CSS strings pass through. */
export function resolveSpacingValue(value: SpaceValue): string {
	if (typeof value === "string") return value;
	// SAFETY: every negative SpaceValue mirrors a SpaceStep, so the absolute value is a SpaceStep.
	const token = spaceValues[Math.abs(value) as SpaceStep];
	return value < 0 ? `calc(0rem - ${token})` : token;
}

const edgeStyles = stylex.create({
	marginBlockStart: (value: string) => ({ marginBlockStart: value }),
	marginBlockEnd: (value: string) => ({ marginBlockEnd: value }),
	marginInlineStart: (value: string) => ({ marginInlineStart: value }),
	marginInlineEnd: (value: string) => ({ marginInlineEnd: value }),
	paddingTop: (value: string) => ({ paddingTop: value }),
	paddingBottom: (value: string) => ({ paddingBottom: value }),
	paddingInlineStart: (value: string) => ({ paddingInlineStart: value }),
	paddingInlineEnd: (value: string) => ({ paddingInlineEnd: value }),
	rowGap: (value: string) => ({ rowGap: value }),
	columnGap: (value: string) => ({ columnGap: value }),
});

/** One dynamic style per defined spacing value, in the given order. */
export function spacingStyles(
	entries: ReadonlyArray<readonly [(value: string) => StyleXStyles, SpaceValue | undefined]>,
): StyleXStyles[] {
	return entries.flatMap(([style, value]) =>
		value === undefined ? [] : [style(resolveSpacingValue(value))],
	);
}

export type GapProps = {
	gap?: SpaceValue;
	gapX?: SpaceValue;
	gapY?: SpaceValue;
};

export type PaddingProps = {
	p?: SpaceValue;
	px?: SpaceValue;
	py?: SpaceValue;
	pt?: SpaceValue;
	pb?: SpaceValue;
	ps?: SpaceValue;
	pe?: SpaceValue;
};

export type MarginProps = {
	m?: SpaceValue;
	mx?: SpaceValue;
	my?: SpaceValue;
	mt?: SpaceValue;
	mb?: SpaceValue;
	ms?: SpaceValue;
	me?: SpaceValue;
};

/** Margin styles resolved per edge: side ?? axis ?? all. */
export function marginStyles({ m, mx, my, mt, mb, ms, me }: MarginProps): StyleXStyles[] {
	return spacingStyles([
		[edgeStyles.marginBlockStart, mt ?? my ?? m],
		[edgeStyles.marginBlockEnd, mb ?? my ?? m],
		[edgeStyles.marginInlineStart, ms ?? mx ?? m],
		[edgeStyles.marginInlineEnd, me ?? mx ?? m],
	]);
}

export function extractMarginProps<T extends MarginProps>(props: T) {
	const { m, mx, my, mt, mb, ms, me, ...rest } = props;
	return { marginStyles: marginStyles({ m, mx, my, mt, mb, ms, me }), rest };
}

/** Strip padding and gap props, resolving padding per edge (side ?? axis ?? all) and gaps per axis. */
export function extractSpacing<P extends PaddingProps & GapProps>({
	p,
	px,
	py,
	pt,
	pb,
	ps,
	pe,
	gap,
	gapX,
	gapY,
	...rest
}: P): [StyleXStyles[], Omit<P, keyof (PaddingProps & GapProps)>] {
	const styles = spacingStyles([
		[edgeStyles.rowGap, gapY ?? gap],
		[edgeStyles.columnGap, gapX ?? gap],
		[edgeStyles.paddingTop, pt ?? py ?? p],
		[edgeStyles.paddingBottom, pb ?? py ?? p],
		[edgeStyles.paddingInlineStart, ps ?? px ?? p],
		[edgeStyles.paddingInlineEnd, pe ?? px ?? p],
	]);
	return [styles, rest];
}
