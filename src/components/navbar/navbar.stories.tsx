import { IconBell, IconCube } from "fyicons";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "@/components/button/button";
import { Stack } from "@/components/layout/layout";
import { Link } from "@/components/link/link";
import { Specimen, Specimens } from "@/components/storybook/specimen";
import { Navbar } from "./navbar";

const slotOptions = {
	None: undefined,
	Cube: <IconCube size="1em" aria-hidden />,
	Bell: <IconBell size="1em" aria-hidden />,
};
const slotControl = {
	control: "select" as const,
	mapping: slotOptions,
	options: Object.keys(slotOptions),
};

const meta: Meta<typeof Navbar> = {
	title: "Components/Navbar",
	component: Navbar,
	args: { end: "Bell", position: "fixed", start: "Cube" },
	argTypes: {
		end: slotControl,
		position: { control: "inline-radio", options: ["absolute", "fixed", "sticky"] },
		start: slotControl,
	},
	parameters: {
		controls: { include: ["start", "end", "position"] },
		docs: {
			description: {
				component:
					"A stateless app-header container with start and end content slots. Callers own navigation landmarks, links, current-page state, routing, actions, and responsive overlays.",
			},
		},
		layout: "fullscreen",
	},
};

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
	render: (args) => <Navbar data-testid="navbar-playground" {...args} />,
};

export const Examples: Story = {
	parameters: { controls: { disable: true } },
	render: () => (
		<Specimens>
			<Specimen label="Product navigation" fill>
				<Navbar
					position="sticky"
					start={
						<Link href="#product" color="inherit">
							Acme
						</Link>
					}
					end={
						<>
							<Stack
								orientation="horizontal"
								gap={3}
								align="center"
								render={<nav aria-label="Product" />}
							>
								<Link href="#dashboard" aria-current="page" color="inherit">
									Dashboard
								</Link>
								<Link href="#deployments" color="neutral">
									Deployments
								</Link>
								<Link href="#settings" color="neutral">
									Settings
								</Link>
							</Stack>
							<Button size="sm" variant="secondary">
								View docs
							</Button>
						</>
					}
				/>
			</Specimen>
			<Specimen label="Brand and actions" fill>
				<Navbar
					position="sticky"
					start={
						<Link href="#workspace" color="inherit">
							Acme workspace
						</Link>
					}
					end={
						<>
							<Button size="sm" variant="ghost">
								Sign in
							</Button>
							<Button size="sm">Get started</Button>
						</>
					}
				/>
			</Specimen>
		</Specimens>
	),
};
