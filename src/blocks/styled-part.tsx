import type { StyleXStyles } from "@stylexjs/stylex";
import { createElement, type ComponentProps } from "react";
import { rootProps, type BaseStyleProps } from "@/styles/props/base";

export type PartProps<Tag extends "div" | "span" | "p"> = ComponentProps<Tag> & BaseStyleProps;

/** A native compound part with fixed StyleX styles; consumer `xstyle`, `className`, and `style` merge last. */
export function styledPart<Tag extends "div" | "span" | "p">(tag: Tag, ...styles: StyleXStyles[]) {
	return (props: PartProps<Tag>) => createElement(tag, rootProps(props, ...styles));
}
