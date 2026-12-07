import { Select as BaseSelect } from "@base-ui/react/select";
import {
	IconArrowClockwise,
	IconArrowCounterClockwise,
	IconChevronsUpDown,
	IconCode,
	IconCodeBlock,
	IconCopy,
	IconItalic,
	IconLink,
	IconListBullet,
	IconListOrdered,
	IconPaperclip,
	IconTextAlignCenter,
	IconTextAlignEnd,
	IconTextAlignStart,
	IconTextBold,
	IconTextBoldInactive,
	IconTextStrikethrough,
	IconTextUnderline,
} from "fyicons";
import type { Meta, StoryObj } from "@storybook/react-vite";
import x from "@stylexjs/atoms";
import { CopyButton } from "@/blocks/copy-button/copy-button";
import { IconButton } from "@/components/button/button";
import { Icon } from "@/components/icons";
import { Specimen, Specimens } from "@/components/storybook/specimen";
import { Menu } from "@/components/menu/menu";
import { Select } from "@/components/select/select";
import { Toggle, ToggleGroup } from "@/components/toggle/toggle";
import { Toolbar } from "./toolbar";

const meta = {
	title: "Components/Toolbar",
	component: Toolbar.Root,
	args: {
		orientation: "horizontal",
		disabled: false,
		loopFocus: true,
		variant: "surface",
	},
	argTypes: {
		orientation: { control: "inline-radio", options: ["horizontal", "vertical"] },
		variant: { control: "inline-radio", options: ["surface", "elevated", "unstyled"] },
	},
	parameters: { controls: { include: ["orientation", "disabled", "loopFocus", "variant"] } },
} satisfies Meta<typeof Toolbar.Root>;

export default meta;
type Story = StoryObj<typeof meta>;

const formatting = [
	["Bold", "bold", IconTextBoldInactive, IconTextBold],
	["Italic", "italic", IconItalic],
	["Underline", "underline", IconTextUnderline],
	["Strikethrough", "strikethrough", IconTextStrikethrough],
] as const;

function ToolbarIconButton({ label, icon: Glyph }: { label: string; icon: typeof IconLink }) {
	return (
		<Toolbar.Button
			render={<IconButton variant="ghost" icon={<Glyph size="1em" aria-hidden />} label={label} />}
		/>
	);
}

export const Playground: Story = {
	render: (args) => (
		<Toolbar.Root {...args} aria-label="Response actions">
			<Toolbar.Group aria-label="Formatting">
				{formatting.map(([label, value, Glyph, PressedGlyph]) => (
					<Toolbar.Button
						key={value}
						render={
							<Toggle
								icon={<Glyph size="1em" aria-hidden />}
								label={label}
								pressedIcon={PressedGlyph ? <PressedGlyph size="1em" aria-hidden /> : undefined}
								value={value}
							/>
						}
					/>
				))}
			</Toolbar.Group>
			<Toolbar.Separator />
			<Toolbar.Group aria-label="Insert options">
				<ToolbarIconButton label="Insert link" icon={IconLink} />
				<ToolbarIconButton label="Attach file" icon={IconPaperclip} />
			</Toolbar.Group>
			<Toolbar.Separator />
			<Toolbar.Group aria-label="Actions" render={<ToggleGroup />}>
				<Toolbar.Button
					render={
						<Toggle
							icon={<IconListBullet size="1em" aria-hidden />}
							label="Bulleted list"
							value="unordered"
						/>
					}
				/>
				<Toolbar.Button
					render={
						<Toggle
							icon={<IconListOrdered size="1em" aria-hidden />}
							label="Numbered list"
							value="ordered"
						/>
					}
				/>
			</Toolbar.Group>
			<Toolbar.Separator />
			<Toolbar.Group aria-label="Copy options">
				<ToolbarIconButton label="Inline code" icon={IconCode} />
				<ToolbarIconButton label="Code block" icon={IconCodeBlock} />
			</Toolbar.Group>
			<Toolbar.Button render={<CopyButton value="Copy" variant="ghost" />} />
			<Toolbar.Link href="#activity">Activity</Toolbar.Link>
		</Toolbar.Root>
	),
};

export const Examples: Story = {
	parameters: { controls: { disable: true } },
	render: () => (
		<Specimens>
			<Specimen label="Editing controls">
				<EditingToolbar />
			</Specimen>
			<Specimen label="Menus and selects">
				<PopupToolbar />
			</Specimen>
			<Specimen label="Disabled toolbar">
				<CompactToolbar disabled />
			</Specimen>
			<Specimen label="Disabled group">
				<CompactToolbar groupDisabled />
			</Specimen>
		</Specimens>
	),
};

function EditingToolbar() {
	return (
		<Toolbar.Root aria-label="Document actions">
			<Toolbar.Group aria-label="History">
				<Toolbar.Button aria-label="Undo">
					<IconArrowCounterClockwise aria-hidden size={16} />
				</Toolbar.Button>
				<Toolbar.Button aria-label="Redo">
					<IconArrowClockwise aria-hidden size={16} />
				</Toolbar.Button>
			</Toolbar.Group>
			<Toolbar.Separator />
			<Toolbar.Group aria-label="Text alignment" render={<ToggleGroup defaultValue={["left"]} />}>
				<Toolbar.Button
					render={
						<Toggle
							icon={<IconTextAlignStart size="1em" aria-hidden />}
							label="Align left"
							value="left"
						/>
					}
				/>
				<Toolbar.Button
					render={
						<Toggle
							icon={<IconTextAlignCenter size="1em" aria-hidden />}
							label="Align center"
							value="center"
						/>
					}
				/>
				<Toolbar.Button
					render={
						<Toggle
							icon={<IconTextAlignEnd size="1em" aria-hidden />}
							label="Align right"
							value="right"
						/>
					}
				/>
			</Toolbar.Group>
			<Toolbar.Separator />
			<Toolbar.Input aria-label="Find command" placeholder="Find command" />
		</Toolbar.Root>
	);
}

function PopupToolbar() {
	return (
		<Toolbar.Root aria-label="Editor options">
			<BaseSelect.Root defaultValue="balanced">
				<Toolbar.Button
					aria-label="Response length"
					xstyle={[x.justifyContent["space-between"], x.minWidth("8rem")]}
					render={<BaseSelect.Trigger />}
				>
					<BaseSelect.Value />
					<BaseSelect.Icon>
						<IconChevronsUpDown aria-hidden size={14} />
					</BaseSelect.Icon>
				</Toolbar.Button>
				<Select.Popup>
					<Select.List>
						<Select.Item value="concise">Concise</Select.Item>
						<Select.Item value="balanced">Balanced</Select.Item>
						<Select.Item value="detailed">Detailed</Select.Item>
					</Select.List>
				</Select.Popup>
			</BaseSelect.Root>
			<Toolbar.Separator />
			<Menu.Root>
				<Toolbar.Button aria-label="More actions" render={<Menu.Trigger />}>
					<Icon.More aria-hidden />
				</Toolbar.Button>
				<Menu.Popup positionerProps={{ align: "end" }}>
					<Menu.Item>
						<Menu.ItemLabel>Duplicate</Menu.ItemLabel>
					</Menu.Item>
					<Menu.Item>
						<Menu.ItemLabel>Move to project</Menu.ItemLabel>
					</Menu.Item>
					<Menu.Separator />
					<Menu.Item variant="error">
						<Menu.ItemLabel>Remove</Menu.ItemLabel>
					</Menu.Item>
				</Menu.Popup>
			</Menu.Root>
		</Toolbar.Root>
	);
}

function CompactToolbar({
	disabled,
	groupDisabled,
}: {
	disabled?: boolean;
	groupDisabled?: boolean;
}) {
	return (
		<Toolbar.Root aria-label="List actions" disabled={disabled}>
			<Toolbar.Group disabled={groupDisabled} aria-label="List formatting">
				<Toolbar.Button aria-label="Bulleted list">
					<IconListBullet aria-hidden size={16} />
				</Toolbar.Button>
				<Toolbar.Button aria-label="Copy">
					<IconCopy aria-hidden size={16} />
				</Toolbar.Button>
			</Toolbar.Group>
			<Toolbar.Separator />
			<Toolbar.Button aria-label="More actions">
				<Icon.More aria-hidden />
			</Toolbar.Button>
		</Toolbar.Root>
	);
}
