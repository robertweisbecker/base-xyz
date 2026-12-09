import type { Meta, StoryObj } from "@storybook/react-vite";
import {
	IconArrowClockwise,
	IconBrowserPointer,
	IconCircleXFill,
	IconCopy,
	IconTrash,
} from "fyicons";
import { useCallback, useState, useSyncExternalStore } from "react";
import { Avatar } from "@/components/avatar/avatar";
import { Badge } from "@/components/badge/badge";
import { Button } from "@/components/button";
import { Code } from "@/components/code/code";
import { Icon } from "@/components/icons";
import { Stack } from "@/components/layout/layout";
import { Loader } from "@/components/loader";
import { Specimen, Specimens } from "@/components/storybook/specimen";
import { Text } from "@/components/text/text";
import {
	DataTable,
	type DataTableColumnDef,
	type DataTableFilter,
	type DataTableProps,
	type DataTableRow,
	type DataTableToolbarControls,
} from "./data-table";

type Deployment = {
	id: string;
	environment: "Production" | "Preview" | "Staging";
	owner: string;
	status: "Deployed" | "Building" | "Failed";
	updated: string;
	url: string;
};

const deployments: Deployment[] = (
	[
		["dep_3gt9m", "Production", "Maya Chen", "Deployed", "2 minutes ago", "app.example.com"],
		["dep_8b21x", "Preview", "Ari Patel", "Building", "12 minutes ago", "feature-auth.example.com"],
		["dep_4yf72", "Staging", "Sam Rivera", "Failed", "24 minutes ago", "staging.example.com"],
		["dep_9km30", "Preview", "Noah Kim", "Deployed", "41 minutes ago", "checkout-copy.example.com"],
		["dep_1rx64", "Production", "Iris Wu", "Deployed", "1 minute ago", "docs.example.com"],
	] as const
).map(([id, environment, owner, status, updated, url]) => ({
	id,
	environment,
	owner,
	status,
	updated,
	url,
}));

const statusBadges = {
	Failed: { hue: "error", variant: undefined, icon: <IconCircleXFill size="1em" aria-hidden /> },
	Building: { hue: "accent", variant: "elevated", icon: <Loader /> },
	Deployed: { hue: "success", variant: undefined, icon: <Icon.Dot aria-hidden /> },
} as const;

const columns: Array<DataTableColumnDef<Deployment>> = [
	{
		accessorKey: "url",
		header: "URL",
		cell: ({ row }) => (
			<Text render={<span />} size="2" fontWeight="medium">
				{row.original.url}
			</Text>
		),
	},
	{
		accessorKey: "status",
		header: "Status",
		cell: ({ row }) => {
			const { hue, variant, icon } = statusBadges[row.original.status];
			return (
				<Badge hue={hue} variant={variant} startSlot={icon}>
					{row.original.status}
				</Badge>
			);
		},
	},
	{
		accessorKey: "environment",
		header: "Environment",
		cell: ({ row }) => (
			<Text size="2" render={<span />} wrap="truncate">
				{row.original.environment}
			</Text>
		),
	},
	{
		accessorKey: "owner",
		header: "Owner",
		cell: ({ row }) => (
			<Stack gap={2} align="center" orientation="horizontal" wrap="nowrap">
				<Avatar name={row.original.owner} size={5} />
				<Text size="2" color="muted" render={<span />} wrap="truncate">
					{row.original.owner}
				</Text>
			</Stack>
		),
	},
	{
		accessorKey: "updated",
		header: "Updated",
		enableHiding: true,
		numeric: true,
		cell: ({ row }) => (
			<Text size="1" color="muted" render={<span />} wrap="truncate">
				{row.original.updated}
			</Text>
		),
	},
];

const filters: DataTableFilter[] = [
	{
		columnId: "status",
		label: "Status",
		options: ["Deployed", "Building", "Failed"].map((value) => ({ label: value, value })),
	},
	{
		columnId: "environment",
		label: "Environment",
		options: ["Production", "Preview", "Staging"].map((value) => ({ label: value, value })),
	},
];

const meta = {
	title: "Components/Data table",
	component: DataTable,
	args: {
		filterColumnId: "url",
		filterPlaceholder: "Search by URL…",
		rowSelection: true,
	},
	argTypes: {
		emptyLabel: { control: "text" },
		filterColumnId: { control: "select", options: ["url", "owner", "environment", "status"] },
		filterPlaceholder: { control: "text" },
	},
	parameters: {
		controls: { include: ["emptyLabel", "filterColumnId", "filterPlaceholder", "rowSelection"] },
	},
} satisfies Meta<typeof DataTable>;

export default meta;
type Story = StoryObj;

export const Playground: Story = {
	render: (args: Partial<DataTableProps<Deployment>>) => <DeploymentTable {...args} />,
};

type ActionIdentityRow = { id: string; name: string };
const actionIdentityLabels = {
	archive: "Archive record",
	copy: "Copy record",
	delete: "Delete record",
	view: "View record",
} as const;
type ActionIdentityId = keyof typeof actionIdentityLabels;
/** Module-level so re-renders keep column definitions (and open row-action menus) stable. */
const actionIdentityColumns: Array<DataTableColumnDef<ActionIdentityRow>> = [
	{ accessorKey: "name", header: "Name" },
];
const actionIdentityData: ActionIdentityRow[] = [{ id: "row-1", name: "First record" }];
const getRowId = (row: { id: string }) => row.id;
type ActionIdentityState = {
	actionOrder: ActionIdentityId[];
	disabledAction: ActionIdentityId | null;
};

/** An external store so action changes re-render the table while a row action menu stays open. */
function createActionIdentityStore() {
	let state: ActionIdentityState = {
		actionOrder: ["view", "archive", "delete"],
		disabledAction: null,
	};
	const listeners = new Set<() => void>();
	return {
		getSnapshot: () => state,
		setState(nextState: Partial<ActionIdentityState>) {
			state = { ...state, ...nextState };
			for (const listener of listeners) listener();
		},
		subscribe(listener: () => void) {
			listeners.add(listener);
			return () => listeners.delete(listener);
		},
	};
}

function ActionIdentityFixture() {
	const [store] = useState(createActionIdentityStore);
	const { actionOrder } = useSyncExternalStore(
		store.subscribe,
		store.getSnapshot,
		store.getSnapshot,
	);
	const [selectedAction, setSelectedAction] = useState<string | null>(null);
	const getRowActions = useCallback(
		(row: DataTableRow<ActionIdentityRow>) =>
			store.getSnapshot().actionOrder.map((id) => ({
				id,
				label: actionIdentityLabels[id],
				disabled: store.getSnapshot().disabledAction === id,
				onSelect: () => setSelectedAction(`${id}:${row.original.id}`),
			})),
		[store],
	);
	const setOrder = (order: ActionIdentityId[]) => {
		setSelectedAction(null);
		store.setState({ actionOrder: order });
	};
	const controls: Array<[string, () => void]> = [
		["Reorder actions", () => setOrder(["archive", "delete", "view"])],
		[
			"Insert action",
			() => {
				if (!actionOrder.includes("copy")) setOrder(["view", "archive", "copy", "delete"]);
			},
		],
		["Remove action", () => setOrder(actionOrder.filter((id) => id !== "copy"))],
		["Disable delete action", () => store.setState({ disabledAction: "delete" })],
	];

	return (
		<Stack gap={3} data-testid="data-table-action-identity-fixture">
			<Stack gap={2} orientation="horizontal" wrap="wrap">
				{controls.map(([label, onClick]) => (
					<Button
						key={label}
						onClick={(event) => {
							event.stopPropagation();
							onClick();
						}}
					>
						{label}
					</Button>
				))}
			</Stack>
			<DataTable
				columns={actionIdentityColumns}
				data={actionIdentityData}
				getRowActions={getRowActions}
				getRowId={getRowId}
			/>
			<Text role="status">{selectedAction ?? "No action selected"}</Text>
		</Stack>
	);
}

function ToolbarCompositionFixture() {
	const [status, setStatus] = useState("No toolbar action yet");
	const renderToolbar = (controls: DataTableToolbarControls) => {
		const filter = (columnId: string) =>
			controls.filters.find((item) => item.columnId === columnId)?.control;
		return (
			<>
				{controls.search}
				{filter("environment")}
				<Button
					data-testid="data-table-toolbar-custom-action"
					onClick={() => setStatus("Refreshed deployments")}
				>
					Refresh data
				</Button>
				{filter("status")}
				{controls.columnVisibility}
				{controls.endSlot}
			</>
		);
	};

	return (
		<Stack gap={3} data-testid="data-table-toolbar-composition-fixture">
			<DeploymentTable
				filterColumnId="url"
				filterPlaceholder="Search by URL…"
				renderToolbar={renderToolbar}
			/>
			<Text role="status">{status}</Text>
		</Stack>
	);
}

export const ActionIdentity: Story = {
	parameters: { controls: { disable: true } },
	render: () => (
		<Specimens>
			<Specimen label="Row actions keep identity and focus while actions change" fill>
				<ActionIdentityFixture />
			</Specimen>
		</Specimens>
	),
};

export const ToolbarComposition: Story = {
	parameters: { controls: { disable: true } },
	render: () => (
		<Specimens>
			<Specimen label="Reordered toolbar controls with custom content" fill>
				<ToolbarCompositionFixture />
			</Specimen>
		</Specimens>
	),
};

function DeploymentTable(args: Partial<DataTableProps<Deployment>>) {
	return (
		<DataTable
			{...args}
			columns={columns}
			data={deployments}
			filters={filters}
			getRowId={getRowId}
			initialColumnVisibility={args.initialColumnVisibility ?? { updated: true }}
			renderExpandedRow={(row) => (
				<Text size="2" color="muted">
					Deployment <Code>{row.original.id}</Code> was last updated by {row.original.owner} on{" "}
					{row.original.environment} ({row.original.url}).
				</Text>
			)}
			getRowActions={(row) => [
				{ id: "view", label: "View deployment", icon: <IconBrowserPointer size="1em" /> },
				{
					id: "copy-id",
					label: "Copy deployment ID",
					icon: <IconCopy size="1em" />,
					onSelect: () => navigator.clipboard?.writeText(row.original.id),
				},
				{
					id: "redeploy",
					label: "Redeploy",
					icon: <IconArrowClockwise size="1em" />,
					disabled: row.original.status === "Building",
				},
				{
					id: "delete",
					label: "Delete deployment",
					icon: <IconTrash size="1em" />,
					variant: "danger",
				},
			]}
		/>
	);
}
