import type { Meta, StoryObj } from "@storybook/react-vite";
import * as stylex from "@stylexjs/stylex";
import {
	IconArchive,
	IconBolt,
	IconBookmark,
	IconBroadcastLive,
	IconChatRound,
	IconChevronRight,
	IconCopy,
	IconDownload,
	IconEllipsis,
	IconEnvelopeSimple,
	IconFolder,
	IconGaugeHigh,
	IconGaugeLow,
	IconGaugeMax,
	IconGaugeMin,
	IconGaugeSimple,
	IconLink,
	IconPencil,
	IconPrinter,
	IconShareAndroid,
	IconSliders,
	IconStack,
} from "fyicons";
import { useState, type ReactNode } from "react";
import type { ModelSelectorValue } from "@/blocks/model-selector/model-selector";
import {
	exampleDefaultValue,
	exampleEffortOptions,
	exampleModelGroups,
	exampleSpeedOptions,
} from "@/blocks/model-selector/model-selector.examples";
import * as MorphingMenu from "./morphing-menu";
import { morphingMenuStyles } from "./morphing-menu.stylex";
import { morphingModelSelectorStyles as selectorStyles } from "./morphing-model-selector.stylex";

type Args = { defaultOpen: boolean; label: string };

const meta = {
	title: "Experimental/Morphing menu",
	args: { defaultOpen: true, label: "Document actions" },
	parameters: {
		docs: {
			description: {
				component:
					"An experimental StyleX port of Base UI's iOS-style popup demo. Open Share, then More, to inspect the nested morphing transition.",
			},
		},
		layout: "centered",
	},
} satisfies Meta<Args>;

export default meta;
type Story = StoryObj<Args>;

export const Playground: Story = {
	render: ({ defaultOpen, label }) => (
		<MorphingMenu.Root
			key={`${defaultOpen}-${label}`}
			defaultOpen={defaultOpen}
			trigger={
				<IconEllipsis aria-hidden size={20} {...stylex.props(morphingMenuStyles.triggerIcon)} />
			}
			triggerLabel={label}
		>
			<Action icon={<IconPencil size="1em" />} label="Edit" />
			<Action icon={<IconCopy size="1em" />} label="Copy" />
			<ActionSubmenu icon={<IconShareAndroid size="1em" />} label="Share">
				<Action icon={<IconChatRound size="1em" />} label="Messages" />
				<Action icon={<IconEnvelopeSimple size="1em" />} label="Email" />
				<Action icon={<IconLink size="1em" />} label="Copy link" />
				<ActionSubmenu icon={<IconEllipsis size="1em" />} label="More">
					<Action icon={<IconBroadcastLive size="1em" />} label="AirDrop" />
					<Action icon={<IconFolder size="1em" />} label="Save to files" />
					<Action icon={<IconBookmark size="1em" />} label="Add bookmark" />
				</ActionSubmenu>
			</ActionSubmenu>
			<Action icon={<IconDownload size="1em" />} label="Download" />
			<Action icon={<IconPrinter size="1em" />} label="Print" />
			<Action icon={<IconArchive size="1em" />} label="Archive" />
		</MorphingMenu.Root>
	),
};

/** Model-first adaptation: common models stay at the root while provider overflow, effort, and speed morph into focused levels. */
export const ModelSelector: Story = {
	parameters: { controls: { disable: true } },
	render: () => <ModelSelectorExample />,
};

type RowProps = { icon: ReactNode; label: string };

function ActionRow({
	back,
	icon,
	label,
	submenu,
}: RowProps & { back?: boolean; submenu?: boolean }) {
	return (
		<>
			<span {...stylex.props(morphingMenuStyles.itemLabel)}>
				<span aria-hidden {...stylex.props(morphingMenuStyles.itemIcon)}>
					{icon}
				</span>
				{label}
			</span>
			{submenu && (
				<IconChevronRight
					aria-hidden
					size={16}
					{...stylex.props(morphingMenuStyles.chevron, back && morphingMenuStyles.chevronBack)}
				/>
			)}
		</>
	);
}

function Action(props: RowProps) {
	return (
		<MorphingMenu.Item>
			<ActionRow {...props} />
		</MorphingMenu.Item>
	);
}

function ActionSubmenu({ children, ...row }: RowProps & { children: ReactNode }) {
	return (
		<MorphingMenu.Submenu
			label={row.label}
			renderRow={(back) => <ActionRow {...row} back={back} submenu />}
		>
			{children}
		</MorphingMenu.Submenu>
	);
}

const [openAIGroup, claudeGroup] = exampleModelGroups;
const models = exampleModelGroups.flatMap((group) => group.options);
const effortIcons = new Map<string, ReactNode>([
	["Low", <IconGaugeMin key="low" size="1em" />],
	["Medium", <IconGaugeLow key="medium" size="1em" />],
	["Extra High", <IconGaugeHigh key="extra-high" size="1em" />],
	["Max", <IconGaugeMax key="max" size="1em" />],
]);
const effortIcon = (effort: string) => effortIcons.get(effort) ?? <IconGaugeSimple size="1em" />;

/** Model-first composition: frequent models stay at the root; overflow and tuning morph into child levels. */
function ModelSelectorExample() {
	const [value, setValue] = useState<ModelSelectorValue>(exampleDefaultValue);
	const model = models.find((option) => option.value === value.model) ?? models[0];
	const radios = (key: keyof ModelSelectorValue, options: readonly SelectorOption[]) => (
		<MorphingMenu.RadioGroup
			value={value[key]}
			onValueChange={(next: string) => setValue((current) => ({ ...current, [key]: next }))}
		>
			{options.map((option) => (
				<MorphingMenu.RadioItem key={option.value} value={option.value} xstyle={selectorStyles.row}>
					<SelectorRow icon={option.icon} label={option.label} />
				</MorphingMenu.RadioItem>
			))}
		</MorphingMenu.RadioGroup>
	);

	return (
		<MorphingMenu.Root
			defaultOpen
			menuWidth="17rem"
			rootRowCount={5}
			trigger={
				<>
					<span aria-hidden {...stylex.props(selectorStyles.triggerIcon)}>
						{model.icon}
					</span>
					<span {...stylex.props(selectorStyles.triggerCopy)}>
						<span {...stylex.props(selectorStyles.triggerLabel)}>{model.label}</span>
						<span {...stylex.props(selectorStyles.triggerMeta)}>{value.effort}</span>
					</span>
				</>
			}
			triggerLabel={`Choose model, current ${model.label}, ${value.effort} effort`}
			triggerXstyle={selectorStyles.trigger}
		>
			{radios("model", openAIGroup.options)}
			<SelectorSubmenu
				icon={<IconStack size="1em" />}
				label="More models"
				value={
					claudeGroup.options.some((option) => option.value === value.model)
						? "Selected"
						: undefined
				}
			>
				{radios("model", claudeGroup.options)}
			</SelectorSubmenu>
			<SelectorSubmenu
				icon={<IconSliders size="1em" />}
				label="Tune response"
				value={`${value.effort} · ${value.speed}`}
			>
				<SelectorSubmenu icon={effortIcon(value.effort)} label="Effort" value={value.effort}>
					{radios(
						"effort",
						exampleEffortOptions.map((effort) => ({
							value: effort,
							label: effort,
							icon: effortIcon(effort),
						})),
					)}
				</SelectorSubmenu>
				<SelectorSubmenu icon={<IconBolt size="1em" />} label="Speed" value={value.speed}>
					{radios(
						"speed",
						exampleSpeedOptions.map((speed) => ({
							value: speed,
							label: speed,
							icon: <IconBolt size="1em" />,
						})),
					)}
				</SelectorSubmenu>
			</SelectorSubmenu>
		</MorphingMenu.Root>
	);
}

type SelectorOption = { value: string; label: string; icon: ReactNode };
type SelectorRowProps = RowProps & { back?: boolean; submenu?: boolean; value?: string };

function SelectorSubmenu({ children, ...row }: SelectorRowProps & { children: ReactNode }) {
	return (
		<MorphingMenu.Submenu
			label={row.label}
			renderRow={(back) => <SelectorRow {...row} back={back} submenu />}
			rowXstyle={selectorStyles.row}
		>
			{children}
		</MorphingMenu.Submenu>
	);
}

function SelectorRow({ back, icon, label, submenu, value }: SelectorRowProps) {
	return (
		<>
			<span {...stylex.props(selectorStyles.rowCopy)}>
				<span aria-hidden {...stylex.props(morphingMenuStyles.itemIcon)}>
					{icon}
				</span>
				<span {...stylex.props(selectorStyles.rowLabel)}>{label}</span>
			</span>
			{(value || submenu) && (
				<span {...stylex.props(selectorStyles.rowEnd)}>
					{value && <span {...stylex.props(selectorStyles.rowValue)}>{value}</span>}
					{submenu && (
						<IconChevronRight
							aria-hidden
							size={16}
							{...stylex.props(morphingMenuStyles.chevron, back && morphingMenuStyles.chevronBack)}
						/>
					)}
				</span>
			)}
		</>
	);
}
