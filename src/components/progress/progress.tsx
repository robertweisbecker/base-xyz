import { Progress as BaseProgress } from "@base-ui/react/progress";
import * as stylex from "@stylexjs/stylex";
import { textStyles } from "@/components/text/text.stylex";
import { media } from "@/styles/constants.stylex";
import { rootProps, type BaseStyleProps, type RootStyleProps } from "@/styles/props/base";
import { tokens } from "@/theme/tokens.stylex";

type PartProps<T> = Omit<T, keyof RootStyleProps> & BaseStyleProps & { className?: string };

type RootProps = Omit<BaseProgress.Root.Props, keyof RootStyleProps> & RootStyleProps;

function Root(props: RootProps) {
	return <BaseProgress.Root {...rootProps(props, styles.root)} />;
}

function Label(props: PartProps<BaseProgress.Label.Props>) {
	return <BaseProgress.Label {...rootProps(props, textStyles.supporting, styles.label)} />;
}

function Value(props: PartProps<BaseProgress.Value.Props>) {
	return <BaseProgress.Value {...rootProps(props, textStyles.supporting, styles.value)} />;
}

function Track(props: PartProps<BaseProgress.Track.Props>) {
	return <BaseProgress.Track {...rootProps(props, styles.track)} />;
}

function Indicator(props: PartProps<BaseProgress.Indicator.Props>) {
	return <BaseProgress.Indicator {...rootProps(props, styles.indicator)} />;
}

export const Progress = { Root, Label, Value, Track, Indicator } as const;

const indeterminatePingPong = stylex.keyframes({
	"0%": { backgroundPosition: "100% 0" },
	"100%": { backgroundPosition: "0% 0" },
});

const styles = stylex.create({
	root: {
		color: tokens["--fg"],
		columnGap: tokens["--space-3"],
		display: "grid",
		gridTemplateColumns: "minmax(0, 1fr) auto",
		rowGap: tokens["--space-2"],
		width: "100%",
	},
	label: {
		overflow: "hidden",
		color: tokens["--fg-muted"],
		textOverflow: "ellipsis",
		whiteSpace: "nowrap",
		minWidth: 0,
	},
	value: {
		color: tokens["--fg"],
		fontVariantNumeric: "tabular-nums",
		textAlign: "end",
		whiteSpace: "nowrap",
	},
	track: {
		backgroundPosition: { "[data-indeterminate]": "100% 0", default: "0% 0" },
		borderRadius: tokens["--radius-full"],
		overflow: "hidden",
		animationDirection: { "[data-indeterminate]": "alternate", default: "normal" },
		animationDuration: { "[data-indeterminate]": "1500ms", default: "0ms" },
		animationIterationCount: { "[data-indeterminate]": "infinite", default: 1 },
		animationName: {
			"[data-indeterminate]": { default: indeterminatePingPong, [media.reducedMotion]: "none" },
			default: "none",
		},
		animationTimingFunction: "cubic-bezier(0.455, 0.03, 0.515, 0.955)",
		backgroundColor: tokens["--fill-track"],
		backgroundImage: {
			"[data-indeterminate]": `linear-gradient(90deg, transparent 0%, transparent 28%, ${tokens["--bg-primary"]} 40%, ${tokens["--bg-primary"]} 48%, ${tokens["--bg-primary"]} 52%, ${tokens["--bg-primary"]} 60%, transparent 72%, transparent 100%)`,
			default: `linear-gradient(90deg, transparent 0%, transparent 100%)`,
		},
		backgroundRepeat: "no-repeat",
		backgroundSize: { "[data-indeterminate]": "300% 100%", default: "auto" },
		gridColumnEnd: "-1",
		gridColumnStart: "1",
		outlineColor: tokens["--border"],
		outlineOffset: -1,
		outlineStyle: "solid",
		outlineWidth: 1,
		height: "0.375rem",
	},
	indicator: {
		borderRadius: tokens["--radius-full"],
		backgroundColor: {
			"[data-complete]": tokens["--bg-success-primary"],
			"[data-indeterminate]": "transparent",
			default: tokens["--bg-primary"],
		},
		transitionDuration: tokens["--motion-duration-short"],
		transitionProperty: "width, background-color",
		transitionTimingFunction: tokens["--motion-ease-smooth-out"],
		width: { "[data-indeterminate]": 0, default: 0 },
	},
});
