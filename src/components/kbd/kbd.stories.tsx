import type { Meta, StoryObj } from "@storybook/react-vite";
import { Badge } from "@/components/badge/badge";
import { Button } from "@/components/button/button";
import { Stack } from "@/components/layout";
import { Specimen, Specimens } from "@/components/storybook/specimen";
import { Tabs } from "@/components/tabs/tabs";
import { Tooltip } from "@/components/tooltip/tooltip";
import { Kbd, KbdGroup, type KbdProps } from "./kbd";

const variants = [
	"default",
	"inverse",
	"outline",
	"plain",
] as const satisfies KbdProps["variant"][];

const meta = {
	title: "Components/Kbd",
	component: Kbd,
	args: { children: "⌘ K", size: "md", variant: "default" },
	argTypes: {
		children: { control: "text" },
		size: { control: "inline-radio", options: ["sm", "md"] },
		variant: { control: "inline-radio", options: variants },
	},
	parameters: { controls: { include: ["children", "size", "variant"] } },
} satisfies Meta<typeof Kbd>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Variants: Story = {
	parameters: { controls: { disable: true } },
	render: () => (
		<Specimens>
			{(["sm", "md"] as const).map((size) => (
				<Specimen key={size} label={size}>
					<Stack orientation="horizontal" gap={3} wrap="wrap" align="center">
						{variants.map((variant) => (
							<Kbd key={variant} size={size} variant={variant}>
								⌘K
							</Kbd>
						))}
					</Stack>
				</Specimen>
			))}
			<Specimen label="Group">
				<KbdGroup>
					<Kbd>⌘</Kbd>
					<Kbd>⇧</Kbd>
					<Kbd>P</Kbd>
				</KbdGroup>
			</Specimen>
		</Specimens>
	),
};

export const Composition: Story = {
	parameters: { controls: { disable: true } },
	render: () => (
		<Specimens>
			<Specimen label="Tooltip shortcut">
				<Tooltip.Provider>
					<Tooltip.Root defaultOpen>
						<Tooltip.Trigger render={<Button variant="secondary">Show keyboard shortcut</Button>} />
						<Tooltip.Popup>
							<Stack orientation="horizontal" gap={1} align="center" render={<span />}>
								Open command menu
								<Kbd me={-0.5} size="sm" variant="inverse">
									⌘K
								</Kbd>
							</Stack>
						</Tooltip.Popup>
					</Tooltip.Root>
				</Tooltip.Provider>
			</Specimen>
			<Specimen label="Button end slot">
				<Button endSlot={<Kbd>⌘K</Kbd>} variant="secondary">
					Open command menu
				</Button>
			</Specimen>
			<Specimen label="Tabs end slot">
				<Tabs.Root defaultValue="overview">
					<Tabs.List>
						<Tabs.Tab endSlot={<Kbd>⌘1</Kbd>} value="overview">
							Overview
						</Tabs.Tab>
						<Tabs.Tab value="settings">Settings</Tabs.Tab>
					</Tabs.List>
				</Tabs.Root>
			</Specimen>
			<Specimen label="Badge">
				<Badge variant="elevated">
					View actions <Kbd size="sm">⌘K</Kbd>
				</Badge>
			</Specimen>
		</Specimens>
	),
};
