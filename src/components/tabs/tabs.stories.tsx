import { IconFolder, IconSettings } from "fyicons";
import type { Meta, StoryObj } from "@storybook/react-vite";
import type { ReactNode } from "react";
import { Box } from "@/components/layout/layout";
import { Specimen, Specimens } from "@/components/storybook/specimen";
import { Text } from "@/components/text/text";
import { Tabs, type TabsSize, type TabsVariant } from "./tabs";

const iconOptions = {
	None: undefined,
	Folder: <IconFolder size="1em" aria-hidden />,
	Settings: <IconSettings size="1em" aria-hidden />,
};

type TabsPlaygroundArgs = {
	activateOnFocus: boolean;
	defaultValue: string;
	disabled: boolean;
	endSlot: ReactNode;
	orientation: "horizontal" | "vertical";
	size: TabsSize;
	startSlot: ReactNode;
	variant: TabsVariant;
};

type ExampleTabsProps = Partial<TabsPlaygroundArgs>;

const meta = {
	title: "Components/Tabs",
	component: Tabs.Root,
	args: {
		activateOnFocus: false,
		defaultValue: "overview",
		disabled: false,
		endSlot: undefined,
		orientation: "horizontal",
		size: "md",
		startSlot: <IconFolder size="1em" aria-hidden />,
		variant: "default",
	},
	argTypes: {
		defaultValue: { control: "select", options: ["overview", "projects", "account"] },
		endSlot: { control: "select", mapping: iconOptions, options: Object.keys(iconOptions) },
		orientation: { control: "inline-radio", options: ["horizontal", "vertical"] },
		size: { control: "inline-radio", options: ["sm", "md", "lg"] },
		startSlot: { control: "select", mapping: iconOptions, options: Object.keys(iconOptions) },
		variant: { control: "inline-radio", options: ["default", "underline"] },
	},
	parameters: {
		controls: {
			include: [
				"activateOnFocus",
				"defaultValue",
				"disabled",
				"endSlot",
				"orientation",
				"size",
				"startSlot",
				"variant",
			],
		},
	},
	decorators: [
		(Story) => (
			<Box maxWidth="48rem" width="100%">
				<Story />
			</Box>
		),
	],
} satisfies Meta<TabsPlaygroundArgs>;

export default meta;
type Story = StoryObj<TabsPlaygroundArgs>;

export const Playground: Story = {
	render: (args) => <ExampleTabs {...args} />,
};

export const Variants: Story = {
	parameters: { controls: { disable: true } },
	render: () => (
		<Specimens>
			{(["default", "underline"] as const).map((variant) => (
				<Specimen fill key={variant} label={variant}>
					<ExampleTabs variant={variant} />
				</Specimen>
			))}
		</Specimens>
	),
};

export const Sizes: Story = {
	parameters: { controls: { disable: true } },
	render: () => (
		<Specimens>
			{(["sm", "md", "lg"] as const).map((size) => (
				<Specimen key={size} label={size}>
					<ExampleTabs size={size} />
				</Specimen>
			))}
		</Specimens>
	),
};

export const Orientations: Story = {
	parameters: { controls: { disable: true } },
	render: () => (
		<Specimens>
			{(["horizontal", "vertical"] as const).map((orientation) => (
				<Specimen fill key={orientation} label={orientation}>
					<Box data-testid={`${orientation}-underline-tabs`} width="100%">
						<ExampleTabs orientation={orientation} variant="underline" />
					</Box>
				</Specimen>
			))}
		</Specimens>
	),
};

export const States: Story = {
	parameters: { controls: { disable: true } },
	render: () => (
		<Specimens>
			<Specimen label="Selected, unselected, and disabled">
				<Tabs.Root defaultValue="selected">
					<Tabs.List>
						<Tabs.Tab startSlot={<IconFolder size="1em" aria-hidden />} value="selected">
							Selected
						</Tabs.Tab>
						<Tabs.Tab startSlot={<IconSettings size="1em" aria-hidden />} value="unselected">
							Unselected
						</Tabs.Tab>
						<Tabs.Tab disabled value="disabled">
							Disabled
						</Tabs.Tab>
					</Tabs.List>
				</Tabs.Root>
			</Specimen>
		</Specimens>
	),
};

function ExampleTabs({
	activateOnFocus = false,
	defaultValue = "overview",
	disabled = false,
	endSlot,
	orientation = "horizontal",
	size = "md",
	startSlot,
	variant = "default",
}: ExampleTabsProps) {
	return (
		<Tabs.Root
			key={`${defaultValue}-${orientation}-${size}-${variant}`}
			defaultValue={defaultValue}
			orientation={orientation}
			size={size}
			variant={variant}
		>
			<Tabs.List activateOnFocus={activateOnFocus}>
				<Tabs.Tab endSlot={endSlot} startSlot={startSlot} value="overview">
					Overview
				</Tabs.Tab>
				<Tabs.Tab value="projects">Projects</Tabs.Tab>
				<Tabs.Tab disabled={disabled} value="account">
					Account
				</Tabs.Tab>
			</Tabs.List>
			<Tabs.Content>
				<Tabs.Panel value="overview">
					<Text>Workspace stats and recent activity.</Text>
				</Tabs.Panel>
				<Tabs.Panel value="projects">
					<Text>Milestones, deadlines, and project ownership.</Text>
				</Tabs.Panel>
				<Tabs.Panel value="account">
					<Text>Profile details and account preferences.</Text>
				</Tabs.Panel>
			</Tabs.Content>
		</Tabs.Root>
	);
}
