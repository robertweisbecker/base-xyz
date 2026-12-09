import { Meter as BaseMeter } from "@base-ui/react/meter";
import * as stylex from "@stylexjs/stylex";
import { createContext, useContext, type CSSProperties } from "react";
import { textStyles } from "@/components/text/text.stylex";
import { rootProps, type BaseStyleProps, type RootStyleProps } from "@/styles/props/base";
import { tokens } from "@/theme/tokens.stylex";

type PartProps<T> = Omit<T, keyof RootStyleProps> & BaseStyleProps & { className?: string };

export type MeterVariant = "bar" | "segmented";

type RootProps = Omit<BaseMeter.Root.Props, "color" | keyof RootStyleProps> &
	RootStyleProps & {
		/** The lower boundary of the middle range. */
		low?: number;
		/** The upper boundary of the middle range. */
		high?: number;
		/** A value in the range considered most desirable. */
		optimum?: number;
		/** Overrides the indicator color, including colors derived from semantic thresholds. */
		color?: string;
		variant?: MeterVariant;
	};

// Indexed by the distance between the value's and the optimum's region (-1 low, 0 middle, 1 high).
const meterStates = [
	["optimum", tokens["--bg-success-primary"]],
	["suboptimum", tokens["--bg-warning-primary"]],
	["critical", tokens["--bg-error-primary"]],
] as const;

const SegmentedContext = createContext(false);

const finite = (value: number | undefined, fallback: number) =>
	value !== undefined && Number.isFinite(value) ? value : fallback;
const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(value, max));
const region = (value: number, low: number, high: number) =>
	Number(value > high) - Number(value < low);

type MeterStyle = CSSProperties & {
	"--_meter-indicator-color"?: string;
	"--_meter-segment-count"?: number;
};

function Root({
	color,
	high,
	low,
	max,
	min,
	optimum,
	value,
	variant = "bar",
	...props
}: RootProps) {
	const minimum = finite(min, 0);
	const maximum = Math.max(minimum, finite(max, 100));
	const current = clamp(finite(value, 0), minimum, maximum);
	const lowBoundary = clamp(finite(low, minimum), minimum, maximum);
	const highBoundary = clamp(finite(high, maximum), lowBoundary, maximum);
	const optimumPoint = clamp(finite(optimum, (minimum + maximum) / 2), minimum, maximum);
	const state = [low, high, optimum].some((n) => n !== undefined && Number.isFinite(n))
		? meterStates[
				Math.abs(
					region(current, lowBoundary, highBoundary) -
						region(optimumPoint, lowBoundary, highBoundary),
				)
			]
		: undefined;
	const segmented = variant === "segmented";
	const indicatorColor = color ?? state?.[1];
	const { style, ...rest } = rootProps(props, styles.root, segmented && styles.segmentedRoot);
	const meterStyle: MeterStyle = {
		...style,
		...(indicatorColor && { "--_meter-indicator-color": indicatorColor }),
		...(segmented && { "--_meter-segment-count": Math.max(1, Math.ceil(maximum - minimum)) }),
	};

	return (
		<SegmentedContext value={segmented}>
			<BaseMeter.Root
				data-meter-state={state?.[0]}
				max={maximum}
				min={minimum}
				style={meterStyle}
				value={current}
				{...rest}
			/>
		</SegmentedContext>
	);
}

function Label(props: PartProps<BaseMeter.Label.Props>) {
	const segmented = useContext(SegmentedContext);
	return (
		<BaseMeter.Label
			{...rootProps(props, textStyles.supporting, styles.label, segmented && styles.segmentedLabel)}
		/>
	);
}

function Value(props: PartProps<BaseMeter.Value.Props>) {
	const segmented = useContext(SegmentedContext);
	return (
		<BaseMeter.Value
			{...rootProps(props, textStyles.supporting, styles.value, segmented && styles.segmentedValue)}
		/>
	);
}

function Track(props: PartProps<BaseMeter.Track.Props>) {
	const segmented = useContext(SegmentedContext);
	return (
		<BaseMeter.Track {...rootProps(props, styles.track, segmented && styles.segmentedTrack)} />
	);
}

function Indicator(props: PartProps<BaseMeter.Indicator.Props>) {
	const segmented = useContext(SegmentedContext);
	return (
		<BaseMeter.Indicator
			{...rootProps(props, styles.indicator, segmented && styles.segmentedIndicator)}
		/>
	);
}

export const Meter = { Root, Label, Value, Track, Indicator } as const;

const styles = stylex.create({
	root: {
		columnGap: tokens["--space-3"],
		display: "grid",
		gridTemplateColumns: "minmax(0, 1fr) auto",
		rowGap: tokens["--space-1-5"],
		width: "100%",
	},
	segmentedRoot: {
		alignItems: "center",
		gridTemplateColumns: "auto minmax(0, 1fr) auto",
		rowGap: 0,
	},
	label: {
		overflow: "hidden",
		color: tokens["--fg-muted"],
		textOverflow: "ellipsis",
		whiteSpace: "nowrap",
		minWidth: 0,
	},
	segmentedLabel: { gridColumn: "2", gridRow: "1" },
	value: {
		color: tokens["--fg"],
		fontVariantNumeric: "tabular-nums",
		textAlign: "end",
		whiteSpace: "nowrap",
	},
	segmentedValue: { gridColumn: "3", gridRow: "1" },
	track: {
		borderRadius: "2px",
		overflow: "hidden",
		backgroundColor: tokens["--fill-track"],
		gridColumnEnd: "-1",
		gridColumnStart: "1",
		height: tokens["--space-2"],
	},
	segmentedTrack: {
		borderRadius: 0,
		gridRow: "1",
		backgroundColor: tokens["--fill-track"],
		boxShadow: "none",
		gridColumnEnd: "auto",
		gridColumnStart: "1",
		maskImage:
			"url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 10 16'%3E%3Crect width='6' height='16' rx='1' fill='black'/%3E%3C/svg%3E\")",
		maskPosition: "left center",
		maskRepeat: "repeat-x",
		maskSize: `calc(10px) ${tokens["--size-indicator-sm"]}`,
		outlineWidth: 0,
		height: tokens["--size-indicator-sm"],
		width: `calc(var(--_meter-segment-count) * (10px) - ${tokens["--space-1"]})`,
	},
	indicator: {
		backgroundColor: `var(--_meter-indicator-color, ${tokens["--color-gray-p1"]})`,
		borderEndStartRadius: "inherit",
		borderStartStartRadius: "inherit",
		transitionDuration: tokens["--motion-duration-medium"],
		transitionProperty: "width, background-color",
		transitionTimingFunction: tokens["--motion-ease-smooth-out"],
	},
	segmentedIndicator: { borderRadius: 0, boxShadow: "none" },
});
