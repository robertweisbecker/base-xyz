import {
	Avatar,
	Badge,
	Button,
	DataTable,
	Stack,
	Table,
	Text,
	VisuallyHidden,
	type DataTableColumnDef,
	type DataTableFilter,
} from "@/components";
import { ExperimentPage, ExperimentSection } from "./experiments-layout";

type Deployment = {
	environment: "Preview" | "Production" | "Staging";
	id: string;
	owner: string;
	status: "Building" | "Deployed" | "Failed";
	updated: string;
	url: string;
};

const deployments: Deployment[] = [
	{
		environment: "Production",
		id: "dep_3gt9m",
		owner: "Maya Chen",
		status: "Deployed",
		updated: "2 min ago",
		url: "app.example.com",
	},
	{
		environment: "Preview",
		id: "dep_8b21x",
		owner: "Ari Patel",
		status: "Building",
		updated: "12 min ago",
		url: "feature-auth.example.com",
	},
	{
		environment: "Staging",
		id: "dep_4yf72",
		owner: "Sam Rivera",
		status: "Failed",
		updated: "24 min ago",
		url: "staging.example.com",
	},
	{
		environment: "Preview",
		id: "dep_9km30",
		owner: "Noah Kim",
		status: "Deployed",
		updated: "41 min ago",
		url: "checkout-copy.example.com",
	},
];

const statusHues = {
	Building: "warning",
	Deployed: "success",
	Failed: "error",
} as const satisfies Record<Deployment["status"], string>;

const columns: Array<DataTableColumnDef<Deployment>> = [
	{
		accessorKey: "url",
		header: "URL",
		cell: ({ row }) => (
			<Text render={<span />} fontWeight="medium" size="2">
				{row.original.url}
			</Text>
		),
	},
	{
		accessorKey: "status",
		header: "Status",
		cell: ({ row }) => (
			<Badge hue={statusHues[row.original.status]} size="sm" variant="subtle">
				{row.original.status}
			</Badge>
		),
	},
	{
		accessorKey: "environment",
		header: "Environment",
	},
	{
		accessorKey: "owner",
		header: "Owner",
		cell: ({ row }) => (
			<Stack align="center" gap={2} orientation="horizontal" wrap="nowrap">
				<Avatar name={row.original.owner} size={5} />
				<Text color="muted" render={<span />} size="2">
					{row.original.owner}
				</Text>
			</Stack>
		),
	},
	{
		accessorKey: "updated",
		header: "Updated",
		numeric: true,
		cell: ({ row }) => (
			<Text color="muted" render={<span />} size="1">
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

const builds = [
	["8bc21ea", "codex/experiment-routes", "accent", "Running", "1m 42s"],
	["3gt9m11", "main", "neutral", "Queued", "—"],
] as const;

export function TablesPage() {
	return (
		<ExperimentPage
			description="Semantic and stateful tables exercised with realistic deployment data, filters, selection, and overflow."
			title="Tables"
		>
			<ExperimentSection
				description="The stateful table combines filtering, sorting, selection, column controls, and row actions."
				title="Recent deployments"
			>
				<DataTable
					columns={columns}
					data={deployments}
					filterColumnId="url"
					filterPlaceholder="Search deployment URLs…"
					filters={filters}
					getRowActions={(row) => [
						{ id: "view", label: "View deployment" },
						{ id: "redeploy", label: "Redeploy", disabled: row.original.status === "Building" },
						{ id: "delete", label: "Delete deployment", variant: "danger" },
					]}
					getRowId={(deployment) => deployment.id}
					rowSelection
					showExpandColumn={false}
					toolbarEndSlot={<Button>Create deployment</Button>}
				/>
			</ExperimentSection>

			<ExperimentSection
				description="The presentation-only table keeps native table structure when the application already owns the data state."
				title="Build queue"
			>
				<Table.Root>
					<Table.Container>
						<Table.Content caption={<VisuallyHidden>Queued and active builds</VisuallyHidden>}>
							<Table.Header>
								<Table.Row>
									<Table.HeaderCell>Commit</Table.HeaderCell>
									<Table.HeaderCell>Branch</Table.HeaderCell>
									<Table.HeaderCell>Status</Table.HeaderCell>
									<Table.HeaderCell numeric>Duration</Table.HeaderCell>
								</Table.Row>
							</Table.Header>
							<Table.Body>
								{builds.map(([commit, branch, hue, status, duration]) => (
									<Table.Row key={commit}>
										<Table.Cell>{commit}</Table.Cell>
										<Table.Cell>{branch}</Table.Cell>
										<Table.Cell>
											<Badge hue={hue} variant="subtle">
												{status}
											</Badge>
										</Table.Cell>
										<Table.Cell numeric>{duration}</Table.Cell>
									</Table.Row>
								))}
							</Table.Body>
						</Table.Content>
					</Table.Container>
				</Table.Root>
			</ExperimentSection>
		</ExperimentPage>
	);
}
