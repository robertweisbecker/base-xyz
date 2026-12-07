import * as stylex from "@stylexjs/stylex";
import type { ComponentProps } from "react";
import { media } from "@/styles/constants.stylex";
import { rootProps, type RootStyleProps } from "@/styles/props/base";
import { tokens } from "@/theme/tokens.stylex";

export type LoaderProps = Omit<
	ComponentProps<"svg">,
	"children" | "height" | "size" | "width" | keyof RootStyleProps
> &
	RootStyleProps & { size?: number | string };

export function Loader({ size, ...props }: LoaderProps) {
	const hidden = props["aria-hidden"];
	const decorative =
		hidden === true || hidden === "true" || (hidden == null && props["aria-label"] == null);

	return (
		<svg
			focusable="false"
			role={decorative ? undefined : "progressbar"}
			viewBox="0 0 24 24"
			{...rootProps(props, styles.root, size !== undefined && styles.size(size))}
			aria-hidden={decorative || undefined}
		>
			<circle {...stylex.props(styles.track)} cx="12" cy="12" r="9" />
			<circle {...stylex.props(styles.indicator)} cx="12" cy="12" pathLength="100" r="9" />
		</svg>
	);
}

const rotate = stylex.keyframes({ to: { transform: "rotate(360deg)" } });

const changeArcLength = stylex.keyframes({
	"0%": { strokeDasharray: "14 86", strokeDashoffset: 0 },
	"50%": { strokeDasharray: "62 38", strokeDashoffset: -18 },
	"100%": { strokeDasharray: "14 86", strokeDashoffset: -100 },
});

const styles = stylex.create({
	size: (size: number | string) => ({
		height: size,
		minHeight: size,
		minWidth: size,
		width: size,
	}),
	root: {
		overflow: "visible",
		alignItems: "center",
		animationDuration: `calc(${tokens["--motion-duration-long"]} + ${tokens["--motion-duration-long"]})`,
		animationIterationCount: "infinite",
		animationName: { default: rotate, [media.reducedMotion]: "none" },
		animationTimingFunction: "linear",
		display: "inline-flex",
		flexShrink: 0,
		justifyContent: "center",
		transformOrigin: "center",
		verticalAlign: "-0.125em",
		height: "1em",
		minHeight: "1em",
		minWidth: "1em",
		width: "1em",
	},
	track: {
		fill: "none",
		stroke: "currentColor",
		strokeWidth: 3,
		opacity: 0.28,
	},
	indicator: {
		fill: "none",
		stroke: "currentColor",
		strokeDasharray: "14 86",
		strokeLinecap: "round",
		strokeWidth: 3,
		animationDuration: `calc(${tokens["--motion-duration-long"]} * 5)`,
		animationIterationCount: "infinite",
		animationName: { default: changeArcLength, [media.reducedMotion]: "none" },
		animationTimingFunction: "ease-in-out",
	},
});
