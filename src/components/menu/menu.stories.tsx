import type { Meta, StoryObj } from "@storybook/react-vite";
import {
	IconArchive,
	IconArrowExternal,
	IconBookOpen,
	IconDuplicateSticky,
	IconEnvelopeSimple,
	IconFilePlus,
	IconLink,
	IconMeter,
	IconPencil,
	IconShareAndroid,
	IconTrash,
} from "fyicons";
import type { ReactNode } from "react";
import { Button } from "@/components/button/button";
import { Stack } from "@/components/layout";
import { Specimen, Specimens } from "@/components/storybook/specimen";
import {
	Menu,
	type MenuItemProps,
	type MenuItemSize,
	type MenuItemVariant,
	type MenuRootProps,
} from "./menu";

type Side = "top" | "right" | "bottom" | "left";
type Align = "start" | "center" | "end";
type MenuStoryArgs = {
	_side: Side;
	_align: Align;
	defaultOpen: boolean;
	_showShortcuts: boolean;
	_showSelectionItems: boolean;
	_disabledItem: boolean;
	_itemVariant: MenuItemVariant;
	size: MenuItemSize;
};

const meta = {
	title: "Components/Menu",
	args: {
		_side: "bottom",
		_align: "start",
		defaultOpen: true,
		_showShortcuts: true,
		_showSelectionItems: true,
		_disabledItem: true,
		_itemVariant: "default",
		size: "md",
	},
	argTypes: {
		_side: { control: "inline-radio", options: ["top", "right", "bottom", "left"] },
		_align: { control: "inline-radio", options: ["start", "center", "end"] },
		_itemVariant: { control: "select", options: ["default", "primary", "error"] },
		size: { control: "inline-radio", options: ["sm", "md", "lg"] },
	},
} satisfies Meta<MenuStoryArgs>;

export default meta;
type Story = StoryObj<MenuStoryArgs>;

function ExampleMenu({
	children,
	trigger,
	...props
}: Omit<MenuRootProps, "children"> & { children: ReactNode; trigger: string }) {
	return (
		<Menu.Root {...props}>
			<Menu.Trigger render={<Button endSlot={<Menu.TriggerIcon />} variant="neutral" />}>
				{trigger}
			</Menu.Trigger>
			<Menu.Popup positionerProps={{ align: "start" }}>{children}</Menu.Popup>
		</Menu.Root>
	);
}

function Row({ icon, label, ...props }: MenuItemProps & { icon?: ReactNode; label: string }) {
	return (
		<Menu.Item {...props}>
			{icon ? <Menu.ItemIcon>{icon}</Menu.ItemIcon> : null}
			<Menu.ItemLabel>{label}</Menu.ItemLabel>
		</Menu.Item>
	);
}

export const Playground: Story = {
	render: (args) => (
		<Menu.Root key={JSON.stringify(args)} defaultOpen={args.defaultOpen} size={args.size}>
			<Menu.Trigger render={<Button endSlot={<Menu.TriggerIcon />} variant="neutral" />}>
				Open menu
			</Menu.Trigger>
			<Menu.Popup positionerProps={{ side: args._side, align: args._align }}>
				{(
					[
						["New file", IconFilePlus, "⌘N"],
						["Duplicate", IconDuplicateSticky, "⌘D"],
					] as const
				).map(([label, Glyph, shortcut]) => (
					<Menu.Item key={label} variant={args._itemVariant}>
						<Menu.ItemIcon>
							<Glyph size="1em" />
						</Menu.ItemIcon>
						<Menu.ItemLabel>{label}</Menu.ItemLabel>
						{args._showShortcuts ? <Menu.ItemShortcut>{shortcut}</Menu.ItemShortcut> : null}
					</Menu.Item>
				))}
				<Row
					disabled={args._disabledItem}
					icon={<IconArchive size="1em" />}
					label="Move to archive"
					variant={args._itemVariant}
				/>
				{args._showSelectionItems ? <SelectionItems /> : null}
			</Menu.Popup>
		</Menu.Root>
	),
};

function SelectionItems() {
	return (
		<>
			<Menu.Separator />
			<Menu.Group>
				<Menu.GroupLabel>View</Menu.GroupLabel>
				<Menu.CheckboxItem defaultChecked>
					<Menu.ItemLabel>Show sidebar</Menu.ItemLabel>
				</Menu.CheckboxItem>
				<Menu.SwitchItem defaultChecked>
					<Menu.ItemLabel>Auto save</Menu.ItemLabel>
				</Menu.SwitchItem>
			</Menu.Group>
			<Menu.Separator />
			<Menu.Group>
				<Menu.GroupLabel>Sort by</Menu.GroupLabel>
				<Menu.RadioGroup defaultValue="updated">
					<Menu.RadioItem value="updated">
						<Menu.ItemLabel>Last updated</Menu.ItemLabel>
					</Menu.RadioItem>
					<Menu.RadioItem value="name">
						<Menu.ItemLabel>Name</Menu.ItemLabel>
					</Menu.RadioItem>
				</Menu.RadioGroup>
			</Menu.Group>
		</>
	);
}

export const Examples: Story = {
	parameters: { controls: { disable: true } },
	render: () => (
		<Specimens>
			<Specimen label="Item variants">
				<ExampleMenu trigger="Project actions">
					<Row icon={<IconFilePlus size="1em" />} label="Default item" />
					<Row icon={<IconPencil size="1em" />} label="Primary item" variant="primary" />
					<Row icon={<IconArchive size="1em" />} label="Disabled item" disabled />
					<Row icon={<IconTrash size="1em" />} label="Error item" variant="error" />
				</ExampleMenu>
			</Specimen>
			<Specimen label="Links and submenus">
				<ExampleMenu trigger="Resources">
					<Menu.LinkItem href="#documentation">
						<Menu.ItemIcon>
							<IconBookOpen size="1em" />
						</Menu.ItemIcon>
						<Menu.ItemLabel>Documentation</Menu.ItemLabel>
						<Menu.ItemShortcut>
							<IconArrowExternal size="1em" aria-hidden />
						</Menu.ItemShortcut>
					</Menu.LinkItem>
					<Menu.SubmenuRoot>
						<Menu.SubmenuTrigger openOnHover>
							<Menu.ItemIcon>
								<IconShareAndroid size="1em" />
							</Menu.ItemIcon>
							<Menu.ItemLabel>Share</Menu.ItemLabel>
						</Menu.SubmenuTrigger>
						<Menu.Popup positionerProps={{ align: "start", side: "inline-end" }}>
							<Row icon={<IconLink size="1em" />} label="Copy link" />
							<Row icon={<IconEnvelopeSimple size="1em" />} label="Email" />
						</Menu.Popup>
					</Menu.SubmenuRoot>
				</ExampleMenu>
			</Specimen>
			<Specimen label="Checkbox, switch, and radio items">
				<ExampleMenu trigger="View options">
					<SelectionItems />
				</ExampleMenu>
			</Specimen>
			<Specimen label="Collapsible group">
				<ExampleMenu trigger="Account">
					<Menu.CollapsibleGroup defaultOpen>
						<Menu.CollapsibleGroupTrigger>
							<Menu.ItemIcon>
								<IconMeter size="1em" />
							</Menu.ItemIcon>
							<Menu.ItemLabel>Usage remaining</Menu.ItemLabel>
						</Menu.CollapsibleGroupTrigger>
						<Menu.CollapsibleGroupPanel>
							<Menu.Item closeOnClick={false}>
								<Menu.ItemLabel>Weekly</Menu.ItemLabel>
								<Menu.ItemShortcut>93% Aug 3</Menu.ItemShortcut>
							</Menu.Item>
							<Menu.LinkItem href="#upgrade">
								<Menu.ItemLabel>Upgrade for more usage</Menu.ItemLabel>
							</Menu.LinkItem>
						</Menu.CollapsibleGroupPanel>
					</Menu.CollapsibleGroup>
					<Menu.Separator />
					<Row label="Log out" variant="error" />
				</ExampleMenu>
			</Specimen>
		</Specimens>
	),
};

export const Positioning: Story = {
	parameters: { controls: { disable: true } },
	render: () => (
		<Specimens>
			{(["top", "right", "bottom", "left"] as const).map((side) => (
				<Specimen key={side} label={side}>
					<Stack orientation="horizontal" gap={3} wrap="wrap" align="center">
						{(["start", "center", "end"] as const).map((align) => (
							<Menu.Root key={align}>
								<Menu.Trigger
									render={<Button endSlot={<Menu.TriggerIcon />} size="sm" variant="neutral" />}
								>
									{align}
								</Menu.Trigger>
								<Menu.Popup positionerProps={{ side, align }}>
									<Row label="Rename" />
									<Row label="Duplicate" />
								</Menu.Popup>
							</Menu.Root>
						))}
					</Stack>
				</Specimen>
			))}
		</Specimens>
	),
};
