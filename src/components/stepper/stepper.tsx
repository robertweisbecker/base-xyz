import {
	Children,
	createContext,
	Fragment,
	isValidElement,
	useContext,
	useState,
	type CSSProperties,
	type ComponentPropsWithRef,
	type ReactNode,
} from "react";
import * as stylex from "@stylexjs/stylex";
import { Tabs as BaseTabs } from "@base-ui/react/tabs";
import { useMediaQuery } from "@base-ui/react/unstable-use-media-query";
import { IconCheck, IconWarningFill } from "fyicons";
import { fontWeightStyles, textStyles, textTruncationStyles } from "@/components/text/text.stylex";
import { VisuallyHidden } from "@/components/visually-hidden/visually-hidden";
import { rootProps, type BaseStyleProps, type RootStyleProps } from "@/styles/props/base";
import { focusRing } from "@/styles/recipes/focus";
import { media } from "@/styles/constants.stylex";
import { tokens } from "@/theme/tokens.stylex";
import { stepperRootMarker, stepperStepMarker } from "./stepper.stylex";

const ENABLED_HOVER = ":hover:not([data-disabled])";
const LAST_STEP = ":last-of-type:not(:first-of-type)";
const FIRST_TAB_ACTIVE = ':has([role="tab"][data-active]:first-of-type)';
const LAST_TAB_ACTIVE = ':has([role="tab"][data-active]:last-of-type:not(:first-of-type))';

const stepperParts = stylex.create({
	root: {
		"--_stepper-connector-thickness": "0.125rem",
		"--_stepper-marker-size": tokens["--size-control-xs"],
		boxSizing: "border-box",
		display: "grid",
		minWidth: 0,
		width: "100%",
	},
	list: {
		gap: 0,
		alignSelf: "stretch",
		boxSizing: "border-box",
		display: "flex",
		flexWrap: "nowrap",
		gridColumnEnd: "steps",
		gridColumnStart: "steps",
		gridRowEnd: "steps",
		gridRowStart: "steps",
		isolation: "isolate",
		position: "relative",
		minHeight: 0,
		minWidth: 0,
		width: "100%",
		"::before": {
			borderRadius: tokens["--radius-full"],
			backgroundColor: tokens["--fill-track"],
			content: '""',
			insetBlockStart:
				"calc(var(--_stepper-marker-size) / 2 - var(--_stepper-connector-thickness) / 2)",
			insetInlineEnd: "calc(var(--_stepper-marker-size) / 2)",
			insetInlineStart: "calc(var(--_stepper-marker-size) / 2)",
			pointerEvents: "none",
			position: "absolute",
			zIndex: 0,
			height: "var(--_stepper-connector-thickness)",
		},
	},
	step: {
		margin: 0,
		padding: 0,
		borderStyle: "none",
		gap: tokens["--space-2"],
		appearance: "none",
		backgroundColor: "transparent",
		boxSizing: "border-box",
		color: {
			// eslint-disable-next-line @stylexjs/valid-styles -- the compiler supports chained pseudo-class conditions; the lint rule is stricter than the compiler.
			[ENABLED_HOVER]: {
				[media.canHover]: tokens["--fg"],
			},
			"[data-active]": tokens["--fg"],
			"[data-disabled]": tokens["--fg-subtle"],
			default: tokens["--fg-muted"],
		},
		cursor: "default",
		display: "grid",
		flexGrow: 0,
		flexShrink: 0,
		fontFamily: "inherit",
		pointerEvents: {
			"[data-disabled]": "none",
			default: "auto",
		},
		position: "relative",
		transitionDuration: tokens["--motion-duration-medium"],
		transitionProperty: "color",
		transitionTimingFunction: tokens["--motion-ease-smooth-out"],
		userSelect: "none",
	},
	indicator: {
		borderRadius: tokens["--radius-full"],
		backgroundColor: tokens["--fill-accent"],
		pointerEvents: "none",
		position: "absolute",
		transitionDuration: {
			default: tokens["--motion-duration-medium"],
			[media.reducedMotion]: "0ms",
		},
		transitionProperty: "width, height",
		transitionTimingFunction: tokens["--motion-ease-smooth-out"],
		zIndex: 1,
	},
	marker: {
		borderColor: {
			default: tokens["--border-strong"],
			[stylex.when.ancestor('[data-active][data-status="incomplete"]', stepperStepMarker)]:
				tokens["--fill-accent"],
			[stylex.when.ancestor('[data-status="completed"]', stepperStepMarker)]:
				tokens["--bg-primary"],
			[stylex.when.ancestor('[data-status="invalid"]', stepperStepMarker)]: tokens["--fill-error"],
		},
		borderRadius: tokens["--radius-full"],
		borderStyle: "solid",
		borderWidth: tokens["--border-width"],
		flex: "none",
		alignItems: "center",
		backgroundColor: {
			default: tokens["--canvas"],
			[stylex.when.ancestor('[data-active][data-status="incomplete"]', stepperStepMarker)]:
				tokens["--bg-accent"],
			[stylex.when.ancestor('[data-status="completed"]', stepperStepMarker)]:
				tokens["--bg-primary"],
			[stylex.when.ancestor('[data-status="invalid"]', stepperStepMarker)]: tokens["--bg-error"],
		},
		boxSizing: "border-box",
		color: {
			default: tokens["--fg"],
			[stylex.when.ancestor('[data-active][data-status="incomplete"]', stepperStepMarker)]:
				tokens["--fg-accent-strong"],
			[stylex.when.ancestor('[data-status="completed"]', stepperStepMarker)]:
				tokens["--fg-accent-contrast"],
			[stylex.when.ancestor('[data-status="invalid"]', stepperStepMarker)]: tokens["--fg-error"],
		},
		display: "inline-flex",
		fontSize: tokens["--font-size-2"],
		fontVariantNumeric: "tabular-nums",
		justifyContent: "center",
		letterSpacing: tokens["--letter-spacing-2"],
		lineHeight: tokens["--line-height-2"],
		opacity: {
			default: 1,
			[stylex.when.ancestor("[data-disabled]", stepperStepMarker)]: 0.48,
		},
		position: "relative",
		transitionDuration: tokens["--motion-duration-medium"],
		transitionProperty: "background-color, border-color, box-shadow, color",
		transitionTimingFunction: tokens["--motion-ease-smooth-out"],
		zIndex: 2,
		height: "var(--_stepper-marker-size)",
		width: "var(--_stepper-marker-size)",
	},
	heading: {
		gap: tokens["--space-0-5"],
		display: "flex",
		flexDirection: "column",
		opacity: {
			default: 1,
			[stylex.when.ancestor("[data-disabled]", stepperStepMarker)]: 0.48,
		},
		position: "relative",
		zIndex: 2,
		minWidth: 0,
	},
	title: {
		color: "inherit",
		minWidth: 0,
		width: "100%",
	},
	description: {
		color: tokens["--fg-subtle"],
		minWidth: 0,
		width: "100%",
	},
	content: {
		display: "grid",
		gridColumnEnd: "content",
		gridColumnStart: "content",
		gridRowEnd: "content",
		gridRowStart: "content",
		gridTemplateColumns: "minmax(0, 1fr)",
		minWidth: 0,
	},
	panel: {
		gap: tokens["--space-4"],
		paddingBlock: tokens["--space-4"],
		display: "flex",
		flexDirection: "column",
		gridColumnStart: "1",
		gridRowStart: "1",
		outlineStyle: "solid",
		outlineWidth: 0,
		minWidth: 0,
	},
});

const rootOrientationStyles = stylex.create({
	horizontal: {
		gridTemplateAreas: '"steps" "content"',
		alignItems: "stretch",
		gridTemplateColumns: "minmax(0, 1fr)",
		rowGap: tokens["--space-3"],
	},
	vertical: {
		gridTemplateAreas: '"steps content"',
		alignItems: "start",
		columnGap: tokens["--space-6"],
		gridTemplateColumns: "minmax(12rem, 24rem) minmax(0, 1fr)",
		gridTemplateRows: "auto",
		rowGap: tokens["--space-4"],
	},
});

const listLayoutStyles = stylex.create({
	horizontal: {
		alignItems: "flex-start",
		containerType: "inline-size",
		flexDirection: "row",
		justifyContent: "space-between",
		"::before": {
			display: "block",
		},
	},
	vertical: {
		alignItems: "stretch",
		flexDirection: "column",
		justifyContent: "flex-start",
		maxWidth: "24rem",
		"::before": {
			display: "none",
		},
	},
});

const stepLayoutStyles = stylex.create({
	horizontal: {
		flexBasis: "var(--_stepper-marker-size)",
		gridTemplateColumns: "var(--_stepper-marker-size)",
		justifyItems: {
			[LAST_STEP]: "end",
			default: "center",
			":first-of-type": "start",
		},
		textAlign: {
			[LAST_STEP]: "end",
			default: "center",
			":first-of-type": "start",
		},
		maxWidth: "var(--_stepper-marker-size)",
		minWidth: "var(--_stepper-marker-size)",
		width: "var(--_stepper-marker-size)",
	},
	vertical: {
		alignItems: "start",
		flexBasis: "auto",
		gridTemplateColumns: "var(--_stepper-marker-size) minmax(0, 1fr)",
		justifyItems: "start",
		paddingBlockEnd: {
			default: tokens["--space-6"],
			":last-of-type": 0,
		},
		textAlign: "start",
		minWidth: 0,
		width: "100%",
		"::after": {
			borderRadius: tokens["--radius-full"],
			backgroundColor: tokens["--fill-track"],
			content: '""',
			display: {
				default: "block",
				":last-of-type": "none",
			},
			insetBlockStart: "calc(var(--_stepper-marker-size) / 2)",
			insetInlineStart:
				"calc(var(--_stepper-marker-size) / 2 - var(--_stepper-connector-thickness) / 2)",
			pointerEvents: "none",
			position: "absolute",
			zIndex: 0,
			height: "100%",
			width: "var(--_stepper-connector-thickness)",
		},
	},
});

const headingLayoutStyles = stylex.create({
	horizontal: {
		width:
			"calc((100cqw - var(--_stepper-marker-size)) / max(1, var(--_stepper-step-count, 2) - 1))",
	},
	vertical: {
		maxWidth: "100%",
		width: "100%",
	},
});

const indicatorLayoutStyles = stylex.create({
	horizontal: {
		height: "var(--_stepper-connector-thickness)",
		left: "calc(var(--_stepper-marker-size) / 2)",
		top: "calc(var(--active-tab-top) + var(--_stepper-marker-size) / 2 - var(--_stepper-connector-thickness) / 2)",
		width: {
			default:
				"calc(var(--active-tab-left) + var(--active-tab-width) / 2 - var(--_stepper-marker-size) / 2)",
			[stylex.when.ancestor(FIRST_TAB_ACTIVE, stepperRootMarker)]: "var(--active-tab-left)",
			[stylex.when.ancestor(LAST_TAB_ACTIVE, stepperRootMarker)]:
				"calc(var(--active-tab-left) + var(--active-tab-width) - var(--_stepper-marker-size))",
		},
	},
	vertical: {
		height: "var(--active-tab-top)",
		left: "calc(var(--active-tab-left) + var(--_stepper-marker-size) / 2 - var(--_stepper-connector-thickness) / 2)",
		top: "calc(var(--_stepper-marker-size) / 2)",
		width: "var(--_stepper-connector-thickness)",
	},
});

export type StepperOrientation = BaseTabs.Root.Orientation;
export type StepperStatus = "incomplete" | "completed" | "invalid";
export type StepperValue = string;

const StepperStatusContext = createContext<StepperStatus>("incomplete");
const StepperVisitContext = createContext<ReadonlySet<StepperValue>>(new Set());
const StepperOrientationContext = createContext<StepperOrientation>("horizontal");

const statusLabels = {
	completed: "Completed",
	invalid: "Invalid",
	incomplete: null,
} satisfies Record<StepperStatus, string | null>;

type PartProps<T> = Omit<T, keyof RootStyleProps> & BaseStyleProps & { className?: string };

/** Counts steps for the horizontal heading width, looking through fragments. */
function countStepperSteps(children: ReactNode): number {
	let count = 0;
	Children.forEach(children, (child) => {
		if (!isValidElement(child)) return;
		// SAFETY: ReactElement props are unknown here; a Fragment's only field we inspect is its standard optional children prop.
		count +=
			child.type === Fragment
				? countStepperSteps((child.props as { children?: ReactNode }).children)
				: 1;
	});
	return Math.max(count, 1);
}

export type StepperRootProps = Omit<
	BaseTabs.Root.Props,
	"defaultValue" | "onValueChange" | "value" | keyof RootStyleProps
> &
	RootStyleProps & {
		defaultValue?: StepperValue | null;
		onValueChange?: (
			value: StepperValue | null,
			eventDetails: BaseTabs.Root.ChangeEventDetails,
		) => void;
		orientation?: StepperOrientation;
		value?: StepperValue | null;
	};

function Root({
	defaultValue,
	onValueChange,
	orientation = "horizontal",
	value,
	...props
}: StepperRootProps) {
	const isWide = useMediaQuery("(min-width: 48rem)", { defaultMatches: true });
	const effectiveOrientation = orientation === "vertical" && !isWide ? "horizontal" : orientation;
	const [visited, setVisited] = useState(() => {
		const initial = value === undefined ? defaultValue : value;
		return new Set<StepperValue>(initial == null ? [] : [initial]);
	});

	if (value != null && !visited.has(value)) {
		setVisited(new Set(visited).add(value));
	}

	return (
		<StepperOrientationContext value={effectiveOrientation}>
			<StepperVisitContext value={visited}>
				<BaseTabs.Root
					{...rootProps(
						props,
						stepperRootMarker,
						stepperParts.root,
						rootOrientationStyles[effectiveOrientation],
					)}
					data-orientation={effectiveOrientation}
					defaultValue={defaultValue}
					onValueChange={(nextValue, eventDetails) => {
						onValueChange?.(nextValue, eventDetails);
						// Controlled visits are recorded from `value` above; uncontrolled ones only once accepted.
						if (value === undefined && nextValue != null && !eventDetails.isCanceled) {
							setVisited((current) =>
								current.has(nextValue) ? current : new Set(current).add(nextValue),
							);
						}
					}}
					orientation={effectiveOrientation}
					value={value}
				/>
			</StepperVisitContext>
		</StepperOrientationContext>
	);
}

export type StepperListProps = PartProps<
	Omit<BaseTabs.List.Props, "activateOnFocus" | "loopFocus" | "render">
>;

type StepCountStyle = CSSProperties & { "--_stepper-step-count": string };

function List({ children, ...props }: StepperListProps) {
	const orientation = useContext(StepperOrientationContext);
	const { style, ...rest } = rootProps(props, stepperParts.list, listLayoutStyles[orientation]);
	const listStyle: StepCountStyle = {
		"--_stepper-step-count": String(countStepperSteps(children)),
		...style,
	};

	return (
		<BaseTabs.List activateOnFocus={false} loopFocus={false} style={listStyle} {...rest}>
			{children}
			<BaseTabs.Indicator
				{...stylex.props(stepperParts.indicator, indicatorLayoutStyles[orientation])}
			/>
		</BaseTabs.List>
	);
}

export type StepperStepProps = PartProps<Omit<BaseTabs.Tab.Props, "render" | "value">> & {
	/** Displays the step as completed once selected; does not validate data or authorize progression. */
	completeOnVisit?: boolean;
	status?: StepperStatus;
	value: StepperValue;
};

function Step({
	children,
	completeOnVisit = false,
	status = "incomplete",
	type = "button",
	...props
}: StepperStepProps) {
	const visited = useContext(StepperVisitContext).has(props.value);
	const orientation = useContext(StepperOrientationContext);
	const effectiveStatus =
		status === "incomplete" && completeOnVisit && visited ? "completed" : status;
	const statusLabel = statusLabels[effectiveStatus];

	return (
		<BaseTabs.Tab
			{...rootProps(
				props,
				stepperStepMarker,
				focusRing.offset,
				stepperParts.step,
				stepLayoutStyles[orientation],
			)}
			data-status={effectiveStatus}
			type={type}
		>
			<StepperStatusContext value={effectiveStatus}>{children}</StepperStatusContext>
			{statusLabel && <VisuallyHidden>{statusLabel}</VisuallyHidden>}
		</BaseTabs.Tab>
	);
}

export type StepperMarkerProps = PartProps<
	Omit<ComponentPropsWithRef<"span">, "aria-hidden" | "children">
> & { children: ReactNode };

const statusMarkers = {
	completed: <IconCheck size="1em" />,
	invalid: <IconWarningFill aria-hidden size="1em" />,
	incomplete: null,
} satisfies Record<StepperStatus, ReactNode>;

function Marker({ children, ...props }: StepperMarkerProps) {
	const status = useContext(StepperStatusContext);
	return (
		<span {...rootProps(props, stepperParts.marker, fontWeightStyles.medium)} aria-hidden>
			{statusMarkers[status] ?? children}
		</span>
	);
}

export type StepperHeadingProps = PartProps<ComponentPropsWithRef<"span">>;

function Heading(props: StepperHeadingProps) {
	const orientation = useContext(StepperOrientationContext);
	return <span {...rootProps(props, stepperParts.heading, headingLayoutStyles[orientation])} />;
}

export type StepperTitleProps = PartProps<ComponentPropsWithRef<"span">>;

function Title(props: StepperTitleProps) {
	return (
		<span
			{...rootProps(
				props,
				textStyles.label,
				fontWeightStyles.medium,
				textTruncationStyles.truncate,
				stepperParts.title,
			)}
		/>
	);
}

export type StepperDescriptionProps = PartProps<ComponentPropsWithRef<"span">>;

function Description(props: StepperDescriptionProps) {
	return <span {...rootProps(props, textStyles.supporting, stepperParts.description)} />;
}

export type StepperContentProps = PartProps<ComponentPropsWithRef<"div">>;

function Content(props: StepperContentProps) {
	return <div {...rootProps(props, stepperParts.content)} />;
}

export type StepperPanelProps = PartProps<Omit<BaseTabs.Panel.Props, "value">> & {
	value: StepperValue;
};

function Panel(props: StepperPanelProps) {
	return <BaseTabs.Panel {...rootProps(props, stepperParts.panel, focusRing.inset)} />;
}

export const Stepper = {
	Root,
	List,
	Step,
	Marker,
	Heading,
	Title,
	Description,
	Content,
	Panel,
} as const;
