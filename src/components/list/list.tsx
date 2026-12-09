import { useRender } from "@base-ui/react/use-render";
import * as stylex from "@stylexjs/stylex";
import {
	Children,
	createContext,
	Fragment,
	isValidElement,
	use,
	type ComponentPropsWithoutRef,
	type ReactNode,
	type Ref,
} from "react";
import {
	textColorStyles,
	textTabularStyles,
	textWrapStyles,
	typescaleStyles,
} from "@/components/text/text.stylex";
import type {
	TypographyColor,
	TypographyFontFamily,
	TypographyFontWeight,
	TypographySize,
	TypographyWrap,
} from "@/components/text/text.types";
import { rootProps, type BaseStyleProps, type RootStyleProps } from "@/styles/props/base";
import { resolveTypography, type TypographyProps } from "@/styles/props/typography.stylex";
import { tokens } from "@/theme/tokens.stylex";

export type ListRootProps = Omit<ComponentPropsWithoutRef<"ol">, "color" | keyof RootStyleProps> &
	RootStyleProps & {
		/**
		 * Renders an `ol` when true and a `ul` otherwise. Custom markers on direct `List.Item`
		 * children force unordered semantics; wrapper components should set `ordered={false}`.
		 */
		ordered?: boolean;
		ref?: Ref<HTMLOListElement | HTMLUListElement>;
		color?: TypographyColor;
		size?: TypographySize;
	};

export type ListItemProps = Omit<ComponentPropsWithoutRef<"li">, "className" | "color" | "style"> &
	BaseStyleProps & {
		className?: string;
		color?: TypographyColor;
		fontFamily?: TypographyFontFamily;
		fontWeight?: TypographyFontWeight;
		size?: TypographySize;
		tabular?: boolean;
		textAlign?: TypographyProps["textAlign"];
		wrap?: TypographyWrap;
		/** A decorative per-item marker. Supplying one makes the containing List unordered. */
		marker?: ReactNode;
		ref?: Ref<HTMLLIElement>;
	};

const ListDepthContext = createContext(-1);
const markerDepths = ["0", "1", "2"] as const;

const isPresent = (value: ReactNode) =>
	value !== undefined && value !== null && value !== false && value !== "";

function hasCustomItemMarker(children: ReactNode): boolean {
	return Children.toArray(children).some((child) => {
		if (!isValidElement<ListItemProps>(child)) return false;
		if (child.type === Fragment) return hasCustomItemMarker(child.props.children);
		return child.type === Item && isPresent(child.props.marker);
	});
}

function Root({
	ref,
	children,
	color = "default",
	ordered = false,
	reversed,
	size = "2",
	start,
	type,
	...props
}: ListRootProps) {
	const depth = use(ListDepthContext) + 1;
	const markerDepth = markerDepths[depth % 3];
	const isOrdered = ordered && !hasCustomItemMarker(children);
	const element = useRender({
		defaultTagName: isOrdered ? "ol" : "ul",
		ref,
		props: {
			...rootProps(
				props,
				listStyles.root,
				depth > 0 && listStyles.nested,
				isOrdered ? orderedMarkerStyles[markerDepth] : unorderedMarkerStyles[markerDepth],
				typescaleStyles[size],
				textColorStyles[color],
			),
			...(isOrdered ? { reversed, start, type } : undefined),
			children,
		},
	});

	return <ListDepthContext value={depth}>{element}</ListDepthContext>;
}

function Item({
	children,
	color,
	fontFamily,
	fontWeight,
	marker,
	size,
	tabular = false,
	textAlign,
	wrap,
	...props
}: ListItemProps) {
	const hasMarker = isPresent(marker);

	return (
		<li
			{...rootProps(
				props,
				listStyles.item,
				hasMarker && listStyles.customMarkerItem,
				size && typescaleStyles[size],
				color && textColorStyles[color],
				wrap && textWrapStyles[wrap],
				tabular && textTabularStyles.tabular,
				...resolveTypography({ fontFamily, fontWeight, textAlign }),
			)}
		>
			{hasMarker ? (
				<>
					<span aria-hidden {...stylex.props(listStyles.customMarker)}>
						{marker}
					</span>
					<div {...stylex.props(listStyles.content)}>{children}</div>
				</>
			) : (
				children
			)}
		</li>
	);
}

export const List = { Root, Item } as const;

const listStyles = stylex.create({
	root: {
		margin: 0,
		boxSizing: "border-box",
		display: "grid",
		listStylePosition: "outside",
		paddingInlineStart: tokens["--space-6"],
		rowGap: tokens["--space-1"],
	},
	nested: {
		marginBlockStart: tokens["--space-1"],
	},
	item: {
		boxSizing: "border-box",
		minWidth: 0,
		"::marker": {
			color: "color-mix(in srgb, currentColor 64%, transparent)",
			fontVariantNumeric: "tabular-nums",
		},
	},
	customMarkerItem: {
		alignItems: "start",
		display: "grid",
		gridTemplateColumns: `${tokens["--space-6"]} minmax(0, 1fr)`,
		listStyleType: "none",
		marginInlineStart: `calc(0px - ${tokens["--space-6"]})`,
	},
	customMarker: {
		alignItems: "center",
		boxSizing: "border-box",
		color: "color-mix(in srgb, currentColor 55%, transparent)",
		display: "inline-flex",
		fontSize: "1em",
		justifyContent: "flex-end",
		paddingInlineEnd: tokens["--space-2"],
		height: "1lh",
		width: "100%",
	},
	content: {
		minWidth: 0,
	},
});

const unorderedMarkerStyles = stylex.create({
	"0": { listStyleType: "disc" },
	"1": { listStyleType: "circle" },
	"2": { listStyleType: "square" },
});

const orderedMarkerStyles = stylex.create({
	"0": { listStyleType: "decimal" },
	"1": { listStyleType: "lower-alpha" },
	"2": { listStyleType: "lower-roman" },
});
