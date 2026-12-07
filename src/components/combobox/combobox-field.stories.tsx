import type { Meta, StoryObj } from "@storybook/react-vite";
import x from "@stylexjs/atoms";
import {
	Fragment,
	useRef,
	useState,
	type FocusEvent,
	type KeyboardEvent,
	type ReactNode,
} from "react";
import { Avatar } from "@/components/avatar/avatar";
import { Field } from "@/components/field/field";
import { Item } from "@/components/item/item";
import { Stack } from "@/components/layout/layout";
import { Specimen, Specimens } from "@/components/storybook/specimen";
import { userOptions, type UserOption } from "@/components/storybook/user-options";
import { Text } from "@/components/text/text";
import {
	Combobox,
	type ComboboxInputProps,
	type ComboboxItemVariant,
	type ComboboxRootProps,
} from "./combobox-field";

const frameworks = ["React", "Vue", "Svelte", "Solid", "Preact", "Qwik", "Angular"];
const languages = ["JavaScript", "TypeScript", "Python", "Rust", "Go", "Swift", "Kotlin"];

type PlaygroundArgs = {
	disabled: boolean;
	_invalid: boolean;
	_itemVariant: ComboboxItemVariant;
	_label: string;
	_placeholder: string;
	readOnly: boolean;
	required: boolean;
	size: NonNullable<ComboboxRootProps<string>["size"]>;
};

const meta = {
	title: "Components/Combobox",
	args: {
		disabled: false,
		_invalid: false,
		_itemVariant: "default",
		_label: "Framework",
		_placeholder: "Filter frameworks…",
		readOnly: false,
		required: false,
		size: "md",
	},
	argTypes: {
		_itemVariant: { control: "select", options: ["default", "primary", "error"] },
		size: { control: "inline-radio", options: ["sm", "md", "lg"] },
	},
} satisfies Meta<PlaygroundArgs>;

export default meta;
type Story = StoryObj<PlaygroundArgs>;

type LabelProps<Value> = Pick<
	ComboboxRootProps<Value, boolean>,
	"itemToStringLabel" | "itemToStringValue"
>;

function labelOf<Value>(item: Value, { itemToStringLabel }: LabelProps<Value>) {
	return itemToStringLabel?.(item) ?? String(item);
}

function keyOf<Value>(item: Value, props: LabelProps<Value>) {
	return props.itemToStringValue?.(item) ?? labelOf(item, props);
}

type SharedProps<Value> = {
	itemVariant?: ComboboxItemVariant;
	items: readonly Value[];
	label: ReactNode;
	placeholder?: string;
	renderItem?: (item: Value) => ReactNode;
	creatableItem?: Value;
};

function Options<Value>({
	creatableItem,
	itemVariant,
	renderItem,
	...props
}: Omit<SharedProps<Value>, "items" | "label"> & LabelProps<Value>) {
	return (
		<Combobox.Popup>
			<Combobox.Empty>No matching options.</Combobox.Empty>
			<Combobox.List>
				{(item: Value) => (
					<Combobox.Item
						creatable={creatableItem !== undefined && item === creatableItem}
						key={keyOf(item, props)}
						value={item}
						variant={itemVariant}
					>
						{renderItem?.(item) ?? labelOf(item, props)}
					</Combobox.Item>
				)}
			</Combobox.List>
		</Combobox.Popup>
	);
}

function SingleCombobox<Value>({
	disabled,
	invalid,
	itemVariant,
	items,
	label,
	placeholder = "Choose an option",
	renderItem,
	...props
}: Omit<ComboboxRootProps<Value>, "children" | "items"> &
	SharedProps<Value> & { invalid?: boolean }) {
	return (
		<Field.Root disabled={disabled} invalid={invalid}>
			<Combobox.Root<Value> items={items} {...props}>
				<Combobox.Label>{label}</Combobox.Label>
				<Combobox.InputGroup>
					<Combobox.Input placeholder={placeholder} />
				</Combobox.InputGroup>
				<Options itemVariant={itemVariant} renderItem={renderItem} {...props} />
			</Combobox.Root>
		</Field.Root>
	);
}

type MultipleProps<Value> = Omit<
	ComboboxRootProps<Value, true>,
	"children" | "items" | "multiple"
> &
	SharedProps<Value> & {
		chipPlacement?: "inside" | "outside";
		expandChips?: "input-focus" | "always";
		inputProps?: ComboboxInputProps;
		maxVisibleChips?: number;
		renderChip?: (item: Value) => ReactNode;
	};

function MultipleCombobox<Value>({
	chipPlacement = "inside",
	creatableItem,
	disabled,
	expandChips,
	inputProps,
	itemVariant,
	items,
	label,
	maxVisibleChips,
	placeholder = "Choose options",
	renderChip,
	renderItem,
	...props
}: MultipleProps<Value>) {
	const anchor = useRef<HTMLDivElement>(null);
	const [focusWithin, setFocusWithin] = useState(false);
	const limit =
		expandChips === "always" || (expandChips === "input-focus" && focusWithin)
			? undefined
			: maxVisibleChips;
	const focusProps = {
		onFocusCapture: () => setFocusWithin(true),
		onBlurCapture: (event: FocusEvent<HTMLDivElement>) =>
			setFocusWithin(event.currentTarget.contains(event.relatedTarget)),
	};

	function chips(values: Value[]) {
		const visible = limit === undefined ? values : values.slice(0, limit);
		const hidden = values.length - visible.length;
		return (
			<>
				{visible.map((value) => {
					const text = labelOf(value, props);
					return (
						<Fragment key={keyOf(value, props)}>
							{renderChip?.(value) ?? (
								<Combobox.Chip
									aria-label={text}
									endSlot={<Combobox.ChipRemove aria-label={`Remove ${text}`} />}
								>
									{text}
								</Combobox.Chip>
							)}
						</Fragment>
					);
				})}
				{hidden > 0 ? (
					<Combobox.ChipOverflow
						anchor={anchor}
						label={visible.length === 0 ? `${hidden} selected` : `+${hidden} more`}
					>
						{values.map((value) => labelOf(value, props)).join(", ")}
					</Combobox.ChipOverflow>
				) : null}
			</>
		);
	}

	return (
		<Field.Root disabled={disabled}>
			<Combobox.Root<Value, true> items={items} multiple {...props}>
				<Combobox.Label>{label}</Combobox.Label>
				{chipPlacement === "inside" ? (
					<Combobox.InputGroup ref={anchor} variant="chips" {...focusProps}>
						<Combobox.Chips>
							<Combobox.Value>
								{(values: Value[]) => (
									<>
										{chips(values)}
										<Combobox.Input
											{...inputProps}
											placeholder={values.length > 0 ? "" : placeholder}
										/>
									</>
								)}
							</Combobox.Value>
						</Combobox.Chips>
					</Combobox.InputGroup>
				) : (
					<Combobox.Chips xstyle={[x.alignItems.stretch, x.flexDirection.column]} {...focusProps}>
						<Combobox.Value>
							{(values: Value[]) => (
								<>
									<Stack orientation="horizontal" gap={1} wrap="wrap" align="center">
										{values.length > 0 ? (
											chips(values)
										) : (
											<Text size="1" color="muted">
												No selections
											</Text>
										)}
									</Stack>
									<Combobox.InputGroup ref={anchor}>
										<Combobox.Input {...inputProps} placeholder={placeholder} />
									</Combobox.InputGroup>
								</>
							)}
						</Combobox.Value>
					</Combobox.Chips>
				)}
				<Options
					creatableItem={creatableItem}
					itemVariant={itemVariant}
					renderItem={renderItem}
					{...props}
				/>
			</Combobox.Root>
		</Field.Root>
	);
}

export const Playground: Story = {
	render: ({ _invalid, _itemVariant, _label, _placeholder, ...props }) => (
		<SingleCombobox
			{...props}
			invalid={_invalid}
			itemVariant={_itemVariant}
			items={frameworks}
			label={_label}
			placeholder={_placeholder}
		/>
	),
};

export const Sizes: Story = {
	parameters: { controls: { disable: true } },
	render: () => (
		<Specimens>
			{(["sm", "md", "lg"] as const).map((size) => (
				<Specimen key={size} label={size} fill>
					<SingleCombobox label="Framework" items={frameworks} size={size} />
				</Specimen>
			))}
		</Specimens>
	),
};

export const States: Story = {
	parameters: { controls: { disable: true } },
	render: () => (
		<Specimens>
			{(
				[
					["Disabled", { disabled: true }],
					["Read only", { readOnly: true }],
					["Required", { required: true }],
					["Invalid", { invalid: true }],
				] as const
			).map(([label, state]) => (
				<Specimen key={label} label={label} fill>
					<SingleCombobox {...state} items={frameworks} label="Framework" />
				</Specimen>
			))}
			<Specimen label="Empty" fill>
				<SingleCombobox items={[]} label="Framework" />
			</Specimen>
		</Specimens>
	),
};

export const Multiple: Story = {
	parameters: { controls: { disable: true } },
	render: () => (
		<Specimens>
			{(
				[
					[
						"Chips inside, expand on input focus",
						{ maxVisibleChips: 2, expandChips: "input-focus" },
					],
					["Chips outside", { maxVisibleChips: 2, chipPlacement: "outside" }],
					["Fixed limit", { maxVisibleChips: 2 }],
					["Always expanded", { maxVisibleChips: 2, expandChips: "always" }],
					["Zero visible chips", { maxVisibleChips: 0 }],
					["No limit", {}],
				] as const
			).map(([label, options]) => (
				<Specimen key={label} label={label} fill>
					<MultipleCombobox
						{...options}
						defaultValue={languages.slice(0, 4)}
						items={languages}
						label="Programming languages"
						placeholder="Filter languages…"
					/>
				</Specimen>
			))}
			<Specimen label="Controlled" fill>
				<ControlledMultiple />
			</Specimen>
			<Specimen label="Object values" fill>
				<MultipleCombobox<UserOption>
					defaultValue={userOptions.slice(0, 2)}
					isItemEqualToValue={(item, value) => item.id === value.id}
					itemToStringLabel={(user) => `${user.name} ${user.email}`}
					itemToStringValue={(user) => user.id}
					items={userOptions}
					label="Reviewers"
					placeholder="Search people…"
					renderChip={(user) => (
						<Combobox.Chip
							aria-label={`${user.name} ${user.email}`}
							startSlot={<Avatar aria-hidden initials={user.initials} size={5} shape="rounded" />}
							endSlot={<Combobox.ChipRemove aria-label={`Remove ${user.name}`} />}
						>
							{user.name}
						</Combobox.Chip>
					)}
					renderItem={(user) => (
						<Item
							description={user.email}
							label={user.name}
							startSlot={<Avatar initials={user.initials} size={8} />}
							variant="embedded"
						/>
					)}
				/>
			</Specimen>
		</Specimens>
	),
};

function ControlledMultiple() {
	const [value, setValue] = useState(["TypeScript", "Rust", "Go", "Swift"]);
	return (
		<MultipleCombobox
			label="Controlled languages"
			items={languages}
			placeholder="Filter languages…"
			value={value}
			onValueChange={setValue}
			maxVisibleChips={2}
			expandChips="input-focus"
		/>
	);
}

export const CreatableTags: Story = {
	parameters: { controls: { disable: true } },
	render: () => <CreatableTagsExample />,
};

const collator = new Intl.Collator(undefined, {
	sensitivity: "base",
	usage: "search",
	ignorePunctuation: true,
});

function CreatableTagsExample() {
	const [created, setCreated] = useState<string[]>([]);
	const [inputValue, setInputValue] = useState("");
	const [selected, setSelected] = useState<string[]>([]);
	const highlighted = useRef<string | undefined>(undefined);
	const available = [...new Set(["Codex", "Claude", "Cursor", "Zed", ...created])];
	const query = inputValue.trim();
	const match = available.find((item) => collator.compare(item, query) === 0);
	const creatableItem = query !== "" && match === undefined ? query : undefined;

	function commit(item: string | undefined) {
		if (item === undefined) return;
		if (item === creatableItem) setCreated((items) => [...items, item]);
		setSelected((items) => (items.includes(item) ? items : [...items, item]));
		setInputValue("");
	}

	function handleKeyDown(event: KeyboardEvent<HTMLInputElement>) {
		if (event.nativeEvent.isComposing || event.nativeEvent.keyCode === 229) return;
		if (event.key === "," || (event.key === "Enter" && highlighted.current === undefined)) {
			event.preventDefault();
			commit(match ?? creatableItem);
		}
	}

	return (
		<Stack gap={2}>
			<MultipleCombobox
				inputValue={inputValue}
				items={creatableItem === undefined ? available : [...available, creatableItem]}
				creatableItem={creatableItem}
				label="Harness"
				placeholder="Type to choose…"
				value={selected}
				inputProps={{ id: "creatable-input", onKeyDown: handleKeyDown }}
				onInputValueChange={setInputValue}
				onItemHighlighted={(item) => {
					highlighted.current = item;
				}}
				onValueChange={(next) => {
					if (creatableItem !== undefined && next.includes(creatableItem)) {
						setCreated((items) => [...items, creatableItem]);
					}
					setSelected(next);
					setInputValue("");
				}}
				renderItem={(item) =>
					item === creatableItem ? (
						<span data-testid="creatable-option">{`Create “${item}”`}</span>
					) : (
						item
					)
				}
			/>
			<Text aria-live="polite" color="muted" size="1">
				{created.length > 0
					? `Created: ${created.join(", ")}`
					: "Type a new value and press Enter or comma."}
			</Text>
		</Stack>
	);
}
