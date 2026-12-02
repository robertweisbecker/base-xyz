import { IconBell, IconInfo, IconSettings } from "fyicons";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Avatar } from "@/components/avatar/avatar";
import { Stack } from "@/components/layout/layout";
import { Button, IconButton } from "@/components/button/button";
import { Text } from "@/components/text/text";
import { Tooltip } from "./tooltip";
import { Code } from "../code";

type PopupSide = "top" | "right" | "bottom" | "left";
type PopupAlign = "start" | "center" | "end";
type StoryArgs = {
	_side: PopupSide;
	_align: PopupAlign;
	_closeDelay: number;
	_delay: number;
	disabled: boolean;
	_showArrow: boolean;
};

const meta = {
	title: "Components/Tooltip",
	args: {
		_side: "top",
		_align: "center",
		_closeDelay: 400,
		_delay: 150,
		disabled: false,
		_showArrow: false,
	},
	argTypes: {
		_side: {
			name: "side",
			control: "inline-radio",
			options: ["top", "right", "bottom", "left"],
			table: { category: "positionerProps" },
		},
		_align: {
			name: "align",
			control: "inline-radio",
			options: ["start", "center", "end"],
			table: { category: "positionerProps" },
		},
		_closeDelay: { control: { type: "number", min: 0, step: 50 } },
		_delay: { control: { type: "number", min: 0, step: 50 } },
		disabled: { control: "boolean" },
		_showArrow: { name: "show arrow", control: "boolean", table: { category: "arrowProps" } },
	},
} satisfies Meta<StoryArgs>;

export default meta;
type Story = StoryObj<StoryArgs>;

/** Labels the timing controls with the part that receives them in each story. */
function timingArgTypes(category: string): Story["argTypes"] {
	return {
		_closeDelay: { name: "closeDelay", table: { category } },
		_delay: { name: "delay", table: { category } },
	};
}

function renderSingleTooltip(
	{ _side, _align, _closeDelay, _delay, disabled, _showArrow }: StoryArgs,
	open?: boolean,
) {
	return (
		<Stack align="center" p={12} justify="center">
			<Tooltip.Provider>
				<Tooltip.Root disabled={disabled} open={open}>
					<Tooltip.Trigger
						closeDelay={_closeDelay}
						delay={_delay}
						render={
							<IconButton
								icon={<IconInfo size="1em" aria-hidden />}
								label="More information"
								shape="circle"
								tooltip={false}
								variant="ghost"
							/>
						}
					/>
					<Tooltip.Popup
						arrowProps={_showArrow ? {} : undefined}
						positionerProps={{ side: _side, align: _align }}
					>
						More information about this setting
					</Tooltip.Popup>
				</Tooltip.Root>
			</Tooltip.Provider>
		</Stack>
	);
}

export const Playground: Story = {
	argTypes: timingArgTypes("Tooltip.Trigger"),
	render: (args) => renderSingleTooltip(args),
};

export const AlwaysOpen: Story = {
	name: "Always open",
	argTypes: {
		_closeDelay: { table: { disable: true } },
		_delay: { table: { disable: true } },
		disabled: { table: { disable: true } },
	},
	render: (args) => renderSingleTooltip({ ...args, disabled: false }, true),
};

const popupSides: PopupSide[] = ["top", "bottom", "left", "right"];

export const Positioning: Story = {
	parameters: {
		controls: { disable: true },
	},
	render: () => (
		<Stack>
			<Tooltip.Provider>
				<Stack align="center" gap={8} orientation="horizontal" p={12}>
					{popupSides.map((side) => (
						<Tooltip.Root key={side} disableHoverablePopup>
							<Tooltip.Trigger render={<Button variant="secondary" />}>
								{capitalize(side)}
							</Tooltip.Trigger>
							<Tooltip.Popup positionerProps={{ side }}>{capitalize(side)} tooltip</Tooltip.Popup>
						</Tooltip.Root>
					))}
				</Stack>
			</Tooltip.Provider>
			<Text color="muted" size="1">
				<Code>disableHoverablePopup</Code> is enabled here, so each tooltip closes as the pointer
				moves to the next trigger.
			</Text>
		</Stack>
	),
};

const tooltipActions = [
	{ label: "Notifications", copy: "Review notifications", Icon: IconBell },
	{ label: "Information", copy: "Read product information", Icon: IconInfo },
	{ label: "Settings", copy: "Open workspace settings", Icon: IconSettings },
];

export const SharedGroup: Story = {
	argTypes: timingArgTypes("providerProps"),
	render: ({ _side, _align, _closeDelay, _delay, disabled, _showArrow }) => (
		<Tooltip.Group
			arrowProps={_showArrow ? {} : undefined}
			disabled={disabled}
			positionerProps={{ side: _side, align: _align }}
			providerProps={{ closeDelay: _closeDelay, delay: _delay }}
		>
			<Stack align="center" gap={3}>
				<Text color="muted" size="1">
					Move focus or pointer between actions to see content cross-transition.
				</Text>
				<Stack gap={2} orientation="horizontal">
					{tooltipActions.map(({ label, copy, Icon }) => (
						<IconButton
							key={label}
							icon={<Icon size="1em" aria-hidden />}
							label={label}
							shape="circle"
							tooltip={copy}
							variant="ghost"
						/>
					))}
				</Stack>
				<Stack align="center" gap={2} orientation="horizontal">
					<Avatar name="Alex Morgan" />
					<Tooltip.Root disabled>
						<Tooltip.Trigger render={<Button variant="secondary" />}>
							Disabled tooltip
						</Tooltip.Trigger>
						<Tooltip.Popup>This tooltip is disabled</Tooltip.Popup>
					</Tooltip.Root>
				</Stack>
			</Stack>
		</Tooltip.Group>
	),
};

function capitalize(value: string) {
	return `${value[0].toUpperCase()}${value.slice(1)}`;
}
