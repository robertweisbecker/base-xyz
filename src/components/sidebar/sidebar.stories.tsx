import type { Meta, StoryObj } from "@storybook/react-vite";
import { IconCube, IconHome, IconSettings, IconUsers } from "fyicons";
import { useState, type ReactNode } from "react";
import { Avatar } from "@/components/avatar/avatar";
import { Stack } from "@/components/layout/layout";
import { NavList } from "@/components/nav-list/nav-list";
import { Specimen, Specimens } from "@/components/storybook/specimen";
import { Text } from "@/components/text/text";
import {
	Sidebar,
	type SidebarCollapseMode,
	type SidebarRootProps,
	type SidebarSide,
} from "./sidebar";

type StoryArgs = {
	collapseMode: SidebarCollapseMode;
	defaultCollapsed: boolean;
	side: SidebarSide;
};

const meta = {
	title: "Components/Navigation/Sidebar",
	args: { collapseMode: "icon", defaultCollapsed: false, side: "start" },
	argTypes: {
		collapseMode: { control: "select", options: ["icon", "offcanvas"] },
		side: { control: "select", options: ["start", "end"] },
	},
	parameters: { docs: { story: { height: "520px" } } },
} satisfies Meta<StoryArgs>;

export default meta;
type Story = StoryObj<StoryArgs>;
const fixed = { parameters: { controls: { disable: true } } };

/** A sidebar beside page content, with the workspace header, footer trigger, and navigation. */
function Shell({
	label = "Primary",
	includeChildren = false,
	children,
	...root
}: Omit<SidebarRootProps, "children"> & {
	label?: string;
	includeChildren?: boolean;
	children?: ReactNode;
}) {
	return (
		<Sidebar.Root {...root}>
			<Stack orientation="horizontal" reverse={root.side === "end"} height="28rem">
				<Sidebar.Panel>
					<Sidebar.Header
						startSlot={
							<Avatar aria-label="Acme workspace" initials="AC" shape="rounded" size={10} />
						}
					>
						<Sidebar.Title>Acme</Sidebar.Title>
						<Sidebar.Description>Production</Sidebar.Description>
					</Sidebar.Header>
					<Sidebar.Content>
						<NavList.Root aria-label={label}>
							<PrimaryNavigation includeChildren={includeChildren} />
						</NavList.Root>
					</Sidebar.Content>
					<Sidebar.Footer>
						<Sidebar.Trigger />
					</Sidebar.Footer>
				</Sidebar.Panel>
				<Stack gap={3} p={4} render={<main />}>
					{children}
				</Stack>
			</Stack>
		</Sidebar.Root>
	);
}

export const Playground: Story = {
	render: (args) => <Shell key={Object.values(args).join("-")} {...args} />,
};

export const ChildPopovers: Story = {
	...fixed,
	name: "Child popovers",
	render: () => (
		<Shell label="Collapsed primary" includeChildren defaultCollapsed>
			<Text color="muted" size="1">
				Top-level child-bearing rows in an icon rail require icons. Labels are exposed through
				tooltips or child popovers.
			</Text>
		</Shell>
	),
};

export const Examples: Story = {
	...fixed,
	render: function Render() {
		const [collapsed, setCollapsed] = useState(false);
		return (
			<Specimens>
				{(
					[
						["Icon rail", "icon"],
						["Off-canvas", "offcanvas"],
					] as const
				).map(([label, collapseMode]) => (
					<Specimen key={label} label={label}>
						<Shell label={`${label} navigation`} collapseMode={collapseMode} defaultCollapsed />
					</Specimen>
				))}
				<Specimen label="Side end">
					<Shell label="Secondary" side="end" />
				</Specimen>
				<Specimen label="External trigger">
					<Shell
						label="External trigger navigation"
						collapsed={collapsed}
						onCollapsedChange={setCollapsed}
					>
						<Sidebar.Trigger />
						<Text color="muted" size="1">
							This trigger lives outside the panel while sharing the same Sidebar state.
						</Text>
					</Shell>
				</Specimen>
			</Specimens>
		);
	},
};

function PrimaryNavigation({ includeChildren }: { includeChildren: boolean }) {
	return (
		<NavList.Drilldown defaultValue="account">
			<NavList.DrilldownPanel value="account" label="Account navigation">
				<NavList.Section label="Project" visuallyHideLabel>
					<NavList.Item label="Overview" href="#overview" icon={<IconHome size="1em" />} />
					<NavList.Item label="Members" href="#members" icon={<IconUsers size="1em" />} />
					{includeChildren ? (
						<NavList.CollapsibleGroup>
							<NavList.CollapsibleGroupTrigger label="Deploy" icon={<IconCube size="1em" />} />
							<NavList.CollapsibleGroupPanel>
								<NavList.Item label="Deployments" href="#deployments" />
								<NavList.Item label="Workers" href="#workers" />
							</NavList.CollapsibleGroupPanel>
						</NavList.CollapsibleGroup>
					) : null}
					<NavList.DrilldownTrigger
						to="settings"
						label="Settings"
						icon={<IconSettings size="1em" />}
					/>
				</NavList.Section>
			</NavList.DrilldownPanel>
			<NavList.DrilldownPanel value="settings" label="Settings">
				<NavList.DrilldownBack to="account" />
				<NavList.Section label="Settings" visuallyHideLabel>
					<NavList.Item label="Profile" href="#profile" />
					<NavList.Item label="Billing" href="#billing" />
				</NavList.Section>
			</NavList.DrilldownPanel>
		</NavList.Drilldown>
	);
}
