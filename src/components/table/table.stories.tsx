import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState, type ReactNode } from "react";
import { Icon, IconButton } from "@/components";
import { Badge } from "@/components/badge/badge";
import { Specimen, Specimens } from "@/components/storybook/specimen";
import { Text } from "@/components/text/text";
import { VisuallyHidden } from "@/components/visually-hidden/visually-hidden";
import { Table } from "./table";

type ExampleProps = {
	caption?: ReactNode;
	checked?: boolean;
	empty?: boolean;
	groupedHeaders?: boolean;
	numeric?: boolean;
	showFooter?: boolean;
};

type PlaygroundArgs = {
	_caption: string;
	_checked: boolean;
	_empty: boolean;
	_numeric: boolean;
	_showFooter: boolean;
};

const meta = {
	title: "Components/Table",
	args: {
		_caption: "Deployments",
		_checked: false,
		_empty: false,
		_numeric: false,
		_showFooter: true,
	},
} satisfies Meta<PlaygroundArgs>;

export default meta;
type Story = StoryObj<PlaygroundArgs>;

export const Playground: Story = {
	render: ({ _caption, _checked, _empty, _numeric, _showFooter }) => (
		<ExampleTable
			key={String(_checked)}
			caption={<VisuallyHidden>{_caption}</VisuallyHidden>}
			checked={_checked}
			empty={_empty}
			numeric={_numeric}
			showFooter={_showFooter}
		/>
	),
};

const states: [string, ExampleProps][] = [
	["Normal rows", {}],
	["One checked row", { checked: true }],
	["Empty table", { empty: true }],
	[
		"Visible rich caption",
		{
			caption: (
				<Text render={<span />} size="1" color="muted">
					Deployment destinations
				</Text>
			),
		},
	],
	["Grouped headers", { groupedHeaders: true }],
	["Semantic footer", { showFooter: true }],
];

export const States: Story = {
	parameters: { controls: { disable: true } },
	render: () => (
		<Specimens>
			{states.map(([label, props]) => (
				<Specimen key={label} label={label} fill>
					<ExampleTable caption={<VisuallyHidden>{label}</VisuallyHidden>} {...props} />
				</Specimen>
			))}
		</Specimens>
	),
};

const wideColumns = ["URL", "Status", "Environment", "Branch", "Owner", "Region"];
const wideRows = [
	["app.example.com", "Ready", "Production", "main", "Maya Chen", "Washington, D.C., USA"],
	[
		"feature-auth.example.com",
		"Building",
		"Preview",
		"feature/authentication",
		"Ari Patel",
		"Frankfurt, Germany",
	],
];

export const Overflow: Story = {
	parameters: { controls: { disable: true } },
	render: () => (
		<Specimens>
			<Specimen label="With horizontal scrolling" fill>
				<Table.Root style={{ maxWidth: "42rem" }}>
					<Table.Container>
						<Table.Content
							caption={
								<VisuallyHidden>Recent deployments with horizontal scrolling</VisuallyHidden>
							}
							style={{ minWidth: "64rem" }}
						>
							<Table.Header>
								<Table.Row>
									{wideColumns.map((column) => (
										<Table.HeaderCell key={column}>{column}</Table.HeaderCell>
									))}
									<Table.HeaderCell numeric>Updated</Table.HeaderCell>
								</Table.Row>
							</Table.Header>
							<Table.Body>
								{wideRows.map((row) => (
									<Table.Row key={row[0]}>
										{row.map((cell) => (
											<Table.Cell key={cell}>{cell}</Table.Cell>
										))}
										<Table.Cell numeric>2 minutes ago</Table.Cell>
									</Table.Row>
								))}
							</Table.Body>
						</Table.Content>
					</Table.Container>
				</Table.Root>
			</Specimen>
		</Specimens>
	),
};

const rows = [
	{ id: "app", url: "app.example.com", status: "Ready" },
	{ id: "preview", url: "preview.example.com", status: "Building" },
];

function ExampleTable({
	caption,
	checked = false,
	empty = false,
	groupedHeaders = false,
	numeric = false,
	showFooter = false,
}: ExampleProps) {
	const [checkedRows, setCheckedRows] = useState<string[]>(checked ? ["app"] : []);
	const displayedRows = empty ? [] : rows;
	const allChecked =
		displayedRows.length > 0 && displayedRows.every((row) => checkedRows.includes(row.id));
	const selectAll = (
		<Table.HeaderCheckbox
			rowSpan={groupedHeaders ? 2 : undefined}
			checked={allChecked}
			disabled={displayedRows.length === 0}
			indeterminate={!allChecked && displayedRows.some((row) => checkedRows.includes(row.id))}
			label="Select all deployments"
			onCheckedChange={(next) => setCheckedRows(next ? displayedRows.map((row) => row.id) : [])}
		/>
	);

	return (
		<Table.Root>
			<Table.Container>
				<Table.Content caption={caption}>
					<Table.Header>
						{groupedHeaders ? (
							<>
								<Table.Row>
									{selectAll}
									<Table.HeaderCell colSpan={2} scope="colgroup">
										Deployment details
									</Table.HeaderCell>
									<Table.HeaderAction rowSpan={2}>Row actions</Table.HeaderAction>
								</Table.Row>
								<Table.Row>
									<Table.HeaderCell>URL</Table.HeaderCell>
									<Table.HeaderCell numeric={numeric}>Status</Table.HeaderCell>
								</Table.Row>
							</>
						) : (
							<Table.Row>
								{selectAll}
								<Table.HeaderCell>Name</Table.HeaderCell>
								<Table.HeaderCell numeric={numeric}>Status</Table.HeaderCell>
								<Table.HeaderAction>
									<VisuallyHidden>Row actions</VisuallyHidden>
								</Table.HeaderAction>
							</Table.Row>
						)}
					</Table.Header>
					<Table.Body>
						{displayedRows.length === 0 ? (
							<Table.Empty colSpan={4}>No deployments.</Table.Empty>
						) : null}
						{displayedRows.map((row) => (
							<Table.Row key={row.id} checked={checkedRows.includes(row.id)}>
								<Table.CellCheckbox
									checked={checkedRows.includes(row.id)}
									label={`Select ${row.url}`}
									onCheckedChange={(next) =>
										setCheckedRows((current) =>
											next ? [...current, row.id] : current.filter((id) => id !== row.id),
										)
									}
								/>
								<Table.Cell>{row.url}</Table.Cell>
								<Table.Cell numeric={numeric}>
									<Badge variant="subtle" hue={row.status === "Ready" ? "accent" : "neutral"}>
										{row.status}
									</Badge>
								</Table.Cell>
								<Table.CellAction>
									<IconButton
										icon={<Icon.More aria-hidden />}
										label={`Open actions for ${row.url}`}
										tooltip={false}
										variant="ghost"
									/>
								</Table.CellAction>
							</Table.Row>
						))}
					</Table.Body>
					{showFooter ? (
						<Table.Footer>
							<Table.Row>
								<Table.Cell colSpan={4}>{`${displayedRows.length} deployments`}</Table.Cell>
							</Table.Row>
						</Table.Footer>
					) : null}
				</Table.Content>
			</Table.Container>
		</Table.Root>
	);
}
