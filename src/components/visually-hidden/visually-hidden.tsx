import { useRender } from "@base-ui/react/use-render";
import * as stylex from "@stylexjs/stylex";
import type { PartProps } from "@/components/field/field";
import { rootProps } from "@/styles/props/base";

export type VisuallyHiddenProps = PartProps<Omit<useRender.ComponentProps<"span">, "render">> & {
	render?: useRender.RenderProp;
};

export function VisuallyHidden({ ref, render, ...props }: VisuallyHiddenProps) {
	return useRender<{}, HTMLElement>({
		defaultTagName: "span",
		ref,
		render,
		props: rootProps(props, styles.root),
	});
}

const styles = stylex.create({
	root: {
		margin: "-1px",
		padding: 0,
		borderWidth: 0,
		overflow: "hidden",
		clip: "rect(0 0 0 0)",
		clipPath: "inset(50%)",
		color: "transparent",
		opacity: 0,
		position: "absolute",
		whiteSpace: "nowrap",
		zIndex: -1,
		height: "1px",
		left: 0,
		top: 0,
		width: "1px",
	},
});
