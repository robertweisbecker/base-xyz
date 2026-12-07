import { IconChecklistChecked, IconClock, IconError } from "fyicons";
import * as stylex from "@stylexjs/stylex";
import { createContext, type ComponentProps, type ReactNode, useContext } from "react";
import { Badge, Icon, Loader } from "@/components";
import type { BadgeHue, BadgeProps } from "@/components";
import { fontWeightStyles, textStyles } from "@/components/text/text.stylex";
import { rootProps, type BaseStyleProps } from "@/styles/props/base";
import { tokens } from "@/theme/tokens.stylex";
import { styledPart, type PartProps } from "../styled-part";

export type WorkflowProgressStatus = "queued" | "running" | "complete" | "approval" | "error";

const parts = stylex.create({
	timeline: {
		margin: 0,
		padding: 0,
		listStyle: "none",
		display: "flex",
		flexDirection: "column",
		maxWidth: "42rem",
	},
	item: {
		gap: tokens["--space-3"],
		display: "grid",
		gridTemplateColumns: `${tokens["--space-6"]} minmax(0, 1fr)`,
		paddingBlockEnd: tokens["--space-5"],
		position: "relative",
		"::before": {
			backgroundColor: tokens["--border"],
			content: '""',
			display: {
				default: "block",
				":last-child": "none",
			},
			insetBlockStart: tokens["--space-6"],
			insetInlineStart: "0.71875rem",
			position: "absolute",
			height: `calc(100% - ${tokens["--space-5"]})`,
			width: "1px",
		},
	},
	marker: {
		borderRadius: tokens["--radius-full"],
		alignItems: "center",
		display: "flex",
		justifyContent: "center",
		position: "relative",
		zIndex: 1,
		height: tokens["--space-6"],
		width: tokens["--space-6"],
	},
	content: {
		gap: tokens["--space-3"],
		display: "flex",
		flexDirection: "column",
		paddingBlockStart: "0.125rem",
		minWidth: 0,
	},
	header: {
		alignItems: "flex-start",
		columnGap: tokens["--space-4"],
		display: "grid",
		gridTemplateColumns: "minmax(0, 1fr) auto",
		rowGap: tokens["--space-1"],
	},
	title: {
		gridColumn: "1",
		gridRow: "1",
		minWidth: 0,
	},
	description: {
		gridColumn: "1",
		gridRow: "2",
		color: tokens["--fg-muted"],
		minWidth: 0,
	},
	metadata: {
		gap: tokens["--space-2"],
		gridColumn: "2",
		alignItems: "center",
		alignSelf: "start",
		display: "flex",
		gridRowEnd: "span 2",
		gridRowStart: "1",
	},
	meta: {
		color: tokens["--fg-muted"],
		fontVariantNumeric: "tabular-nums",
	},
});

const markerStatus = stylex.create({
	queued: { backgroundColor: tokens["--surface-subtle"], color: tokens["--fg-muted"] },
	running: { backgroundColor: tokens["--bg-neutral"], color: tokens["--color-white"] },
	complete: { backgroundColor: tokens["--surface-subtle"], color: tokens["--fg"] },
	approval: { backgroundColor: tokens["--bg-accent"], color: tokens["--bg-primary"] },
	error: { backgroundColor: tokens["--bg-error"], color: tokens["--bg-error-primary"] },
});

const statuses = {
	queued: { label: "Queued", hue: "neutral", icon: <Icon.Dot aria-hidden /> },
	running: { label: "Running", hue: "accent", icon: <Loader aria-hidden /> },
	complete: {
		label: "Complete",
		hue: "success",
		icon: <IconChecklistChecked size="1em" aria-hidden />,
	},
	approval: { label: "Needs approval", hue: "warning", icon: <IconClock size="1em" aria-hidden /> },
	error: { label: "Failed", hue: "error", icon: <IconError size="1em" aria-hidden /> },
} satisfies Record<WorkflowProgressStatus, { label: string; hue: BadgeHue; icon: ReactNode }>;

const ItemStatusContext = createContext<WorkflowProgressStatus | null>(null);

function useItemStatus(part: string) {
	const status = useContext(ItemStatusContext);
	if (!status)
		throw new Error(`WorkflowProgress.${part} must be used inside WorkflowProgress.Item.`);
	return status;
}

export function Root({
	"aria-label": ariaLabel = "Workflow progress",
	...props
}: ComponentProps<"ol"> & BaseStyleProps) {
	return <ol aria-label={ariaLabel} {...rootProps(props, parts.timeline)} />;
}

export function Item({
	status,
	...props
}: ComponentProps<"li"> & BaseStyleProps & { status: WorkflowProgressStatus }) {
	return (
		<ItemStatusContext.Provider value={status}>
			<li {...rootProps(props, parts.item)} />
		</ItemStatusContext.Provider>
	);
}

export function Marker(props: PartProps<"div">) {
	const status = useItemStatus("Marker");
	return (
		<div aria-hidden {...rootProps(props, parts.marker, markerStatus[status])}>
			{statuses[status].icon}
		</div>
	);
}

export type WorkflowProgressTitleProps = PartProps<"div">;

export const Content = styledPart("div", parts.content);
export const Header = styledPart("div", parts.header);
export const Title = styledPart("div", textStyles.body, fontWeightStyles.semibold, parts.title);
export const Description = styledPart("div", textStyles.body, parts.description);
export const Metadata = styledPart("div", parts.metadata);
export const Meta = styledPart("span", textStyles.supporting, parts.meta);

export function Status({
	children,
	icon,
	size = "sm",
	startSlot,
	...props
}: Omit<BadgeProps, "children" | "endSlot" | "label" | "startSlot"> & {
	children?: ReactNode;
	endSlot?: ReactNode;
	icon?: ReactNode;
	startSlot?: ReactNode;
}) {
	const { label, hue } = statuses[useItemStatus("Status")];
	return (
		<Badge hue={hue} size={size} startSlot={startSlot ?? icon} {...props}>
			{children ?? label}
		</Badge>
	);
}

export const WorkflowProgress = {
	Root,
	Item,
	Marker,
	Content,
	Header,
	Title,
	Description,
	Metadata,
	Meta,
	Status,
} as const;
