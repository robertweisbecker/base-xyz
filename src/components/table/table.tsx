import * as stylex from "@stylexjs/stylex";
import { createContext, use, useId, type ComponentProps, type ReactNode } from "react";
import { Checkbox, type CheckboxProps } from "@/components/checkbox/checkbox";
import { ScrollArea } from "@/components/scroll-area/scroll-area";
import {
	fontWeightStyles,
	textTabularStyles,
	typescaleStyles,
} from "@/components/text/text.stylex";
import { VisuallyHidden } from "@/components/visually-hidden/visually-hidden";
import { media } from "@/styles/constants.stylex";
import { rootProps, type BaseStyleProps, type RootStyleProps } from "@/styles/props/base";
import { tokens } from "@/theme/tokens.stylex";

type StyledProps<T> = Omit<T, "className" | "style"> & BaseStyleProps & { className?: string };

export type TableRootProps = Omit<ComponentProps<"div">, keyof RootStyleProps> & RootStyleProps;
export type TableContainerProps = StyledProps<ComponentProps<"div">>;

export type TableContentProps = StyledProps<ComponentProps<"table">> & {
	caption?: ReactNode;
};

export type TableHeaderProps = StyledProps<ComponentProps<"thead">>;
export type TableBodyProps = StyledProps<ComponentProps<"tbody">>;
export type TableFooterProps = StyledProps<ComponentProps<"tfoot">>;

export type TableRowProps = StyledProps<ComponentProps<"tr">> & {
	/** Applies checked-row presentation and emits data-checked. Body rows only. */
	checked?: boolean;
};

type CellLayoutProps = {
	/** End-aligns contents and applies tabular numbers. */
	numeric?: boolean;
};

export type TableHeaderCellProps = StyledProps<ComponentProps<"th">> & CellLayoutProps;
export type TableCellProps = StyledProps<ComponentProps<"td">> & CellLayoutProps;
export type TableHeaderActionProps = Omit<TableHeaderCellProps, "numeric">;
export type TableCellActionProps = Omit<TableCellProps, "numeric">;

type TableCheckboxControlProps = Pick<
	CheckboxProps,
	| "checked"
	| "defaultChecked"
	| "disabled"
	| "indeterminate"
	| "name"
	| "onCheckedChange"
	| "readOnly"
	| "required"
	| "value"
> & { label: ReactNode };

export type TableHeaderCheckboxProps = Omit<
	TableHeaderActionProps,
	"children" | keyof TableCheckboxControlProps
> &
	TableCheckboxControlProps;

export type TableCellCheckboxProps = Omit<
	TableCellActionProps,
	"children" | keyof TableCheckboxControlProps
> &
	TableCheckboxControlProps;

export type TableEmptyProps = Omit<TableRowProps, "checked"> & {
	colSpan: number;
};

/** The section a Row belongs to; only body rows get hover and checked presentation. */
const SectionContext = createContext<"header" | "body" | "footer" | null>(null);

function Root(props: TableRootProps) {
	return <div {...rootProps(props, tableParts.root, typescaleStyles["2"])} />;
}

function Container({ xstyle, children, ...props }: TableContainerProps) {
	return (
		<ScrollArea
			label="Scrollable table"
			orientation="horizontal"
			size="content"
			xstyle={[tableParts.container, xstyle]}
			{...props}
		>
			{children}
		</ScrollArea>
	);
}

function Content({ caption, children, ...props }: TableContentProps) {
	return (
		<table {...rootProps(props, tableParts.content)}>
			{caption != null ? <caption {...stylex.props(tableParts.caption)}>{caption}</caption> : null}
			{children}
		</table>
	);
}

function Header(props: TableHeaderProps) {
	return (
		<SectionContext value="header">
			<thead {...rootProps(props)} />
		</SectionContext>
	);
}

function Body(props: TableBodyProps) {
	return (
		<SectionContext value="body">
			<tbody {...rootProps(props)} />
		</SectionContext>
	);
}

function Footer(props: TableFooterProps) {
	return (
		<SectionContext value="footer">
			<tfoot {...rootProps(props)} />
		</SectionContext>
	);
}

function Row({ checked = false, ...props }: TableRowProps) {
	const body = use(SectionContext) === "body";

	return (
		<tr
			{...rootProps(props, body && tableParts.bodyRow, body && checked && tableParts.checkedRow)}
			data-checked={body && checked ? "" : undefined}
		/>
	);
}

function HeaderCell({ numeric = false, scope = "col", ...props }: TableHeaderCellProps) {
	return (
		<th
			{...rootProps(
				props,
				tableParts.headerCell,
				typescaleStyles["1"],
				fontWeightStyles.medium,
				numeric && tableParts.numeric,
				numeric && textTabularStyles.tabular,
			)}
			scope={scope}
		/>
	);
}

function Cell({ numeric = false, ...props }: TableCellProps) {
	return (
		<td
			{...rootProps(
				props,
				tableParts.cell,
				numeric && tableParts.numeric,
				numeric && textTabularStyles.tabular,
			)}
		/>
	);
}

function HeaderAction({ scope = "col", ...props }: TableHeaderActionProps) {
	return (
		<th
			{...rootProps(
				props,
				tableParts.headerCell,
				typescaleStyles["1"],
				fontWeightStyles.medium,
				tableParts.actionCell,
			)}
			scope={scope}
		/>
	);
}

function CellAction(props: TableCellActionProps) {
	return <td {...rootProps(props, tableParts.cell, tableParts.actionCell)} />;
}

function splitCheckboxProps<P extends TableCheckboxControlProps>({
	checked,
	defaultChecked,
	disabled,
	indeterminate,
	label,
	name,
	onCheckedChange,
	readOnly,
	required,
	value,
	...rest
}: P) {
	const control = {
		checked,
		defaultChecked,
		disabled,
		indeterminate,
		name,
		onCheckedChange,
		readOnly,
		required,
		value,
	};
	return { label, control, rest };
}

function CheckboxContent({ label, control }: ReturnType<typeof splitCheckboxProps>) {
	const labelId = useId();

	return (
		<span {...stylex.props(tableParts.checkboxFrame)}>
			<Checkbox data-component="checkbox" {...control} aria-labelledby={labelId} size="md" />
			<VisuallyHidden id={labelId}>{label}</VisuallyHidden>
		</span>
	);
}

function HeaderCheckbox({ scope = "col", ...props }: TableHeaderCheckboxProps) {
	const checkbox = splitCheckboxProps(props);

	return (
		<th {...rootProps(checkbox.rest, tableParts.headerCell, tableParts.checkboxCell)} scope={scope}>
			<CheckboxContent {...checkbox} />
		</th>
	);
}

function CellCheckbox(props: TableCellCheckboxProps) {
	const checkbox = splitCheckboxProps(props);

	return (
		<td {...rootProps(checkbox.rest, tableParts.cell, tableParts.checkboxCell)}>
			<CheckboxContent {...checkbox} />
		</td>
	);
}

function Empty({ colSpan, children, ...props }: TableEmptyProps) {
	return (
		<tr {...rootProps(props)}>
			<td colSpan={colSpan} {...stylex.props(tableParts.cell, tableParts.emptyCell)}>
				{children}
			</td>
		</tr>
	);
}

const tableParts = stylex.create({
	root: {
		gap: tokens["--space-3"],
		color: tokens["--fg"],
		display: "flex",
		flexDirection: "column",
		minWidth: 0,
		width: "100%",
	},
	container: {
		borderRadius: tokens["--radius-md"],
		backgroundColor: tokens["--surface"],
		outlineColor: tokens["--border-opaque"],
		outlineStyle: "solid",
		outlineWidth: "1px",
	},
	content: {
		borderCollapse: "collapse",
		width: "100%",
	},
	caption: {
		backgroundColor: tokens["--canvas"],
		captionSide: "top",
		color: tokens["--fg"],
		fontSize: typescaleStyles["1"].fontSize,
		fontWeight: fontWeightStyles.medium,
		lineHeight: typescaleStyles["1"].lineHeight,
		textAlign: "start",
		textIndent: tokens["--space-3"],
	},
	headerCell: {
		paddingBlock: tokens["--space-2"],
		backgroundColor: tokens["--canvas"],
		borderBlockEndColor: tokens["--border-opaque"],
		borderBlockEndStyle: "solid",
		borderBlockEndWidth: "1px",
		color: tokens["--fg-subtle"],
		paddingInlineStart: {
			default: tokens["--space-2"],
			":first-child": tokens["--space-3"],
		},
		textAlign: "start",
		verticalAlign: "middle",
		whiteSpace: "nowrap",
	},
	bodyRow: {
		backgroundColor: {
			default: "transparent",
			":hover": {
				[media.canHover]: tokens["--bg-highlight"],
			},
		},
	},
	checkedRow: {
		backgroundColor: {
			default: tokens["--bg-accent"],
			":hover": {
				[media.canHover]: tokens["--bg-accent-hover"],
			},
		},
	},
	cell: {
		paddingBlock: tokens["--space-2"],
		borderBlockStartColor: tokens["--border"],
		borderBlockStartStyle: "solid",
		borderBlockStartWidth: "1px",
		paddingInlineEnd: {
			default: tokens["--space-2"],
			":last-child": tokens["--space-3"],
		},
		paddingInlineStart: {
			default: tokens["--space-2"],
			":first-child": tokens["--space-3"],
		},
		textAlign: "start",
		verticalAlign: "middle",
		minHeight: tokens["--size-control-md"],
	},
	emptyCell: {
		paddingBlock: tokens["--space-10"],
		paddingInline: tokens["--space-2"],
		color: tokens["--fg-muted"],
		textAlign: "center",
	},
	actionCell: {
		paddingBlock: tokens["--space-0-5"],
		paddingInlineEnd: tokens["--space-1-5"],
		paddingInlineStart: tokens["--space-1-5"],
		textAlign: "center",
		whiteSpace: "nowrap",
		width: "1%",
	},
	numeric: {
		paddingInlineEnd: tokens["--space-3"],
		textAlign: "end",
	},
	checkboxCell: {
		paddingBlock: tokens["--space-0-5"],
		paddingInlineEnd: tokens["--space-1"],
		paddingInlineStart: tokens["--space-3"],
		whiteSpace: "nowrap",
		width: "1%",
	},
	checkboxFrame: {
		alignItems: "center",
		display: "flex",
		justifyContent: "center",
		lineHeight: 0,
		verticalAlign: "bottom",
		minHeight: tokens["--size-indicator-sm"],
		width: "fit-content",
	},
});

export const Table = {
	Root,
	Container,
	Content,
	Header,
	Body,
	Footer,
	Row,
	HeaderCell,
	Cell,
	HeaderAction,
	CellAction,
	HeaderCheckbox,
	CellCheckbox,
	Empty,
} as const;
