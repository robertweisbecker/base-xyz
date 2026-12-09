import * as stylex from "@stylexjs/stylex";
import { createElement, type ComponentProps, type ReactNode } from "react";
import { Box, Heading, Separator, Stack, Text } from "@/components";
import { rootProps, type BaseStyleProps } from "@/styles/props/base";
import { tokens } from "@/theme/tokens.stylex";

export type PageHeaderHeadingLevel = 1 | 2 | 3 | 4 | 5 | 6;

export type PageHeaderProps = Omit<ComponentProps<"section">, "style" | "title"> &
	BaseStyleProps & {
		actions?: ReactNode;
		breadcrumbs?: ReactNode;
		description?: ReactNode;
		endSlot?: ReactNode;
		headingLevel?: PageHeaderHeadingLevel;
		titleAddon?: ReactNode;
		navSlot?: ReactNode;
		startSlot?: ReactNode;
		title: string;
	};

export function PageHeader({
	actions,
	breadcrumbs,
	description,
	endSlot,
	headingLevel = 1,
	titleAddon,
	navSlot,
	startSlot,
	title,
	...props
}: PageHeaderProps) {
	const titleNode = createElement(`h${headingLevel}`, stylex.props(parts.title), title);

	return (
		<section {...rootProps(props, parts.root)}>
			<Stack gap={4}>
				{breadcrumbs ? <Box {...stylex.props(parts.breadcrumbs)}>{breadcrumbs}</Box> : null}
				<Box {...stylex.props(parts.content)}>
					<Box {...stylex.props(parts.headingWrapper)}>
						<Stack gap={1} {...stylex.props(parts.textWrapper)}>
							<Box {...stylex.props(parts.titleRow)}>
								{startSlot}
								<Heading render={titleNode} size="6" />
								{titleAddon ? (
									<Text color="muted" size="5" {...stylex.props(parts.titleAddon)}>
										{titleAddon}
									</Text>
								) : null}
							</Box>
							{description ? (
								<Text color="muted" size="2" wrap="pretty" {...stylex.props(parts.description)}>
									{description}
								</Text>
							) : null}
						</Stack>
						{endSlot == null || typeof endSlot === "boolean" ? null : (
							<span {...stylex.props(parts.endSlot)}>{endSlot}</span>
						)}
					</Box>
					{actions ? <Box {...stylex.props(parts.actions)}>{actions}</Box> : null}
				</Box>
				{navSlot ? <Box {...stylex.props(parts.navSlot)}>{navSlot}</Box> : <Separator />}
			</Stack>
		</section>
	);
}

const parts = stylex.create({
	root: {
		paddingBlock: tokens["--space-5"],
		color: tokens["--fg"],
		width: "100%",
	},
	breadcrumbs: {
		minWidth: 0,
	},
	content: {
		gap: tokens["--space-4"],
		alignItems: "flex-start",
		display: "flex",
		flexWrap: "wrap",
		justifyContent: "space-between",
		minWidth: 0,
	},
	headingWrapper: {
		gap: tokens["--space-3"],
		alignItems: "flex-start",
		display: "flex",
		flexBasis: "24rem",
		flexGrow: "1",
		flexShrink: "1",
		minWidth: 0,
	},
	textWrapper: {
		flexBasis: "auto",
		flexGrow: "1",
		flexShrink: "1",
		minWidth: 0,
	},
	titleRow: {
		gap: tokens["--space-3"],
		alignItems: "center",
		display: "flex",
		flexWrap: "wrap",
		minWidth: 0,
	},
	title: {
		margin: 0,
		color: tokens["--fg"],
		textWrap: "balance",
	},
	description: {
		maxWidth: "52rem",
	},
	titleAddon: {
		flexShrink: 0,
	},
	endSlot: {
		alignItems: "center",
		display: "inline-flex",
		flexShrink: 0,
		marginInlineStart: "auto",
	},
	actions: {
		gap: tokens["--space-2"],
		alignItems: "center",
		display: "flex",
		flexBasis: "auto",
		flexGrow: "0",
		flexShrink: "1",
		flexWrap: "wrap",
		justifyContent: "flex-end",
	},
	navSlot: {
		flexGrow: 1,
		minWidth: 0,
	},
});
