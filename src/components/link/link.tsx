import * as stylex from "@stylexjs/stylex";
import { IconArrowUpRight } from "fyicons";
import type { ComponentProps } from "react";
import { rootProps, type BaseStyleProps } from "@/styles/props/base";
import type { MarginProps } from "@/styles/props/spacing.stylex";
import { tokens } from "@/theme/tokens.stylex";
import { focusRing } from "@/styles/recipes/focus";
import { attrJoin } from "@/utils/attr-join";

export type LinkColor = keyof typeof linkColors;

export type LinkProps = Omit<ComponentProps<"a">, "style" | keyof MarginProps> &
	MarginProps &
	BaseStyleProps & {
		external?: boolean;
		color?: LinkColor;
	};

export const externalLinkIndicator = <IconArrowUpRight aria-hidden size="1em" />;

/** External links open in a new tab and always carry `noopener noreferrer`. */
export function externalLinkProps(external: boolean, rel?: string, target?: string) {
	if (!external) return { rel, target };
	const tokens = new Set(`${rel ?? ""} noopener noreferrer`.trim().split(/\s+/));
	return { rel: [...tokens].join(" "), target: "_blank" };
}

export function Link({
	children,
	className,
	external = false,
	rel,
	target,
	color = "accent",
	...props
}: LinkProps) {
	return (
		<a
			{...externalLinkProps(external, rel, target)}
			{...rootProps(
				{ ...props, className: attrJoin("xyz-link", className) },
				linkStyles.root,
				linkColors[color],
				focusRing.offset,
			)}
		>
			{children}
			{external ? externalLinkIndicator : null}
		</a>
	);
}

const linkStyles = stylex.create({
	root: {
		alignItems: "center",
		columnGap: "0.25em",
		display: "inline-flex",
		textDecorationColor: {
			default: "color-mix(in srgb, currentColor 40%, transparent)",
			":hover": "currentColor",
		},
		textDecorationLine: "underline",
		// eslint-disable-next-line @stylexjs/valid-styles -- the compiler and target browsers support CSS round().
		textDecorationThickness: "round(0.075em,.5px)",
		textUnderlineOffset: "0.25em",
		transitionDuration: tokens["--motion-duration-quick"],
		transitionProperty: "color, text-decoration-color",
		transitionTimingFunction: tokens["--motion-ease-out"],
	},
});

const linkColors = stylex.create({
	accent: {
		color: {
			default: tokens["--fg-accent"],
			":hover": tokens["--fg-accent-strong"],
		},
	},
	neutral: {
		color: {
			default: tokens["--fg"],
			":hover": tokens["--fg-muted"],
		},
	},
	inherit: {
		color: {
			default: "currentColor",
			":hover": tokens["--fg"],
		},
	},
});
