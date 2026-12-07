import { IconArrowRight, IconBlueprint, IconCopy, IconFolderOpen } from "fyicons";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Avatar } from "@/components/avatar/avatar";
import { Badge } from "@/components/badge/badge";
import { Box } from "@/components/layout/layout";
import { Specimen, Specimens } from "@/components/storybook/specimen";
import { Text } from "@/components/text/text";
import { Item, type ItemDescriptionLayout, type ItemProps, type ItemVariant } from "./item";

const startSlotOptions = {
	None: undefined,
	Blueprint: <IconBlueprint aria-hidden size="1.25em" />,
	Folder: <IconFolderOpen aria-hidden size="1.25em" />,
	Avatar: <Avatar initials="AL" name="Ada Lovelace" shape="rounded" size={8} />,
};

const endSlotOptions = {
	None: undefined,
	Badge: (
		<Badge hue="accent" size="sm" variant="subtle">
			Beta
		</Badge>
	),
	Copy: <IconCopy aria-hidden size="1em" />,
	Arrow: <IconArrowRight aria-hidden size="1em" />,
	Kbd: (
		<Text color="muted" render={<kbd />} size="1">
			⌘K
		</Text>
	),
};

const descriptionLayouts = [
	"stack",
	"inline",
	"inline-wrap",
] as const satisfies readonly ItemDescriptionLayout[];
const itemVariants = ["default", "embedded"] as const satisfies readonly ItemVariant[];

type ItemStoryArgs = ItemProps & {
	_startSlot: keyof typeof startSlotOptions;
	_endSlot: keyof typeof endSlotOptions;
};

const meta = {
	title: "Components/Item",
	component: Item,
	args: {
		_endSlot: "Badge",
		_startSlot: "Blueprint",
		description: "Organize files, tasks, and collaborators in one place.",
		descriptionLayout: "stack",
		label: "Projects",
		variant: "default",
	},
	argTypes: {
		_endSlot: { control: "select", options: Object.keys(endSlotOptions) },
		_startSlot: { control: "select", options: Object.keys(startSlotOptions) },
		description: { control: "text" },
		descriptionLayout: { control: "inline-radio", options: descriptionLayouts },
		label: { control: "text" },
		variant: { control: "inline-radio", options: itemVariants },
	},
	decorators: [
		(Story) => (
			<Box maxWidth="28rem">
				<Story />
			</Box>
		),
	],
	parameters: {
		controls: {
			include: ["label", "description", "descriptionLayout", "variant", "_startSlot", "_endSlot"],
		},
		docs: {
			description: {
				component:
					"A closed media-row layout for a leading visual, label, optional description, and trailing slot. Not a selectable menu item — Menu owns those rows.",
			},
		},
	},
} satisfies Meta<ItemStoryArgs>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
	render: ({ _endSlot, _startSlot, description, descriptionLayout, label, variant }) => (
		<Item
			description={description}
			descriptionLayout={descriptionLayout}
			endSlot={endSlotOptions[_endSlot]}
			label={label}
			startSlot={startSlotOptions[_startSlot]}
			variant={variant}
		/>
	),
};

export const Layouts: Story = {
	parameters: { controls: { disable: true } },
	render: () => (
		<Specimens>
			{descriptionLayouts.map((layout) => (
				<Specimen key={layout} label={layout} fill>
					<Item
						description={
							layout === "inline-wrap"
								? "A longer supporting line that can continue onto the next row when space is tight."
								: "Supporting detail for the primary label."
						}
						descriptionLayout={layout}
						endSlot={
							<Badge hue="neutral" size="sm" variant="subtle">
								Optional
							</Badge>
						}
						label="Item label"
						startSlot={<IconBlueprint aria-hidden size="1.25em" />}
					/>
				</Specimen>
			))}
		</Specimens>
	),
};

export const Examples: Story = {
	parameters: { controls: { disable: true } },
	render: () => (
		<Specimens>
			<Specimen label="Avatar media" fill>
				<Item
					description="Last active 2 hours ago"
					descriptionLayout="inline"
					endSlot={<IconArrowRight aria-hidden size="1em" />}
					label="Ada Lovelace"
					startSlot={<Avatar initials="AL" name="Ada Lovelace" shape="rounded" size={8} />}
				/>
			</Specimen>
			<Specimen label="Link row" fill>
				<Item
					description="Overview of your account and recent activity."
					label="Dashboard"
					render={<a href="#dashboard" />}
					startSlot={<IconBlueprint aria-hidden size="1.25em" />}
					endSlot={<IconArrowRight aria-hidden size="1em" />}
				/>
			</Specimen>
			<Specimen label="Label only" fill>
				<Item label="Notifications" endSlot={<IconCopy aria-hidden size="1em" />} />
			</Specimen>
			<Specimen label="Embedded" fill>
				<Item
					variant="embedded"
					label="Workspace storage"
					description="Row chrome owned elsewhere"
				/>
			</Specimen>
		</Specimens>
	),
};
