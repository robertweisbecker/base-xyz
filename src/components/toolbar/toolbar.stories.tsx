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
	argTypes: {
		orientation: { control: "inline-radio", options: ["horizontal", "vertical"] },
		variant: { control: "inline-radio", options: ["surface", "elevated", "unstyled"] },
	},
	parameters: { controls: { include: ["orientation", "disabled", "loopFocus", "variant"] } },
} satisfies Meta<typeof Toolbar.Root>;

export default meta;
type Story = StoryObj<typeof meta>;

type Glyph = typeof IconLink;
type ToggleItem = readonly [label: string, value: string, icon: Glyph, pressedIcon?: Glyph];

/** Renders `[label, value, icon, pressedIcon?]` rows as toolbar-owned toggles. */
const toggles = (items: readonly ToggleItem[]) =>
	items.map(([label, value, Glyph, PressedGlyph]) => (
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
	));

function ToolbarIconButton({ label, icon: Glyph }: { label: string; icon: Glyph }) {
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
				{toggles([
					["Bold", "bold", IconTextBoldInactive, IconTextBold],
					["Italic", "italic", IconItalic],
					["Underline", "underline", IconTextUnderline],
					["Strikethrough", "strikethrough", IconTextStrikethrough],
				])}
			</Toolbar.Group>
			<Toolbar.Separator />
			<Toolbar.Group aria-label="Insert options">
				<ToolbarIconButton label="Insert link" icon={IconLink} />
				<ToolbarIconButton label="Attach file" icon={IconPaperclip} />
			</Toolbar.Group>
			<Toolbar.Separator />
			<Toolbar.Group aria-label="Actions" render={<ToggleGroup />}>
				{toggles([
					["Bulleted list", "unordered", IconListBullet],
					["Numbered list", "ordered", IconListOrdered],
				])}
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
					<Toolbar.Group
						aria-label="Text alignment"
						render={<ToggleGroup defaultValue={["left"]} />}
					>
						{toggles([
							["Align left", "left", IconTextAlignStart],
							["Align center", "center", IconTextAlignCenter],
							["Align right", "right", IconTextAlignEnd],
						])}
					</Toolbar.Group>
					<Toolbar.Separator />
					<Toolbar.Input aria-label="Find command" placeholder="Find command" />
				</Toolbar.Root>
			</Specimen>
			<Specimen label="Menus and selects">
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
			</Specimen>
			{(
				[
					["Disabled toolbar", true, false],
					["Disabled group", false, true],
				] as const
			).map(([label, disabled, groupDisabled]) => (
				<Specimen key={label} label={label}>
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
				</Specimen>
			))}
		</Specimens>
	),
};
