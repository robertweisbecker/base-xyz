import { useRender } from "@base-ui/react/use-render";
import * as stylex from "@stylexjs/stylex";
import type { StyleXStyles } from "@stylexjs/stylex";
import type { Ref } from "react";
import { rootProps, type BaseStyleProps, type StyleArg } from "@/styles/props/base";
import { extractChildLayout, type ChildLayoutProps } from "@/styles/props/child-layout.stylex";
import {
	displayStyles,
	extractFlex,
	type DisplayProps,
	type FlexLayoutProps,
} from "@/styles/props/flex.stylex";
import { extractGrid, type GridLayoutProps } from "@/styles/props/grid.stylex";
import { extractPosition, type PositionProps } from "@/styles/props/position.stylex";
import { extractSizing, type SizingProps } from "@/styles/props/sizing.stylex";
import {
	extractSpacing,
	type GapProps,
	type MarginProps,
	type PaddingProps,
} from "@/styles/props/spacing.stylex";
import { extractSurface, type SurfaceProps } from "@/styles/props/surface.stylex";
import { extractTypography, type TypographyProps } from "@/styles/props/typography.stylex";

export type BoxStyleProps = DisplayProps &
	MarginProps &
	PaddingProps &
	SizingProps &
	PositionProps &
	ChildLayoutProps &
	SurfaceProps &
	TypographyProps;

export type StackStyleProps = BoxStyleProps & FlexLayoutProps;
export type GridStyleProps = BoxStyleProps & GridLayoutProps;

type LayoutElementProps = Omit<
	useRender.ComponentProps<"div">,
	"className" | "color" | "height" | "render" | "style" | "width" | keyof BoxStyleProps
> & {
	className?: string;
	ref?: Ref<HTMLElement>;
	render?: useRender.RenderProp;
} & BaseStyleProps;

export type BoxProps = LayoutElementProps & BoxStyleProps & FlexLayoutProps & GridLayoutProps;
export type StackProps = LayoutElementProps & StackStyleProps;
export type GridProps = LayoutElementProps & GridStyleProps;

/** Private broad-layout resolver: strips every style prop and resolves it after the flow styles. */
function useLayout(
	base: StyleXStyles,
	flow: StyleArg[],
	{ display, render, ...props }: LayoutElementProps & BoxStyleProps & GapProps,
) {
	const [spacing, a] = extractSpacing(props);
	const [sizing, b] = extractSizing(a);
	const [position, c] = extractPosition(b);
	const [child, d] = extractChildLayout(c);
	const [surface, e] = extractSurface(d);
	const [typography, rest] = extractTypography(e);
	return useRender({
		defaultTagName: "div",
		render,
		props: rootProps(
			rest,
			base,
			display && displayStyles[display],
			...flow,
			...spacing,
			...sizing,
			...position,
			...child,
			...surface,
			...typography,
		),
	});
}

/** Box resolves `align`/`justify` with the grid vocabulary when its display is a grid. */
export function Box(props: BoxProps) {
	const [flex, flexRest] = extractFlex(props);
	const [grid, rest] = extractGrid({ ...flexRest, align: props.align, justify: props.justify });
	const isGrid = props.display === "grid" || props.display === "inline-grid";
	return useLayout(layoutStyles.box, isGrid ? grid : flex, rest);
}

/** `reverse` only changes visual order. Semantic and keyboard order remain in DOM order. */
export function Stack(props: StackProps) {
	const [flex, rest] = extractFlex(props);
	return useLayout(layoutStyles.stack, flex, rest);
}

export function Grid(props: GridProps) {
	const [grid, rest] = extractGrid(props);
	return useLayout(layoutStyles.grid, grid, rest);
}

const layoutStyles = stylex.create({
	box: { boxSizing: "border-box" },
	stack: {
		boxSizing: "border-box",
		display: "flex",
		flexDirection: "column",
		minWidth: 0,
	},
	grid: { boxSizing: "border-box", display: "grid" },
});
