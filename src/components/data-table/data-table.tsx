import * as stylex from "@stylexjs/stylex";
import {
	columnFilteringFeature,
	columnVisibilityFeature,
	createExpandedRowModel,
	createFilteredRowModel,
	createSortedRowModel,
	filterFn_includesString,
	flexRender,
	globalFilteringFeature,
	metaHelper,
	rowExpandingFeature,
	rowSelectionFeature,
	rowSortingFeature,
	sortFn_alphanumeric,
	sortFn_text,
	tableFeatures,
	useTable,
	type Column,
	type ColumnDef,
	type ColumnVisibilityState,
	type ExpandedState,
	type Header,
	type Row,
	type RowData,
	type RowSelectionState,
	type SortingState,
	type Table as TableInstance,
} from "@tanstack/react-table";
import {
	IconArrowDownArrowUp,
	IconChevronDown,
	IconChevronRight,
	IconRowCollapse,
	IconRowExpand,
	IconSearch,
	IconSliders,
	IconSortDown,
	IconSortUp,
} from "fyicons";
import { useMemo, useState, type ComponentProps, type ReactNode } from "react";
import { Badge } from "@/components/badge/badge";
import { Button, IconButton } from "@/components/button/button";
import { Icon } from "@/components/icons";
import { InputGroup } from "@/components/input-group/input-group";
import { Menu } from "@/components/menu/menu";
import { Table } from "@/components/table/table";
import { typescaleStyles } from "@/components/text/text.stylex";
import { Toggle } from "@/components/toggle/toggle";
import { VisuallyHidden } from "@/components/visually-hidden/visually-hidden";
import type { RootStyleProps } from "@/styles/props/base";
import { tokens } from "@/theme/tokens.stylex";

type DataTableColumnMeta = {
	/** Internal selection/action columns render as Table checkbox and action cells. */
	role?: "selection" | "action";
	numeric?: boolean;
};

const dataTableFeatures = tableFeatures({
	columnFilteringFeature,
	columnMeta: metaHelper<DataTableColumnMeta>(),
	columnVisibilityFeature,
	globalFilteringFeature,
	rowExpandingFeature,
	rowSelectionFeature,
	rowSortingFeature,
	expandedRowModel: createExpandedRowModel(),
	filterFns: { includesString: filterFn_includesString },
	filteredRowModel: createFilteredRowModel(),
	sortFns: { alphanumeric: sortFn_alphanumeric, text: sortFn_text },
	sortedRowModel: createSortedRowModel(),
});

type Features = typeof dataTableFeatures;
type DataTableInstance<TData extends RowData> = TableInstance<Features, TData>;

export type DataTableColumnDef<TData extends RowData, TValue = unknown> = ColumnDef<
	Features,
	TData,
	TValue
> & {
	/** End-aligns header and body cells and applies tabular numbers. */
	numeric?: boolean;
};
export type DataTableRow<TData extends RowData> = Row<Features, TData>;
export type DataTableColumn<TData extends RowData> = Column<Features, TData, unknown>;

export type DataTableRowAction<TData extends RowData> = {
	/** Stable semantic identity, unique among the actions returned for one row. */
	id: string;
	label: ReactNode;
	icon?: ReactNode;
	disabled?: boolean;
	variant?: "default" | "danger";
	onSelect?: (row: DataTableRow<TData>) => void;
};

export type DataTableFilterOption = { label: ReactNode; value: string };

export type DataTableFilter = {
	columnId: string;
	label: ReactNode;
	options: DataTableFilterOption[];
};

export type DataTableToolbarControls = {
	/** The already-wired column visibility control. */
	columnVisibility: ReactNode;
	/** The already-wired global or column-specific search control. */
	search: ReactNode;
	/** Filter controls in their configured order, addressable by `columnId`. */
	filters: ReadonlyArray<{ columnId: string; control: ReactNode }>;
	/** The configured `toolbarEndSlot`, when one was provided. */
	endSlot: ReactNode;
};

export type DataTableProps<TData extends RowData, TValue = unknown> = Omit<
	ComponentProps<"div">,
	"children" | keyof RootStyleProps
> &
	RootStyleProps & {
		columns: Array<DataTableColumnDef<TData, TValue>>;
		data: TData[];
		emptyLabel?: ReactNode;
		filterColumnId?: string;
		filters?: DataTableFilter[];
		filterPlaceholder?: string;
		getColumnLabel?: (column: DataTableColumn<TData>) => ReactNode;
		getRowActions?: (row: DataTableRow<TData>) => Array<DataTableRowAction<TData>>;
		getRowCanExpand?: (row: DataTableRow<TData>) => boolean;
		getRowId?: (originalRow: TData, index: number, parent?: DataTableRow<TData>) => string;
		initialColumnVisibility?: ColumnVisibilityState;
		renderExpandedRow?: (row: DataTableRow<TData>) => ReactNode;
		/** Reorders or supplements the already-wired toolbar controls. */
		renderToolbar?: (controls: DataTableToolbarControls) => ReactNode;
		rowSelection?: boolean;
		showExpandColumn?: boolean;
		toolbarEndSlot?: ReactNode;
	};

/** Column filter values are written only by this table: search text or selected option values. */
type FilterValue = string | string[] | undefined;

function selectedValues<TData extends RowData>(column: DataTableColumn<TData>): string[] {
	const value = column.getFilterValue();
	return Array.isArray(value)
		? value.filter((item): item is string => typeof item === "string")
		: [];
}

function matchesFilter<TData extends RowData>(
	row: DataTableRow<TData>,
	columnId: string,
	filterValue: FilterValue,
) {
	const rowValue = row.getValue(columnId);
	if (typeof filterValue === "string") {
		return String(rowValue).toLocaleLowerCase().includes(filterValue.toLocaleLowerCase());
	}
	if (!filterValue?.length) return true;
	const rowValues = Array.isArray(rowValue) ? rowValue : [rowValue];
	return rowValues.some((item) => filterValue.includes(String(item)));
}

function defaultColumnLabel<TData extends RowData>(column: DataTableColumn<TData>) {
	return typeof column.columnDef.header === "string" ? column.columnDef.header : column.id;
}

const internalColumn = { enableHiding: false, enableSorting: false } as const;

function useColumns<TData extends RowData, TValue>(
	columns: Array<DataTableColumnDef<TData, TValue>>,
	{
		filterColumnId,
		filters,
		getRowActions,
		rowSelection,
		expandColumn,
	}: Pick<DataTableProps<TData>, "filterColumnId" | "filters" | "getRowActions"> & {
		rowSelection: boolean;
		expandColumn: boolean;
	},
) {
	// Cell renderers are component types for flexRender, so stable definitions keep open row
	// action menus and their focus mounted across renders.
	return useMemo(() => {
		const filteredIds = new Set([
			filterColumnId,
			...(filters ?? []).map((filter) => filter.columnId),
		]);
		const selection: Array<DataTableColumnDef<TData>> = rowSelection
			? [{ ...internalColumn, id: "__select", meta: { role: "selection" } }]
			: [];
		const expand: Array<DataTableColumnDef<TData>> = expandColumn
			? [
					{
						...internalColumn,
						id: "__expand",
						meta: { role: "action" },
						header: ExpandAll,
						cell: ExpandRow,
					},
				]
			: [];
		const actions: Array<DataTableColumnDef<TData>> = getRowActions
			? [
					{
						...internalColumn,
						id: "__actions",
						meta: { role: "action" },
						header: () => <VisuallyHidden>Row actions</VisuallyHidden>,
						cell: ({ row }) => <RowActions row={row} actions={getRowActions(row)} />,
					},
				]
			: [];
		// SAFETY: TanStack's column definition is invariant in TValue, while this table preserves each definition unchanged.
		const userColumns = (columns as Array<DataTableColumnDef<TData>>).map((column) => {
			const id = column.id || ("accessorKey" in column ? String(column.accessorKey) : undefined);
			const next = {
				...column,
				meta: column.numeric == null ? column.meta : { ...column.meta, numeric: column.numeric },
			};
			return id && filteredIds.has(id) && next.filterFn == null
				? { ...next, filterFn: matchesFilter }
				: next;
		});
		return [...selection, ...expand, ...userColumns, ...actions];
	}, [columns, filterColumnId, filters, getRowActions, rowSelection, expandColumn]);
}

function ExpandAll<TData extends RowData>({ table }: { table: DataTableInstance<TData> }) {
	const allExpanded = table.getIsAllRowsExpanded();
	return (
		<Toggle
			variant="plain"
			size="xs"
			pressed={allExpanded}
			disabled={!table.getCanSomeRowsExpand()}
			label={allExpanded ? "Collapse all" : "Expand all"}
			onPressedChange={table.getToggleAllRowsExpandedHandler()}
			icon={<IconRowExpand size="1em" aria-hidden />}
			pressedIcon={<IconRowCollapse size="1em" aria-hidden />}
		/>
	);
}

function ExpandRow<TData extends RowData>({ row }: { row: DataTableRow<TData> }) {
	if (!row.getCanExpand()) return null;
	const label = row.getIsExpanded() ? "Collapse" : "Expand";
	return (
		<Toggle
			variant="plain"
			size="xs"
			pressed={row.getIsExpanded()}
			aria-label={`${label} row ${row.index + 1}`}
			label={label}
			onPressedChange={row.getToggleExpandedHandler()}
			icon={<IconChevronRight size="1em" aria-hidden />}
			pressedIcon={<IconChevronDown size="1em" aria-hidden />}
		/>
	);
}

function RowActions<TData extends RowData>({
	row,
	actions,
}: {
	row: DataTableRow<TData>;
	actions: Array<DataTableRowAction<TData>>;
}) {
	if (actions.length === 0) return null;

	return (
		<Menu.Root>
			<Menu.Trigger
				render={
					<IconButton
						icon={<Icon.More />}
						label={`Open actions for row ${row.index + 1}`}
						size="xs"
						variant="ghost"
						tooltip={false}
					/>
				}
			/>
			<Menu.Popup positionerProps={{ align: "end" }}>
				<Menu.Group>
					{actions.map((action) => (
						<Menu.Item
							key={action.id}
							disabled={action.disabled}
							variant={action.variant === "danger" ? "error" : "default"}
							onClick={() => action.onSelect?.(row)}
						>
							{action.icon && <Menu.ItemIcon>{action.icon}</Menu.ItemIcon>}
							<Menu.ItemLabel>{action.label}</Menu.ItemLabel>
						</Menu.Item>
					))}
				</Menu.Group>
			</Menu.Popup>
		</Menu.Root>
	);
}

function FilterMenu<TData extends RowData>({
	column,
	filter,
}: {
	column: DataTableColumn<TData>;
	filter: DataTableFilter;
}) {
	const selected = selectedValues(column);
	const toggle = (value: string, checked: boolean) => {
		const next = checked
			? [...new Set([...selected, value])]
			: selected.filter((item) => item !== value);
		column.setFilterValue(next.length > 0 ? next : undefined);
	};

	return (
		<Menu.Root>
			<Menu.Trigger
				render={
					<Button
						variant="secondary"
						endSlot={
							selected.length > 0 ? (
								<Badge variant="solid" hue="neutral" size="sm">
									{selected.length}
								</Badge>
							) : (
								<Menu.TriggerIcon />
							)
						}
						{...stylex.props(styles.filterTrigger)}
					>
						<span {...stylex.props(styles.filterTriggerLabel)}>{filter.label}</span>
					</Button>
				}
			/>
			<Menu.Popup positionerProps={{ align: "end" }}>
				<Menu.Group>
					<Menu.GroupLabel>{filter.label}</Menu.GroupLabel>
					{filter.options.map((option) => (
						<Menu.CheckboxItem
							key={option.value}
							checked={selected.includes(option.value)}
							onCheckedChange={(checked) => toggle(option.value, checked)}
						>
							<Menu.ItemLabel>{option.label}</Menu.ItemLabel>
						</Menu.CheckboxItem>
					))}
				</Menu.Group>
			</Menu.Popup>
		</Menu.Root>
	);
}

function Search<TData extends RowData>({
	table,
	filterColumnId,
	globalFilter,
	placeholder,
}: {
	table: DataTableInstance<TData>;
	filterColumnId?: string;
	globalFilter: string;
	placeholder: string;
}) {
	const column = filterColumnId ? table.getColumn(filterColumnId) : undefined;

	return (
		<InputGroup.Root {...stylex.props(styles.filter)}>
			<InputGroup.Addon>
				<IconSearch aria-hidden size="1em" />
			</InputGroup.Addon>
			<InputGroup.Input
				value={column ? String(column.getFilterValue() ?? "") : globalFilter}
				aria-label={placeholder}
				placeholder={placeholder}
				onChange={(event) =>
					column
						? column.setFilterValue(event.currentTarget.value)
						: table.setGlobalFilter(event.currentTarget.value)
				}
			/>
		</InputGroup.Root>
	);
}

function ColumnVisibility<TData extends RowData>({
	table,
	getColumnLabel,
}: {
	table: DataTableInstance<TData>;
	getColumnLabel: (column: DataTableColumn<TData>) => ReactNode;
}) {
	const columns = table.getAllLeafColumns().filter((column) => column.getCanHide());
	if (columns.length === 0) return null;

	return (
		<Menu.Root>
			<Menu.Trigger
				render={
					<IconButton
						variant="neutral"
						icon={<IconSliders size="1em" aria-hidden />}
						label="Column settings"
					/>
				}
			/>
			<Menu.Popup positionerProps={{ align: "end" }}>
				<Menu.Group>
					<Menu.GroupLabel>Visible columns</Menu.GroupLabel>
					{columns.map((column) => (
						<Menu.SwitchItem
							key={column.id}
							checked={column.getIsVisible()}
							onCheckedChange={(checked) => column.toggleVisibility(checked)}
						>
							<Menu.ItemLabel>{getColumnLabel(column)}</Menu.ItemLabel>
						</Menu.SwitchItem>
					))}
				</Menu.Group>
			</Menu.Popup>
		</Menu.Root>
	);
}

const sortStates = {
	asc: {
		icon: <IconSortDown size="1em" aria-hidden />,
		label: (name: string) => `Sort ${name} descending`,
	},
	desc: {
		icon: <IconSortUp size="1em" aria-hidden />,
		label: (name: string) => `Clear ${name} sorting`,
	},
	none: {
		icon: <IconArrowDownArrowUp size="1em" aria-hidden />,
		label: (name: string) => `Sort ${name} ascending`,
	},
};
const ariaSort = { asc: "ascending", desc: "descending", none: undefined } as const;

function HeaderCell<TData extends RowData>({
	table,
	header,
}: {
	table: DataTableInstance<TData>;
	header: Header<Features, TData, unknown>;
}) {
	const { column, colSpan } = header;
	const cellProps = { colSpan, scope: colSpan > 1 ? "colgroup" : "col" };
	const content = header.isPlaceholder
		? null
		: flexRender(column.columnDef.header, header.getContext());
	const role = column.columnDef.meta?.role;

	if (role === "selection") {
		const all = table.getIsAllRowsSelected();
		return (
			<Table.HeaderCheckbox
				{...cellProps}
				checked={all}
				indeterminate={table.getIsSomeRowsSelected() && !all}
				label="Select all rows"
				onCheckedChange={(checked) => table.toggleAllRowsSelected(checked)}
			/>
		);
	}
	if (role === "action") return <Table.HeaderAction {...cellProps}>{content}</Table.HeaderAction>;

	const numeric = column.columnDef.meta?.numeric === true;
	const sorted = column.getIsSorted() || "none";
	const label = <span {...stylex.props(styles.headerLabel)}>{content}</span>;
	const sortable = column.getCanSort() ? (
		<span {...stylex.props(styles.headerContent)}>
			<Button
				endSlot={sortStates[sorted].icon}
				aria-label={sortStates[sorted].label(typeof content === "string" ? content : "column")}
				variant="plain"
				ms={numeric ? undefined : -2}
				me={numeric ? -2 : undefined}
				size="xs"
				onClick={() =>
					sorted === "desc" ? column.clearSorting() : column.toggleSorting(sorted === "asc")
				}
			>
				{label}
			</Button>
		</span>
	) : (
		label
	);

	return (
		<Table.HeaderCell {...cellProps} aria-sort={ariaSort[sorted]} numeric={numeric}>
			{header.isPlaceholder ? null : sortable}
		</Table.HeaderCell>
	);
}

function BodyRow<TData extends RowData>({
	row,
	renderExpandedRow,
}: {
	row: DataTableRow<TData>;
	renderExpandedRow?: (row: DataTableRow<TData>) => ReactNode;
}) {
	return (
		<>
			<Table.Row data-expanded={row.getIsExpanded() ? "" : undefined} checked={row.getIsSelected()}>
				{row.getVisibleCells().map((cell) => {
					const { role, numeric } = cell.column.columnDef.meta ?? {};
					const content = flexRender(cell.column.columnDef.cell, cell.getContext());
					if (role === "selection") {
						return (
							<Table.CellCheckbox
								key={cell.id}
								checked={row.getIsSelected()}
								disabled={!row.getCanSelect()}
								label={`Select row ${row.index + 1}`}
								onCheckedChange={(checked) => row.toggleSelected(checked)}
							/>
						);
					}
					if (role === "action")
						return <Table.CellAction key={cell.id}>{content}</Table.CellAction>;
					return (
						<Table.Cell key={cell.id} numeric={numeric === true}>
							{content}
						</Table.Cell>
					);
				})}
			</Table.Row>
			{renderExpandedRow && row.getIsExpanded() ? (
				<Table.Row {...stylex.props(styles.expandedRow)}>
					<Table.Cell
						colSpan={Math.max(1, row.getVisibleCells().length)}
						{...stylex.props(styles.expandedCell)}
					>
						{renderExpandedRow(row)}
					</Table.Cell>
				</Table.Row>
			) : null}
		</>
	);
}

export function DataTable<TData extends RowData, TValue = unknown>({
	columns,
	data,
	emptyLabel = "No results.",
	filterColumnId,
	filters,
	filterPlaceholder = "Filter rows",
	getColumnLabel = defaultColumnLabel,
	getRowActions,
	getRowCanExpand,
	getRowId,
	initialColumnVisibility,
	renderExpandedRow,
	renderToolbar,
	rowSelection = true,
	showExpandColumn = true,
	toolbarEndSlot,
	...props
}: DataTableProps<TData, TValue>) {
	const [sorting, setSorting] = useState<SortingState>([]);
	const [globalFilter, setGlobalFilter] = useState("");
	const [columnVisibility, setColumnVisibility] = useState<ColumnVisibilityState>(
		initialColumnVisibility ?? {},
	);
	const [selection, setSelection] = useState<RowSelectionState>({});
	const [expanded, setExpanded] = useState<ExpandedState>({});
	const expandable = Boolean(renderExpandedRow);
	const tableColumns = useColumns(columns, {
		filterColumnId,
		filters,
		getRowActions,
		rowSelection,
		expandColumn: expandable && showExpandColumn,
	});
	const table = useTable<Features, TData>({
		features: dataTableFeatures,
		data,
		columns: tableColumns,
		getRowId,
		enableRowSelection: rowSelection,
		getRowCanExpand: getRowCanExpand ?? (() => expandable),
		globalFilterFn: "includesString",
		onColumnVisibilityChange: setColumnVisibility,
		onExpandedChange: setExpanded,
		onGlobalFilterChange: setGlobalFilter,
		onRowSelectionChange: setSelection,
		onSortingChange: setSorting,
		state: { columnVisibility, expanded, globalFilter, rowSelection: selection, sorting },
	});
	const controls: DataTableToolbarControls = {
		columnVisibility: <ColumnVisibility table={table} getColumnLabel={getColumnLabel} />,
		search: (
			<Search
				table={table}
				filterColumnId={filterColumnId}
				globalFilter={globalFilter}
				placeholder={filterPlaceholder}
			/>
		),
		filters: (filters ?? []).flatMap((filter) => {
			const column = table.getColumn(filter.columnId);
			return column
				? [
						{
							columnId: filter.columnId,
							control: <FilterMenu key={filter.columnId} column={column} filter={filter} />,
						},
					]
				: [];
		}),
		endSlot: toolbarEndSlot,
	};
	const rows = table.getRowModel().rows;
	const visibleColumnCount = table.getVisibleLeafColumns().length;

	return (
		// Delegated: Table.Root owns margin resolution.
		<Table.Root {...props}>
			<div {...stylex.props(styles.toolbar)}>
				{renderToolbar ? (
					renderToolbar(controls)
				) : (
					<>
						{controls.columnVisibility}
						{controls.search}
						<div {...stylex.props(styles.toolbarActions)}>
							{controls.filters.map(({ control }) => control)}
							{toolbarEndSlot}
						</div>
					</>
				)}
			</div>
			<Table.Container>
				<Table.Content>
					<Table.Header>
						{table.getHeaderGroups().map((headerGroup) => (
							<Table.Row key={headerGroup.id}>
								{headerGroup.headers.map((header) => (
									<HeaderCell key={header.id} table={table} header={header} />
								))}
							</Table.Row>
						))}
					</Table.Header>
					<Table.Body>
						{rows.map((row) => (
							<BodyRow key={row.id} row={row} renderExpandedRow={renderExpandedRow} />
						))}
						{rows.length === 0 ? (
							<Table.Empty colSpan={Math.max(1, visibleColumnCount)}>{emptyLabel}</Table.Empty>
						) : null}
					</Table.Body>
				</Table.Content>
			</Table.Container>
			<div {...stylex.props(styles.metadata, typescaleStyles["1"])}>
				<span>
					{table.getFilteredSelectedRowModel().rows.length} of{" "}
					{table.getFilteredRowModel().rows.length} row(s) selected.
				</span>
				<span>{visibleColumnCount} column(s) visible.</span>
			</div>
		</Table.Root>
	);
}

const styles = stylex.create({
	toolbar: {
		gap: tokens["--space-2"],
		alignItems: "center",
		display: "flex",
		flexWrap: "wrap",
		justifyContent: "flex-end",
	},
	filter: {
		flexBasis: "10rem",
		flexGrow: "1",
		flexShrink: "1",
		flexWrap: "nowrap",
	},
	toolbarActions: {
		gap: tokens["--space-2"],
		alignItems: "center",
		display: "flex",
		flexWrap: "wrap",
		justifyContent: "flex-end",
	},
	filterTrigger: {
		maxWidth: "100%",
	},
	filterTriggerLabel: {
		overflow: "hidden",
		textOverflow: "ellipsis",
		whiteSpace: "nowrap",
		minWidth: 0,
	},
	headerContent: {
		gap: tokens["--space-1"],
		alignItems: "center",
		display: "inline-flex",
		maxWidth: "100%",
		minWidth: 0,
	},
	headerLabel: {
		overflow: "hidden",
		color: tokens["--fg-muted"],
		textOverflow: "ellipsis",
		whiteSpace: "nowrap",
		minWidth: 0,
	},
	expandedRow: {
		borderRadius: "inherit",
		backgroundColor: {
			default: tokens["--canvas"],
			":hover": tokens["--inset"],
		},
	},
	expandedCell: {
		paddingBlock: tokens["--space-3"],
		backgroundColor: tokens["--surface"],
		borderBlockStartColor: tokens["--border"],
		borderBlockStartStyle: "solid",
		borderBlockStartWidth: "1px",
		paddingInlineStart: tokens["--space-10"],
	},
	metadata: {
		gap: tokens["--space-2"],
		color: tokens["--fg-muted"],
		display: "flex",
		flexWrap: "wrap",
		justifyContent: "space-between",
	},
});
