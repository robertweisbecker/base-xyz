import {
	IconArrowClockwise,
	IconCheck,
	IconChevronRight,
	IconCircleXFill,
	IconClock,
	IconTrash,
	IconWarningFill,
} from "fyicons";
import * as stylex from "@stylexjs/stylex";
import {
	createContext,
	createElement,
	type ComponentProps,
	type ReactNode,
	useContext,
	useId,
	useLayoutEffect,
	useState,
} from "react";
import { Badge, type BadgeHue, Button, Loader, Progress as ProgressComponent } from "@/components";
import { rootProps, type BaseStyleProps } from "@/styles/props/base";
import type { MarginProps } from "@/styles/props/spacing.stylex";
import { tokens } from "@/theme/tokens.stylex";
import { styledPart } from "../styled-part";

export type AsyncJobStatus = "queued" | "running" | "complete" | "error";
export type AsyncJobHeadingLevel = 2 | 3 | 4 | 5 | 6;

const parts = stylex.create({
	root: {
		padding: tokens["--space-3"],
		borderColor: tokens["--border"],
		borderRadius: tokens["--radius-md"],
		borderStyle: "solid",
		borderWidth: 1,
		gap: tokens["--space-3"],
		color: tokens["--fg"],
		display: "flex",
		flexDirection: "column",
		maxWidth: "36rem",
		width: "100%",
	},
	header: {
		gap: tokens["--space-4"],
		alignItems: "flex-start",
		display: "flex",
		justifyContent: "space-between",
	},
	heading: {
		gap: tokens["--space-0-5"],
		display: "flex",
		flexDirection: "column",
		minWidth: 0,
	},
	title: {
		margin: 0,
		color: tokens["--fg"],
		fontSize: tokens["--font-size-2"],
		fontWeight: tokens["--font-weight-semibold"],
		letterSpacing: tokens["--letter-spacing-2"],
		lineHeight: tokens["--line-height-2"],
		textWrap: "balance",
	},
	description: {
		margin: 0,
		color: tokens["--fg-muted"],
		fontSize: tokens["--font-size-1"],
		letterSpacing: tokens["--letter-spacing-1"],
		lineHeight: tokens["--line-height-1"],
	},
	status: { display: "inline-flex", flexShrink: 0 },
	progressValue: { gridColumn: "2" },
	actions: {
		gap: tokens["--space-2"],
		alignItems: "center",
		display: "flex",
		justifyContent: "flex-end",
	},
});

const indicatorStatus = stylex.create({
	queued: { backgroundColor: tokens["--bg-neutral"] },
	running: {},
	complete: {},
	error: {
		backgroundColor: tokens["--bg-error-primary"],
	},
});

const clamp = (value: number) => (Number.isFinite(value) ? Math.min(100, Math.max(0, value)) : 0);

/** Everything a status derives: badge, default action, and progress value and text. */
const statuses = {
	queued: {
		label: "Queued",
		hue: "neutral",
		icon: <IconClock aria-hidden size={12} />,
		action: "Remove",
		actionIcon: <IconTrash size="1em" aria-hidden />,
		value: () => 0,
		valueText: () => "Queued",
		display: () => "Waiting…",
	},
	running: {
		label: "Running",
		hue: "accent",
		icon: <Loader aria-hidden size="10px" />,
		action: "Stop",
		actionIcon: <IconCircleXFill size="1em" aria-hidden />,
		value: (value) => (value == null ? null : clamp(value)),
		valueText: (value) => (value === null ? "In progress" : `${value}% complete`),
		display: (value, formatted) => (value === null ? "In progress" : formatted),
	},
	complete: {
		label: "Complete",
		hue: "success",
		icon: <IconCheck aria-hidden size={12} />,
		action: "View output",
		actionIcon: <IconChevronRight size="1em" aria-hidden />,
		value: () => 100,
		valueText: () => "Complete",
		display: (_value, formatted) => formatted,
	},
	error: {
		label: "Failed",
		hue: "error",
		icon: <IconWarningFill aria-hidden size={12} />,
		action: "Retry",
		actionIcon: <IconArrowClockwise size="1em" aria-hidden />,
		value: (value) => (value == null ? 0 : clamp(value)),
		valueText: (value) => (value ? `Failed at ${value}%` : "Failed"),
		display: (value, formatted) => (value === 0 ? "Failed" : formatted),
	},
} satisfies Record<
	AsyncJobStatus,
	{
		label: string;
		hue: BadgeHue;
		icon: ReactNode;
		action: string;
		actionIcon: ReactNode;
		value: (value: number | null | undefined) => number | null;
		valueText: (value: number | null) => string;
		display: (value: number | null, formatted: string | null) => string | null;
	}
>;

const AsyncJobProgressContext = createContext<{
	status: AsyncJobStatus;
	titleId: string;
	setTitleId: (id: string | undefined) => void;
	value: number | null;
	valueText?: string;
} | null>(null);

function useAsyncJob(part: string) {
	const context = useContext(AsyncJobProgressContext);
	if (!context)
		throw new Error(`AsyncJobProgress.${part} must be used inside AsyncJobProgress.Root.`);
	return context;
}

export type AsyncJobProgressRootProps = ComponentProps<"section"> &
	BaseStyleProps & {
		status: AsyncJobStatus;
		value?: number | null;
		valueText?: string;
	};

export function Root({ status, value, valueText, ...props }: AsyncJobProgressRootProps) {
	const generatedTitleId = useId();
	const [titleId = generatedTitleId, setTitleId] = useState<string>();
	const context = { status, titleId, setTitleId, value: statuses[status].value(value), valueText };

	return (
		<AsyncJobProgressContext.Provider value={context}>
			<section {...rootProps(props, parts.root)} />
		</AsyncJobProgressContext.Provider>
	);
}

export const Header = styledPart("div", parts.header);
export const Heading = styledPart("div", parts.heading);

export function Title({
	level = 3,
	id,
	...props
}: ComponentProps<"h3"> & BaseStyleProps & { level?: AsyncJobHeadingLevel }) {
	const { titleId, setTitleId } = useAsyncJob("Title");
	// A caller-supplied id replaces the generated one that labels the progress bar.
	useLayoutEffect(() => {
		setTitleId(id);
		return () => setTitleId(undefined);
	}, [id, setTitleId]);

	return createElement(`h${level}`, { ...rootProps(props, parts.title), id: id ?? titleId });
}

export const Description = styledPart("p", parts.description);

export function Status(props: ComponentProps<"span"> & BaseStyleProps) {
	const { label, hue, icon } = statuses[useAsyncJob("Status").status];
	return (
		<span role="status" aria-atomic="true" {...rootProps(props, parts.status)}>
			<Badge hue={hue} startSlot={icon}>
				{label}
			</Badge>
		</span>
	);
}

export function Progress(
	props: Omit<
		ComponentProps<typeof ProgressComponent.Root>,
		"value" | "aria-labelledby" | "aria-valuetext" | keyof MarginProps
	>,
) {
	const { status, titleId, value, valueText } = useAsyncJob("Progress");
	const { valueText: getValueText, display } = statuses[status];

	return (
		<ProgressComponent.Root
			aria-labelledby={titleId}
			aria-valuetext={valueText ?? getValueText(value)}
			value={value}
			{...props}
		>
			<ProgressComponent.Value xstyle={parts.progressValue}>
				{(formatted) => valueText ?? display(value, formatted)}
			</ProgressComponent.Value>
			<ProgressComponent.Track>
				<ProgressComponent.Indicator xstyle={indicatorStatus[status]} />
			</ProgressComponent.Track>
		</ProgressComponent.Root>
	);
}

export const Actions = styledPart("div", parts.actions);

export function ActionButton({
	children,
	variant = "ghost",
	size = "xs",
	...props
}: ComponentProps<typeof Button>) {
	const { action, actionIcon } = statuses[useAsyncJob("ActionButton").status];
	return (
		<Button me={-1} variant={variant} size={size} endSlot={actionIcon} {...props}>
			{children ?? action}
		</Button>
	);
}

export const AsyncJobProgress = {
	Root,
	Header,
	Heading,
	Title,
	Description,
	Status,
	Progress,
	Actions,
	ActionButton,
} as const;
