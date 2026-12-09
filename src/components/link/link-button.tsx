import { useRender } from "@base-ui/react/use-render";
import type { ReactNode } from "react";
import { renderButtonSlot } from "@/components/button/button-slot";
import {
	buttonRootStyles,
	type ButtonShape,
	type ButtonSize,
	type ButtonVariant,
} from "@/components/button/button.stylex";
import { rootProps } from "@/styles/props/base";
import { externalLinkIndicator, externalLinkProps, type LinkProps } from "./link";

export type LinkButtonProps = Omit<LinkProps, "color"> & {
	render?: useRender.RenderProp;
	variant?: ButtonVariant;
	size?: ButtonSize;
	shape?: ButtonShape;
	startSlot?: ReactNode;
	endSlot?: ReactNode;
};

/** A semantic link with the Button family's presentation. Renders an anchor by default. */
export function LinkButton({
	ref,
	children,
	external = false,
	rel,
	render,
	target,
	variant = "primary",
	size = "md",
	shape = "default",
	startSlot,
	endSlot = external ? externalLinkIndicator : undefined,
	...props
}: LinkButtonProps) {
	return useRender({
		defaultTagName: "a",
		ref,
		render,
		props: {
			...rootProps(props, ...buttonRootStyles({ variant, size, shape })),
			...externalLinkProps(external, rel, target),
			"data-shape": shape,
			"data-size": size,
			"data-variant": variant,
			children: (
				<>
					{renderButtonSlot(startSlot, "start", size, variant, false)}
					{children}
					{renderButtonSlot(endSlot, "end", size, variant, false)}
				</>
			),
		},
	});
}
