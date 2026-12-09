import { Slider as BaseSlider } from "@base-ui/react/slider";
import * as stylex from "@stylexjs/stylex";
import { createContext, type ComponentPropsWithoutRef, type ReactNode, useContext } from "react";
import { media } from "@/styles/constants.stylex";
import { fieldStyles } from "@/components/field/field.stylex";
import { typescaleStyles, fontWeightStyles } from "@/components/text/text.stylex";
import { focusRing } from "@/styles/recipes/focus";
import { tokens } from "@/theme/tokens.stylex";
import { rootProps, type BaseStyleProps, type RootStyleProps } from "@/styles/props/base";

type SliderValue = number | readonly number[];
type PartProps<T> = Omit<T, keyof RootStyleProps> & BaseStyleProps & { className?: string };

export type SliderSize = "sm" | "md" | "lg";

export type SliderRootProps<Value extends SliderValue = SliderValue> = Omit<
	BaseSlider.Root.Props<Value>,
	"thumbAlignment" | keyof RootStyleProps
> &
	RootStyleProps & { size?: SliderSize };

export type SliderMarkersOptions = {
	/** Renders one marker for every N slider steps. */
	every?: number;
};

type SliderControlProps = PartProps<BaseSlider.Control.Props> & {
	/** Renders the standard marker layer. Pass options to display every N slider steps. */
	markers?: boolean | SliderMarkersOptions;
};

type SliderContextValue = {
	format: Intl.NumberFormatOptions | undefined;
	locale: Intl.LocalesArgument | undefined;
	max: number;
	min: number;
	orientation: "horizontal" | "vertical";
	step: number;
};

const SliderContext = createContext<SliderContextValue>({
	format: undefined,
	locale: undefined,
	max: 100,
	min: 0,
	orientation: "horizontal",
	step: 1,
});

function Root<Value extends SliderValue = number>({
	size = "md",
	min = 0,
	max = 100,
	step = 1,
	orientation = "horizontal",
	format,
	locale,
	...props
}: SliderRootProps<Value>) {
	return (
		<SliderContext value={{ format, locale, max, min, orientation, step }}>
			<BaseSlider.Root
				min={min}
				max={max}
				step={step}
				orientation={orientation}
				format={format}
				locale={locale}
				thumbAlignment="edge"
				data-size={size}
				{...rootProps(props, sliderParts.root, sizeVariants[size])}
			/>
		</SliderContext>
	);
}

function Header(props: PartProps<ComponentPropsWithoutRef<"div">>) {
	return <div {...rootProps(props, sliderParts.header)} />;
}

function Label(props: PartProps<BaseSlider.Label.Props>) {
	return <BaseSlider.Label {...rootProps(props, fieldStyles.itemLabel, sliderParts.label)} />;
}

function Value({ children, ...props }: PartProps<BaseSlider.Value.Props>) {
	const { format, locale, max, min } = useContext(SliderContext);
	const formatter = new Intl.NumberFormat(locale, format);
	const content = (formattedValues: readonly string[], values: readonly number[]): ReactNode =>
		children
			? children(formattedValues, values)
			: values.map((value, index) => formattedValues[index] || value).join(" – ");
	// Invisible min/max renderings reserve the widest width so the label never shifts while dragging.
	const reserve = (bound: number, values: readonly number[]) => {
		const bounds = values.map(() => bound);
		return (
			<span aria-hidden {...stylex.props(sliderParts.valueReserve)}>
				{content(bounds.map(formatter.format), bounds)}
			</span>
		);
	};

	return (
		<BaseSlider.Value
			{...rootProps(props, typescaleStyles["2"], fontWeightStyles.regular, sliderParts.value)}
		>
			{(formattedValues, values) => (
				<>
					{reserve(min, values)}
					{reserve(max, values)}
					<span {...stylex.props(sliderParts.valueContent)}>
						{content(formattedValues, values)}
					</span>
				</>
			)}
		</BaseSlider.Value>
	);
}

function Row(props: PartProps<ComponentPropsWithoutRef<"div">>) {
	return <div {...rootProps(props, sliderParts.row)} />;
}

function Control({ children, markers = false, ...props }: SliderControlProps) {
	return (
		<BaseSlider.Control {...rootProps(props, sliderParts.control)}>
			<BaseSlider.Track {...stylex.props(sliderParts.track)}>
				<BaseSlider.Indicator {...stylex.props(sliderParts.indicator)} />
				{markers && <Markers every={markers === true ? 1 : markers.every} />}
			</BaseSlider.Track>
			{children}
		</BaseSlider.Control>
	);
}

/** ADR 0007: decorative markers are capped; the slider's values and keyboard steps are untouched. */
const MAX_SLIDER_MARKERS = 200;

function Markers({ every = 1 }: SliderMarkersOptions) {
	const { max, min, orientation, step } = useContext(SliderContext);
	const position =
		orientation === "horizontal"
			? sliderParts.horizontalMarkerPosition
			: sliderParts.verticalMarkerPosition;

	return (
		<div aria-hidden data-orientation={orientation} {...stylex.props(sliderParts.markers)}>
			{getMarkerValues(min, max, step, every).map((value) => (
				<span
					key={value}
					data-slider-marker=""
					{...stylex.props(sliderParts.marker, position(`${getMarkerPosition(value, min, max)}%`))}
				/>
			))}
		</div>
	);
}

function Thumb(props: PartProps<BaseSlider.Thumb.Props>) {
	return <BaseSlider.Thumb {...rootProps(props, focusRing.offset, sliderParts.thumb)} />;
}

function getMarkerValues(min: number, max: number, step: number, every: number) {
	const stepCount = Math.floor(Number(((max - min) / step).toPrecision(12)));
	if (
		![min, max, step, every, stepCount].every(Number.isFinite) ||
		max < min ||
		step <= 0 ||
		every <= 0
	) {
		return [];
	}

	const requestedInterval = Math.max(1, Math.round(every));
	const minimumSafeInterval = Math.max(1, Math.ceil(stepCount / (MAX_SLIDER_MARKERS - 1)));
	const markerInterval =
		requestedInterval * Math.max(1, Math.ceil(minimumSafeInterval / requestedInterval));
	return Array.from({ length: Math.floor(stepCount / markerInterval) + 1 }, (_, index) =>
		Number((min + index * markerInterval * step).toPrecision(12)),
	);
}

function getMarkerPosition(value: number, min: number, max: number) {
	const range = max - min;
	return range > 0 ? Math.min(100, Math.max(0, ((value - min) / range) * 100)) : 0;
}

export const Slider = { Root, Header, Label, Value, Row, Control, Thumb } as const;

const sliderParts = stylex.create({
	root: {
		"--_slider-fill": tokens["--bg-neutral"],
		gap: tokens["--space-2"],
		display: "flex",
		flexBasis: "0%",
		flexDirection: "column",
		flexGrow: 1,
		flexShrink: 1,
		minWidth: 0,
		width: "100%",
	},
	header: {
		gap: tokens["--space-3"],
		alignItems: "baseline",
		display: "flex",
		justifyContent: "space-between",
		minWidth: 0,
	},
	label: {
		color: {
			"[data-disabled]": tokens["--fg-muted"],
			default: tokens["--fg"],
		},
		opacity: {
			"[data-disabled]": 0.48,
			default: 1,
		},
	},
	value: {
		color: tokens["--fg-muted"],
		display: "inline-grid",
		opacity: {
			"[data-disabled]": 0.48,
			default: 1,
		},
		whiteSpace: "nowrap",
		minWidth: 0,
	},
	valueContent: {
		gridColumnStart: "1",
		gridRowStart: "1",
		justifySelf: "end",
	},
	valueReserve: {
		gridColumnStart: "1",
		gridRowStart: "1",
		justifySelf: "end",
		visibility: "hidden",
	},
	row: {
		gap: tokens["--space-2"],
		alignItems: "center",
		display: "flex",
		minWidth: 0,
	},
	control: {
		"--_slider-fill": {
			"[data-disabled]": tokens["--bg-neutral"],
			default: tokens["--bg-primary"],
			":hover": {
				[media.canHover]: tokens["--bg-primary-highlight"],
			},
		},
		flex: {
			'[data-orientation="horizontal"]': "1 1 auto",
			'[data-orientation="vertical"]': "none",
		},
		cursor: {
			"[data-disabled]": "not-allowed",
			"[data-dragging]": "grabbing",
			default: "default",
		},
		position: "relative",
		touchAction: "none",
		userSelect: "none",
		height: {
			'[data-orientation="horizontal"]': "var(--_slider-visual-size)",
			'[data-orientation="vertical"]': "12rem",
		},
		minWidth: 0,
		width: {
			'[data-orientation="horizontal"]': "100%",
			'[data-orientation="vertical"]': "var(--_slider-visual-size)",
		},
	},
	track: {
		borderRadius: tokens["--radius-full"],
		overflow: "hidden",
		backgroundColor: {
			"[data-disabled]": tokens["--fill-disabled"],
			default: tokens["--fill-track"],
		},
		boxShadow: {
			"[data-disabled]": "none",
			"[data-invalid]": `0 0 0 2px ${tokens["--surface"]}, 0 0 0 4px ${tokens["--bg-error-primary"]}`,
			default: tokens["--shadow-inset"],
		},
		height: "100%",
		width: "100%",
	},
	indicator: {
		borderRadius: 0,
		backgroundColor: {
			"[data-disabled]": tokens["--border"],
			default: "var(--_slider-fill)",
		},
		transitionDuration: tokens["--motion-duration-quick"],
		transitionProperty: "background-color",
		transitionTimingFunction: tokens["--motion-ease-out"],
		height: "100%",
	},
	markers: {
		insetBlock: {
			'[data-orientation="horizontal"]': 0,
			'[data-orientation="vertical"]': "calc(var(--_slider-visual-size) / 2)",
		},
		insetInline: {
			'[data-orientation="horizontal"]': "calc(var(--_slider-visual-size) / 2)",
			'[data-orientation="vertical"]': 0,
		},
		pointerEvents: "none",
		position: "absolute",
		zIndex: 1,
	},
	marker: {
		position: "absolute",
		height: 0,
		width: 0,
		"::before": {
			borderRadius: tokens["--radius-full"],
			backgroundColor: tokens["--color-gray-a3"],
			content: '""',
			opacity: 1,
			position: "absolute",
			transform: "translate(-50%, -50%)",
			height: tokens["--space-1"],
			left: "50%",
			top: "50%",
			width: tokens["--space-1"],
		},
	},
	horizontalMarkerPosition: (position: string) => ({
		insetBlockStart: "50%",
		insetInlineStart: position,
	}),
	verticalMarkerPosition: (position: string) => ({
		insetBlockEnd: position,
		insetInlineStart: "50%",
	}),
	thumb: {
		borderRadius: tokens["--radius-full"],
		backgroundColor: tokens["--fg-accent-contrast"],
		boxShadow: {
			"[data-disabled]": "none",
			default: null,
			":has(input:focus-visible)": `0 0 0 8px ${tokens["--canvas"]}`,
		},
		outlineColor: {
			"[data-disabled]": "transparent",
			default: "var(--_slider-fill)",
			":active:not([data-disabled])": tokens["--fg-accent"],
			":has(input:focus-visible)": tokens["--fg"],
			':has(input:focus-visible[aria-invalid="true"])': tokens["--bg-error-primary"],
			":has(input:focus-visible[data-invalid])": tokens["--bg-error-primary"],
		},
		outlineOffset: {
			default: 0,
			":has(input:focus-visible)": 2,
		},
		outlineWidth: {
			"[data-disabled]": 0,
			default: 2,
			":has(input:focus-visible)": 2,
		},
		position: "relative",
		transitionDuration: tokens["--motion-duration-quick"],
		transitionProperty: "background-color, box-shadow, scale",
		transitionTimingFunction: tokens["--motion-ease-out"],
		zIndex: 2,
		height: "calc(var(--_slider-visual-size) - 4px)",
		width: "calc(var(--_slider-visual-size) - 4px)",
		"::before": {
			borderRadius: tokens["--radius-full"],
			content: '""',
			insetInlineStart: "50%",
			pointerEvents: "auto",
			position: "absolute",
			transform: "translate(-50%, -50%)",
			height: "var(--_slider-tap-size)",
			top: "50%",
			width: "var(--_slider-tap-size)",
		},
	},
});

const sizeVariants = stylex.create({
	sm: {
		"--_slider-tap-size": tokens["--size-control-md"],
		"--_slider-visual-size": tokens["--size-indicator-sm"],
	},
	md: {
		"--_slider-tap-size": tokens["--size-control-md"],
		"--_slider-visual-size": tokens["--size-indicator-md"],
	},
	lg: {
		"--_slider-tap-size": tokens["--size-control-lg"],
		"--_slider-visual-size": tokens["--space-7"],
	},
});
