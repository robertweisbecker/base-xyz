import * as stylex from "@stylexjs/stylex";
import { createContext, use, type ComponentPropsWithRef } from "react";
import { fontWeightStyles, textStyles } from "@/components/text/text.stylex";
import { containerBreakpoints } from "@/styles/constants.stylex";
import { rootProps, type BaseStyleProps, type RootStyleProps } from "@/styles/props/base";
import { tokens } from "@/theme/tokens.stylex";

export type DescriptionListOrientation = "horizontal" | "vertical" | "grid";
export type DescriptionListSize = "sm" | "md" | "lg";
export type DescriptionListVariant = "plain" | "divided";
export type DescriptionListItemAlign = "start" | "center" | "baseline";

type PartProps<T> = Omit<T, "className" | "style" | "xstyle"> &
	BaseStyleProps & { className?: string };

export type DescriptionListRootProps = Omit<ComponentPropsWithRef<"dl">, keyof RootStyleProps> &
	RootStyleProps & {
		labelWidth?: string;
		orientation?: DescriptionListOrientation;
		size?: DescriptionListSize;
		variant?: DescriptionListVariant;
	};
export type DescriptionListItemProps = PartProps<ComponentPropsWithRef<"div">> & {
	align?: DescriptionListItemAlign;
};
export type DescriptionListLabelProps = PartProps<ComponentPropsWithRef<"dt">>;
export type DescriptionListValueProps = PartProps<ComponentPropsWithRef<"dd">>;
export type DescriptionListActionsProps = PartProps<ComponentPropsWithRef<"dd">>;

const valueSizeStyles = {
	sm: textStyles.supporting,
	md: textStyles.body,
	lg: textStyles.large,
} as const;
const actionSizeStyles = {
	sm: textStyles.supporting,
	md: textStyles.body,
	lg: textStyles.body,
} as const;

type RootContextValue = Required<
	Pick<DescriptionListRootProps, "orientation" | "size" | "variant">
>;
const RootContext = createContext<RootContextValue | null>(null);

function Root({
	labelWidth = "6.5rem",
	orientation = "horizontal",
	size = "md",
	variant = "plain",
	...props
}: DescriptionListRootProps) {
	return (
		<RootContext value={{ orientation, size, variant }}>
			<dl
				{...rootProps(
					props,
					rootStyles.base,
					orientation === "grid" && rootStyles.grid,
					rootStyles.labelWidth(labelWidth),
				)}
			/>
		</RootContext>
	);
}

function Item({ align = "baseline", ...props }: DescriptionListItemProps) {
	const root = use(RootContext);
	const dividedStyle = root?.orientation === "grid" ? itemStyles.gridDivided : itemStyles.divided;

	return (
		<div
			{...rootProps(
				props,
				itemStyles.base,
				root?.orientation === "horizontal" && itemStyles.horizontal,
				root?.orientation === "grid" && itemStyles.grid,
				alignStyles[align],
				root?.variant === "divided" && dividedStyle,
				root?.size && itemStyles[root.size],
			)}
		/>
	);
}

function Label(props: DescriptionListLabelProps) {
	return (
		<dt {...rootProps(props, labelStyles.base, textStyles.supporting, fontWeightStyles.regular)} />
	);
}

function Value(props: DescriptionListValueProps) {
	const root = use(RootContext);

	return (
		<dd
			{...rootProps(
				props,
				valueStyles.base,
				root?.size && valueSizeStyles[root.size],
				root?.orientation === "horizontal" && valueStyles.wide,
			)}
		/>
	);
}

function Actions(props: DescriptionListActionsProps) {
	const root = use(RootContext);

	return (
		<dd
			{...rootProps(
				props,
				actionsStyles.base,
				root?.size && actionSizeStyles[root.size],
				root?.orientation === "horizontal" && actionsStyles.wide,
			)}
		/>
	);
}

export const DescriptionList = { Root, Item, Label, Value, Actions } as const;

const rootStyles = stylex.create({
	base: {
		margin: 0,
		containerType: "inline-size",
		display: "flex",
		flexDirection: "column",
		rowGap: tokens["--space-3"],
		width: "stretch",
	},
	labelWidth: (value: string) => ({ "--_description-list-label-width": value }),
	grid: {
		columnGap: tokens["--space-4"],
		display: "grid",
		gridTemplateColumns: "repeat(auto-fit, minmax(min(100%, 14rem), 1fr))",
		rowGap: tokens["--space-4"],
	},
});

const itemStyles = stylex.create({
	base: {
		columnGap: tokens["--space-3"],
		display: "grid",
		gridTemplateColumns: "minmax(0, 1fr) auto",
		rowGap: tokens["--space-1"],
		minWidth: 0,
	},
	horizontal: {
		gridTemplateColumns: {
			default: "minmax(0, 1fr) auto",
			[containerBreakpoints.xs]: "var(--_description-list-label-width) minmax(0, 1fr) auto",
		},
	},
	grid: {
		gridColumnEnd: { default: "-1", [containerBreakpoints.xs]: "auto" },
		gridColumnStart: { default: "1", [containerBreakpoints.xs]: "auto" },
		gridTemplateColumns: "minmax(0, 1fr) auto",
	},
	divided: {
		borderBlockEndColor: tokens["--border"],
		borderBlockEndStyle: "solid",
		borderBlockEndWidth: { default: "0px", ":not(:last-child)": "1px" },
		paddingBlockEnd: { default: "0px", ":not(:last-child)": tokens["--space-3"] },
	},
	gridDivided: {
		borderBlockEndColor: tokens["--border"],
		borderBlockEndStyle: "solid",
		borderBlockEndWidth: "1px",
		paddingBlockEnd: tokens["--space-3"],
	},
	sm: { rowGap: tokens["--space-0-5"] },
	md: { rowGap: tokens["--space-1"] },
	lg: { rowGap: tokens["--space-2"] },
});

const alignStyles = stylex.create({
	start: { alignItems: "start" },
	center: { alignItems: "center" },
	baseline: { alignItems: "baseline" },
});

const labelStyles = stylex.create({
	base: {
		gridColumn: "1",
		color: tokens["--fg-muted"],
		overflowWrap: "anywhere",
		minWidth: 0,
	},
});

const valueStyles = stylex.create({
	base: {
		margin: 0,
		gridColumnEnd: "-1",
		gridColumnStart: "1",
		overflowWrap: "anywhere",
		minWidth: 0,
	},
	wide: {
		gridColumnEnd: { default: "-1", [containerBreakpoints.xs]: "auto" },
		gridColumnStart: { default: "1", [containerBreakpoints.xs]: "2" },
	},
});

const actionsStyles = stylex.create({
	base: { margin: 0, gridColumn: "2", gridRow: "1", minWidth: 0 },
	wide: { gridColumn: { default: "2", [containerBreakpoints.xs]: "3" } },
});
