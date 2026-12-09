import { Link as RouterLink, Outlet, useRouterState } from "@tanstack/react-router";
import * as stylex from "@stylexjs/stylex";
import {
	IconAgentSimple,
	IconBoundingBoxText,
	IconFolder,
	IconPictureInPicture,
	IconTable,
	IconWrench,
} from "fyicons";
import { Fragment, useState, type ReactElement, type ReactNode } from "react";
import { PageHeader } from "@/blocks";
import {
	Breadcrumbs,
	Callout,
	Card,
	Grid,
	Heading,
	NavList,
	Sidebar,
	Stack,
	Text,
	type StackProps,
} from "@/components";
import { breakpoints, media } from "@/styles/constants.stylex";
import { focusRing } from "@/styles/recipes/focus";
import { tokens } from "@/theme/tokens.stylex";

const navigation = {
	blocks: {
		description: "Explore composed patterns grouped by their role in product workflows.",
		label: "Blocks",
		to: "/experiments/blocks",
		items: [
			{
				description: "Common, reusable, opinionated component compositions.",
				icon: <IconWrench size="1em" aria-hidden />,
				label: "Utilities",
				to: "/experiments/blocks/utilities",
			},
			{
				description: "Compositions for use in agent interfaces.",
				icon: <IconAgentSimple size="1em" aria-hidden />,
				label: "Agent Blocks",
				to: "/experiments/blocks/agent-blocks",
			},
		],
	},
	components: {
		description: "Browse core controls grouped by the interaction patterns they support.",
		label: "Components",
		to: "/experiments/components",
		items: [
			{
				description: "Form controls for collecting, selecting, and validating structured values.",
				icon: <IconBoundingBoxText size="1em" aria-hidden />,
				label: "Inputs",
				to: "/experiments/components/inputs",
			},
			{
				description:
					"Layered interactions for contextual details, menus, dialogs, and focused tasks.",
				icon: <IconPictureInPicture size="1em" aria-hidden />,
				label: "Popups",
				to: "/experiments/components/popups",
			},
			{
				description:
					"Structured data displays with sorting, filtering, selection, and row actions.",
				icon: <IconTable size="1em" aria-hidden />,
				label: "Tables",
				to: "/experiments/components/tables",
			},
		],
	},
} as const;

type NavigationGroup = (typeof navigation)[keyof typeof navigation];
const navigationGroups = [navigation.blocks, navigation.components];
const pageLabels = new Map<string, string>([
	["/", "Gallery"],
	["/experiments", "Experiments"],
	...navigationGroups.flatMap((group) => [
		[group.to, group.label] as const,
		...group.items.map((item) => [item.to, item.label] as const),
	]),
]);

export function ExperimentsLayout() {
	const [collapsed, setCollapsed] = useState(false);
	const pathname = useRouterState({ select: (state) => state.location.pathname });

	return (
		<Sidebar.Root collapsed={collapsed} onCollapsedChange={setCollapsed}>
			<div {...stylex.props(styles.shell, collapsed && styles.shellCollapsed)}>
				<Sidebar.Panel xstyle={[styles.sidebar, !collapsed && styles.sidebarExpanded]}>
					<Sidebar.Header endSlot={<Sidebar.Trigger />}>
						<Sidebar.Title>Experiments</Sidebar.Title>
					</Sidebar.Header>
					<Sidebar.Content>
						<NavList.Root aria-label="Experiments" data-testid="experiment-navigation">
							{navigationGroups.map((group) => (
								<NavList.Section
									key={group.label}
									label={group.label}
									visuallyHideLabel={collapsed}
								>
									{[{ ...group, icon: <IconFolder size="1em" /> }, ...group.items].map((item) => (
										<NavList.Item
											key={item.to}
											current={pathname === item.to ? "page" : false}
											icon={item.icon}
											indentLevel={item.to === group.to ? undefined : 1}
											label={item.label}
											render={<RouterLink to={item.to} search={true} />}
										/>
									))}
								</NavList.Section>
							))}
						</NavList.Root>
					</Sidebar.Content>
				</Sidebar.Panel>
				<main id="experiment-content" {...stylex.props(styles.content)}>
					<Outlet />
				</main>
			</div>
		</Sidebar.Root>
	);
}

export function ExperimentPage({
	children,
	description,
	title,
}: {
	children: ReactNode;
	description: string;
	title: string;
}) {
	const { pathname, searchStr } = useRouterState({ select: (state) => state.location });
	const segments = pathname.split("/").filter(Boolean);
	const paths = segments.map((_, index) => `/${segments.slice(0, index + 1).join("/")}`);
	const crumbs = pathname === "/experiments" ? ["/", ...paths] : paths;

	return (
		<Stack gap={8} pb={10}>
			<PageHeader
				breadcrumbs={
					<Breadcrumbs.Root data-testid="experiment-breadcrumbs">
						{crumbs.map((path, index) => {
							const label = pageLabels.get(path) ?? path;
							return (
								<Fragment key={label}>
									{index === crumbs.length - 1 ? (
										<Breadcrumbs.Current data-path={pathname}>{label}</Breadcrumbs.Current>
									) : (
										<>
											<Breadcrumbs.Link href={`${path}${searchStr}`}>{label}</Breadcrumbs.Link>
											<Breadcrumbs.Separator />
										</>
									)}
								</Fragment>
							);
						})}
					</Breadcrumbs.Root>
				}
				description={description}
				title={title}
			/>
			{children}
		</Stack>
	);
}

/** A stack whose heading and optional muted description precede its content. */
export function Titled({
	children,
	description,
	heading,
	...props
}: Omit<StackProps, "children"> & {
	children: ReactNode;
	description?: string;
	heading: ReactElement;
}) {
	return (
		<Stack {...props}>
			<Stack gap={1}>
				{heading}
				{description ? (
					<Text color="muted" size="1" wrap="pretty">
						{description}
					</Text>
				) : null}
			</Stack>
			{children}
		</Stack>
	);
}

export function ExperimentSection({
	children,
	description,
	id,
	title,
}: {
	children: ReactNode;
	description?: string;
	id?: string;
	title: string;
}) {
	return (
		<Titled
			aria-labelledby={id}
			description={description}
			gap={5}
			heading={
				<Heading id={id} size="6" render={<h2 />}>
					{title}
				</Heading>
			}
			my={5}
			render={<section />}
		>
			<Stack bg="grayA1" orientation="vertical" gap={5} radius="md" render={<div />} p={5}>
				{children}
			</Stack>
		</Titled>
	);
}

function ExperimentIndexPage({ group }: { group: NavigationGroup }) {
	return (
		<ExperimentPage description={group.description} title={group.label}>
			<Grid data-experiment-index-grid gap={4} xstyle={styles.grid}>
				{group.items.map((item) => (
					<Card.Root
						key={item.to}
						render={<RouterLink to={item.to} search={true} />}
						xstyle={[styles.link, focusRing.offset]}
					>
						<Card.Header>
							<span {...stylex.props(styles.icon)}>{item.icon}</span>
							<Card.Title render={<h2 />}>{item.label}</Card.Title>
						</Card.Header>
						<Card.Content>
							<Card.Description>{item.description}</Card.Description>
						</Card.Content>
					</Card.Root>
				))}
			</Grid>
		</ExperimentPage>
	);
}

export function BlocksIndexPage() {
	return <ExperimentIndexPage group={navigation.blocks} />;
}

export function ComponentsIndexPage() {
	return <ExperimentIndexPage group={navigation.components} />;
}

export function ExperimentsOverviewPage() {
	return (
		<ExperimentPage
			description="Durable integration scenarios for testing component compositions and application behavior outside Storybook."
			title="Experiments"
		>
			<Callout
				description="Choose a page from the sidebar. Each route preserves the active theme in the URL, so scenarios can be linked directly."
				title="A companion to Storybook"
			/>
			<ExperimentSection
				title="What belongs here"
				description="Use these pages when a component needs realistic surrounding UI or route-level behavior."
			>
				<Stack gap={2}>
					<Text size="2">
						Blocks combine repeatable workflows such as approvals, progress, and confirmation.
					</Text>
					<Text size="2">
						Components exercise input, popup, and table primitives in product-shaped examples.
					</Text>
				</Stack>
			</ExperimentSection>
		</ExperimentPage>
	);
}

const styles = stylex.create({
	shell: {
		display: "grid",
		gridTemplateColumns: {
			default: "minmax(0, 1fr)",
			[breakpoints.md]: `${tokens["--size-sidebar"]} minmax(0, 1fr) ${tokens["--size-sidebar"]}`,
		},
		minHeight: `calc(100svh - ${tokens["--size-navbar-height"]})`,
	},
	shellCollapsed: {
		gridTemplateColumns: {
			default: "minmax(0, 1fr)",
			[breakpoints.md]: `${tokens["--size-sidebar-rail"]} minmax(0, 1fr)`,
		},
	},
	sidebar: {
		blockSize: {
			default: "auto",
			[breakpoints.md]: `calc(100svh - ${tokens["--size-navbar-height"]})`,
		},
		position: { default: "static", [breakpoints.md]: "sticky" },
		top: { default: "auto", [breakpoints.md]: tokens["--size-navbar-height"] },
	},
	sidebarExpanded: {
		inlineSize: { default: "100%", [breakpoints.md]: tokens["--size-sidebar"] },
	},
	content: {
		marginInline: "auto",
		paddingInline: tokens["--space-4"],
		maxWidth: tokens["--size-container-6xl"],
		minWidth: 0,
		width: "100%",
	},
	grid: {
		gridTemplateColumns: {
			default: "minmax(0, 1fr)",
			[breakpoints.md]: "repeat(3, minmax(0, 1fr))",
		},
	},
	link: {
		borderRadius: tokens["--radius-lg"],
		textDecoration: "none",
		backgroundColor: {
			default: tokens["--surface"],
			":hover": {
				default: null,
				[media.canHover]: tokens["--surface-subtle"],
			},
		},
		color: "inherit",
	},
	icon: {
		borderRadius: tokens["--radius-sm"],
		marginBlock: tokens["--space-2"],
		alignItems: "center",
		backgroundColor: tokens["--surface-subtle"],
		color: tokens["--fg-muted"],
		display: "inline-flex",
		justifyContent: "center",
		height: tokens["--space-8"],
		width: tokens["--space-8"],
	},
});
