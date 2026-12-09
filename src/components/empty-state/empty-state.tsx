import * as stylex from "@stylexjs/stylex";
import type { ComponentProps, ReactNode } from "react";
import { Heading } from "@/components/heading/heading";
import { Text } from "@/components/text/text";
import { rootProps, type RootStyleProps } from "@/styles/props/base";
import { tokens } from "@/theme/tokens.stylex";

export type EmptyStateSize = "sm" | "md" | "lg";
export type EmptyStateHeadingLevel = "h1" | "h2" | "h3" | "h4" | "h5" | "h6";

export type EmptyStateProps = Omit<
	ComponentProps<"div">,
	"children" | "color" | "height" | "title" | "width" | keyof RootStyleProps
> &
	RootStyleProps & {
		/** Actions or other supporting content rendered below the description. */
		children?: ReactNode;
		description?: ReactNode;
		/** Semantic heading element used for the title. */
		headingLevel?: EmptyStateHeadingLevel;
		icon?: ReactNode;
		size?: EmptyStateSize;
		title: ReactNode;
	};

const typeScale = {
	sm: { title: "2", description: "1", gap: 1 },
	md: { title: "4", description: "2", gap: 2 },
	lg: { title: "5", description: "3", gap: 3 },
} as const satisfies Record<EmptyStateSize, { title: string; description: string; gap: number }>;

export function EmptyState({
	children,
	description,
	headingLevel: Title = "h2",
	icon,
	size = "md",
	title,
	...props
}: EmptyStateProps) {
	return (
		<div {...rootProps(props, emptyStateStyles.root, rootSizeStyles[size])}>
			{icon && <div {...stylex.props(emptyStateStyles.icon, iconSizeStyles[size])}>{icon}</div>}
			<div {...stylex.props(emptyStateStyles.message)}>
				<Heading
					textAlign="center"
					render={<Title />}
					size={typeScale[size].title}
					{...stylex.props(emptyStateStyles.title)}
				>
					{title}
				</Heading>
				{description && (
					<Text
						textAlign="center"
						color="muted"
						render={<p />}
						size={typeScale[size].description}
						{...stylex.props(emptyStateStyles.description)}
						mt={typeScale[size].gap}
						wrap="pretty"
					>
						{description}
					</Text>
				)}
			</div>
			{children && (
				<div {...stylex.props(emptyStateStyles.actions, actionSizeStyles[size])}>{children}</div>
			)}
		</div>
	);
}

const emptyStateStyles = stylex.create({
	root: {
		alignItems: "center",
		boxSizing: "border-box",
		color: tokens["--fg"],
		display: "flex",
		flexBasis: 0,
		flexDirection: "column",
		flexGrow: 1,
		flexShrink: 1,
		justifyContent: "center",
		textAlign: "center",
		width: "100%",
	},
	icon: {
		borderRadius: tokens["--radius-full"],
		flex: "none",
		alignItems: "center",
		backgroundColor: tokens["--bg-highlight"],
		color: tokens["--fg-subtle"],
		display: "flex",
		justifyContent: "center",
		lineHeight: 0,
	},
	message: {
		alignItems: "center",
		display: "flex",
		flexDirection: "column",
		width: "100%",
	},
	title: {
		maxWidth: "32rem",
	},
	description: {
		color: tokens["--fg-muted"],
		maxWidth: "32rem",
	},
	actions: {
		alignItems: "center",
		display: "flex",
		flexWrap: "wrap",
		justifyContent: "center",
	},
});

const rootSizeStyles = stylex.create({
	sm: {
		gap: tokens["--space-3"],
		paddingInline: tokens["--space-4"],
		paddingBlockEnd: tokens["--space-6"],
		paddingBlockStart: tokens["--space-2"],
		minHeight: "8rem",
	},
	md: {
		gap: tokens["--space-4"],
		paddingBlock: tokens["--space-6"],
		paddingInline: tokens["--space-4"],
		paddingBlockEnd: tokens["--space-8"],
		minHeight: "14rem",
	},
	lg: {
		gap: tokens["--space-5"],
		paddingInline: tokens["--space-4"],
		paddingBlockEnd: tokens["--space-8"],
		paddingBlockStart: tokens["--space-8"],
		minHeight: "18rem",
	},
});

const iconSizeStyles = stylex.create({
	sm: {
		fontSize: "1.25rem",
		height: tokens["--space-10"],
		width: tokens["--space-10"],
	},
	md: {
		fontSize: "1.5rem",
		height: tokens["--space-12"],
		width: tokens["--space-12"],
	},
	lg: {
		fontSize: "2rem",
		height: tokens["--space-16"],
		width: tokens["--space-16"],
	},
});

const actionSizeStyles = stylex.create({
	sm: {
		gap: tokens["--space-2"],
		marginBlockStart: tokens["--space-2"],
	},
	md: {
		gap: tokens["--space-2"],
		marginBlockStart: tokens["--space-2"],
	},
	lg: {
		gap: tokens["--space-3"],
		marginBlockStart: tokens["--space-3"],
	},
});
