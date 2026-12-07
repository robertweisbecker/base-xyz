import type { Meta, StoryObj } from "@storybook/react-vite";
import x from "@stylexjs/atoms";
import { Avatar } from "@/components/avatar/avatar";
import { Field, type FieldRootProps } from "@/components/field/field";
import { Item } from "@/components/item/item";
import { Stack } from "@/components/layout/layout";
import { Specimen, Specimens } from "@/components/storybook/specimen";
import { userOptions, userSelectItems, type UserOption } from "@/components/storybook/user-options";
import { Text } from "@/components/text/text";
import {
	Select,
	type SelectItemVariant,
	type SelectPositionerProps,
	type SelectRootProps,
	type SelectTriggerVariant,
} from "./select";

const positionings = {
	"item-aligned": { alignItemWithTrigger: true },
	"bottom-start": { align: "start", alignItemWithTrigger: false, side: "bottom" },
	"bottom-end": { align: "end", alignItemWithTrigger: false, side: "bottom" },
	"top-start": { align: "start", alignItemWithTrigger: false, side: "top" },
} satisfies Record<string, SelectPositionerProps>;

type PlaygroundArgs = {
	disabled: boolean;
	_invalid: boolean;
	_itemVariant: SelectItemVariant;
	_label: string;
	multiple: boolean;
	_placeholder: string;
	_positioning: keyof typeof positionings;
	readOnly: boolean;
	required: boolean;
	_size: NonNullable<SelectRootProps<string>["size"]>;
	_variant: SelectTriggerVariant;
};

const meta: Meta<PlaygroundArgs> = {
	title: "Components/Select",
	args: {
		disabled: false,
		_invalid: false,
		_itemVariant: "primary",
		_label: "Framework",
		multiple: false,
		_placeholder: "Select a framework",
		_positioning: "item-aligned",
		readOnly: false,
		required: false,
		_size: "md",
		_variant: "default",
	},
	argTypes: {
		_itemVariant: { control: "select", options: ["default", "primary", "error"] },
		_positioning: { control: "select", options: Object.keys(positionings) },
		_size: { control: "select", options: ["sm", "md", "lg"] },
		_variant: { control: "select", options: ["default", "inline"] },
	},
};

export default meta;
type Story = StoryObj<PlaygroundArgs>;

const frameworkItems = ["React", "Vue", "Angular", "Svelte", "Solid", "Preact"].map((value) => ({
	label: value,
	value,
}));

/** Hidden selections read `+N more` after the first value. */
function formatMultiple(value: string[]) {
	return value.length > 1
		? `${value[0]} +${value.length - 1} more`
		: (value[0] ?? "Select frameworks");
}

function FrameworkSelect({
	field,
	itemVariant,
	label,
	multiple = false,
	placeholder,
	positioning = "item-aligned",
	variant,
	...props
}: Omit<SelectRootProps<string, boolean>, "items"> & {
	field?: FieldRootProps;
	itemVariant?: SelectItemVariant;
	label: string;
	placeholder?: string;
	positioning?: keyof typeof positionings;
	variant?: SelectTriggerVariant;
}) {
	return (
		<Field.Root key={String(multiple)} xstyle={x.width["fit-content"]} {...field}>
			<Select.Root<string, boolean> items={frameworkItems} multiple={multiple} {...props}>
				{label ? <Select.Label>{label}</Select.Label> : null}
				<Select.Trigger
					aria-label={label || "Framework"}
					placeholder={placeholder}
					variant={variant}
				>
					{multiple ? formatMultiple : undefined}
				</Select.Trigger>
				<Select.Popup positionerProps={positionings[positioning]}>
					<Select.List>
						{frameworkItems.map((item) => (
							<Select.Item key={item.value} value={item.value} variant={itemVariant}>
								{item.label}
							</Select.Item>
						))}
					</Select.List>
				</Select.Popup>
			</Select.Root>
		</Field.Root>
	);
}

export const Playground: Story = {
	render: ({
		disabled,
		_invalid,
		_itemVariant,
		_label,
		multiple,
		_placeholder,
		_positioning,
		_size,
		_variant,
		...props
	}) => (
		<FrameworkSelect
			{...props}
			defaultValue={multiple ? ["React", "Svelte"] : undefined}
			field={{ disabled, invalid: _invalid }}
			itemVariant={_itemVariant}
			label={_label.trim()}
			multiple={multiple}
			placeholder={_placeholder}
			positioning={_positioning}
			size={_size}
			variant={_variant}
		/>
	),
};

export const Sizes: Story = {
	parameters: { controls: { disable: true } },
	render: () => (
		<Specimens>
			{(["sm", "md", "lg"] as const).map((size) => (
				<Specimen key={size} label={size}>
					<FrameworkSelect defaultValue="React" label="Framework" size={size} />
				</Specimen>
			))}
		</Specimens>
	),
};

export const States: Story = {
	parameters: { controls: { disable: true } },
	render: () => (
		<Specimens>
			<Specimen label="Empty">
				<FrameworkSelect label="Framework" placeholder="Choose a framework" />
			</Specimen>
			<Specimen label="Selected">
				<FrameworkSelect defaultValue="React" label="Framework" />
			</Specimen>
			<Specimen label="Multiple">
				<FrameworkSelect defaultValue={["React", "Vue", "Solid"]} label="Frameworks" multiple />
			</Specimen>
			<Specimen label="Invalid">
				<FrameworkSelect field={{ invalid: true }} label="Framework" />
			</Specimen>
			<Specimen label="Required">
				<FrameworkSelect required label="Framework" />
			</Specimen>
			<Specimen label="Read-only">
				<FrameworkSelect defaultValue="React" readOnly label="Framework" />
			</Specimen>
			<Specimen label="Disabled">
				<FrameworkSelect defaultValue="React" field={{ disabled: true }} label="Framework" />
			</Specimen>
		</Specimens>
	),
};

const produceGroups = [
	{ label: "Fruit", items: ["Apple", "Banana", "Cherry"] },
	{ label: "Vegetables", items: ["Carrot", "Lettuce", "Spinach"] },
];
const timeZones = [
	"Pacific/Honolulu",
	"America/Anchorage",
	"America/Los_Angeles",
	"America/Denver",
	"America/Chicago",
	"America/New_York",
	"America/Sao_Paulo",
	"Europe/London",
	"Europe/Paris",
	"Europe/Athens",
	"Africa/Cairo",
	"Asia/Dubai",
	"Asia/Kolkata",
	"Asia/Bangkok",
	"Asia/Singapore",
	"Asia/Tokyo",
	"Australia/Sydney",
	"Pacific/Auckland",
];
const campaignItems = ["product launch", "brand campaign", "customer newsletter"].map((label) => ({
	label,
	value: label,
}));
const audienceItems = ["North America", "Europe", "a global audience"].map((label) => ({
	label,
	value: label,
}));

export const Options: Story = {
	parameters: { controls: { disable: true } },
	render: () => (
		<Specimens>
			<Specimen label="Grouped options">
				<Select.Root<string>>
					<Select.Trigger aria-label="Produce" placeholder="Select produce" />
					<Select.Popup>
						<Select.List>
							{produceGroups.map((group, index) => (
								<div key={group.label}>
									{index > 0 ? <Select.Separator /> : null}
									<Select.Group label={group.label}>
										{group.items.map((item) => (
											<Select.Item key={item} value={item}>
												{item}
											</Select.Item>
										))}
									</Select.Group>
								</div>
							))}
						</Select.List>
					</Select.Popup>
				</Select.Root>
			</Specimen>
			<Specimen label="Long list with scroll arrows">
				<Select.Root<string> defaultValue="America/New_York">
					<Select.Trigger aria-label="Time zone" />
					<Select.Popup positionerProps={{ alignItemWithTrigger: false }}>
						<Select.List>
							{timeZones.map((zone) => (
								<Select.Item key={zone} value={zone}>
									{zone}
								</Select.Item>
							))}
						</Select.List>
					</Select.Popup>
				</Select.Root>
			</Specimen>
			<Specimen label="Object values">
				<Select.Root<UserOption>
					defaultValue={userOptions[0]}
					isItemEqualToValue={(item, value) => item.id === value.id}
					itemToStringLabel={(user) => user.name}
					itemToStringValue={(user) => user.id}
					items={userSelectItems}
				>
					<Select.Trigger aria-label="Assignee" xstyle={x.height.auto}>
						{(user: UserOption | null) =>
							user ? (
								<Item
									align="center"
									label={user.name}
									description={user.email}
									render={<span />}
									startSlot={<Avatar initials={user.initials} shape="rounded" size={8} />}
									variant="embedded"
								/>
							) : (
								"Select a person"
							)
						}
					</Select.Trigger>
					<Select.Popup>
						<Select.List>
							{userOptions.map((user) => (
								<Select.Item key={user.id} label={user.name} value={user}>
									<Item
										align="center"
										description={user.email}
										label={user.name}
										startSlot={<Avatar initials={user.initials} shape="rounded" size={8} />}
										variant="embedded"
									/>
								</Select.Item>
							))}
						</Select.List>
					</Select.Popup>
				</Select.Root>
			</Specimen>
			<Specimen label="Inline with backdrop">
				<Stack orientation="horizontal" gap={1} wrap="wrap" align="baseline">
					<Text>Plan a</Text>
					<InlineSelect defaultValue="product launch" items={campaignItems} label="Campaign type" />
					<Text>for</Text>
					<InlineSelect items={audienceItems} label="Audience" placeholder="choose an audience" />
				</Stack>
			</Specimen>
		</Specimens>
	),
};

function InlineSelect({
	defaultValue,
	items,
	label,
	placeholder,
}: {
	defaultValue?: string;
	items: { label: string; value: string }[];
	label: string;
	placeholder?: string;
}) {
	return (
		<Select.Root<string> defaultValue={defaultValue} items={items}>
			<Select.Trigger aria-label={label} placeholder={placeholder} variant="inline" />
			<Select.Popup backdrop>
				<Select.List>
					{items.map((item) => (
						<Select.Item key={item.value} value={item.value}>
							{item.label}
						</Select.Item>
					))}
				</Select.List>
			</Select.Popup>
		</Select.Root>
	);
}
