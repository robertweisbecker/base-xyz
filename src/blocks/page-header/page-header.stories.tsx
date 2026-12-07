import { IconBookRepository, IconGitFork, IconLockFill, IconSearch, IconStar } from "fyicons";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Avatar, Badge, Breadcrumbs, Button, InputGroup, Tabs } from "@/components";
import { Stack } from "@/components/layout/layout";
import { Specimen, Specimens } from "@/components/storybook/specimen";
import { PageHeader } from "./page-header";

const meta = {
	title: "Blocks/Page header",
	component: PageHeader,
	parameters: {
		controls: { disable: true },
	},
} satisfies Meta<typeof PageHeader>;

export default meta;
type Story = StoryObj;

export const Examples: Story = {
	render: () => (
		<Specimens>
			<Specimen label="Repository" fill>
				<PageHeader
					title="base-stylex-lab"
					description="React primitives and workflow blocks composed with Base UI and StyleX."
					startSlot={
						<Avatar
							icon={<IconBookRepository aria-hidden size="1em" />}
							name="Repository"
							size={8}
						/>
					}
					breadcrumbs={
						<Breadcrumbs.Root size="sm">
							<Breadcrumbs.Link href="#">Repositories</Breadcrumbs.Link>
							<Breadcrumbs.Separator />
							<Breadcrumbs.Current>base-stylex-lab</Breadcrumbs.Current>
						</Breadcrumbs.Root>
					}
					titleAddon={
						<Badge hue="neutral" startSlot={<IconLockFill size="1em" aria-hidden />}>
							Private
						</Badge>
					}
					actions={
						<>
							<Button size="sm" variant="neutral" startSlot={<IconStar size="1em" aria-hidden />}>
								Star
							</Button>
							<Button
								size="sm"
								variant="neutral"
								startSlot={<IconGitFork size="1em" aria-hidden />}
							>
								Fork
							</Button>
						</>
					}
					navSlot={
						<Tabs.Root defaultValue="code" variant="underline">
							<Tabs.List aria-label="Repository sections">
								<Tabs.Tab value="code">Code</Tabs.Tab>
								<Tabs.Tab value="issues">Issues</Tabs.Tab>
								<Tabs.Tab value="pulls">Pull requests</Tabs.Tab>
								<Tabs.Tab value="actions">Actions</Tabs.Tab>
							</Tabs.List>
						</Tabs.Root>
					}
				/>
			</Specimen>
			<Specimen label="Section" fill>
				<PageHeader
					title="Pull requests"
					description="Review proposed changes before they merge into the design system."
					headingLevel={2}
					breadcrumbs={
						<Breadcrumbs.Root size="sm">
							<Breadcrumbs.Link href="#">base-stylex-lab</Breadcrumbs.Link>
							<Breadcrumbs.Separator />
							<Breadcrumbs.Current>Pull requests</Breadcrumbs.Current>
						</Breadcrumbs.Root>
					}
					actions={
						<Button size="sm" variant="secondary">
							New pull request
						</Button>
					}
					navSlot={
						<Tabs.Root defaultValue="open">
							<Stack orientation="horizontal" gap={2} align="start">
								<Tabs.List aria-label="Pull request states">
									<Tabs.Tab value="open">Open</Tabs.Tab>
									<Tabs.Tab value="merged">Merged</Tabs.Tab>
									<Tabs.Tab value="closed">Closed</Tabs.Tab>
								</Tabs.List>
								<InputGroup.Root>
									<InputGroup.Addon>
										<IconSearch size="1em" aria-hidden />
									</InputGroup.Addon>
									<InputGroup.Input
										aria-label="Search pull requests"
										placeholder="Search pull requests"
									/>
								</InputGroup.Root>
							</Stack>
						</Tabs.Root>
					}
				/>
			</Specimen>
		</Specimens>
	),
};
