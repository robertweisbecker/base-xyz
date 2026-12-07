import { IconBell, IconInfo, IconSettings } from "fyicons";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Avatar } from "@/components/avatar/avatar";
import { Button, IconButton } from "@/components/button/button";
import { Stack } from "@/components/layout/layout";
import { Specimen, Specimens } from "@/components/storybook/specimen";
import { Tooltip } from "./tooltip";

type Side = "top" | "right" | "bottom" | "left";
type StoryArgs = {
	_side: Side;
	_align: "start" | "center" | "end";
	_closeDelay: number;
	_delay: number;
	_alwaysOpen: boolean;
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
		_alwaysOpen: false,
		disabled: false,
		_showArrow: false,
	},
	argTypes: {
		_side: { name: "side", control: "inline-radio", options: ["top", "right", "bottom", "left"] },
		_align: { name: "align", control: "inline-radio", options: ["start", "center", "end"] },
		_closeDelay: { control: { type: "number", min: 0, step: 50 } },
		_delay: { control: { type: "number", min: 0, step: 50 } },
	},
} satisfies Meta<StoryArgs>;

export default meta;
type Story = StoryObj<StoryArgs>;

export const Playground: Story = {
	render: ({ _side, _align, _closeDelay, _delay, _alwaysOpen, disabled, _showArrow }) => (
		<Tooltip.Provider>
			<Tooltip.Root disabled={disabled} open={_alwaysOpen || undefined}>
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
	),
};

export const Positioning: Story = {
	parameters: { controls: { disable: true } },
	render: () => (
		<Specimens>
			<Specimen label="Each tooltip closes as the pointer moves on (disableHoverablePopup)">
				<Tooltip.Provider>
					<Stack orientation="horizontal" gap={3} wrap="wrap" align="center">
						{(["top", "bottom", "left", "right"] as const).map((side) => (
							<Tooltip.Root key={side} disableHoverablePopup>
								<Tooltip.Trigger render={<Button variant="secondary" />}>{side}</Tooltip.Trigger>
								<Tooltip.Popup positionerProps={{ side }}>{`${side} tooltip`}</Tooltip.Popup>
							</Tooltip.Root>
						))}
					</Stack>
				</Tooltip.Provider>
			</Specimen>
		</Specimens>
	),
};

const tooltipActions = [
	{ label: "Notifications", copy: "Review notifications", Icon: IconBell },
	{ label: "Information", copy: "Read product information", Icon: IconInfo },
	{ label: "Settings", copy: "Open workspace settings", Icon: IconSettings },
];

export const SharedGroup: Story = {
	render: ({ _side, _align, _closeDelay, _delay, disabled, _showArrow }) => (
		<Tooltip.Group
			arrowProps={_showArrow ? {} : undefined}
			disabled={disabled}
			positionerProps={{ side: _side, align: _align }}
			providerProps={{ closeDelay: _closeDelay, delay: _delay }}
		>
			<Specimens>
				<Specimen label="Move focus or pointer between actions to see content cross-transition">
					<Stack orientation="horizontal" gap={3} wrap="wrap" align="center">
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
				</Specimen>
				<Specimen label="Independent roots inside the group">
					<Stack orientation="horizontal" gap={3} wrap="wrap" align="center">
						<Avatar name="Alex Morgan" />
						<Tooltip.Root disabled>
							<Tooltip.Trigger render={<Button variant="secondary" />}>
								Disabled tooltip
							</Tooltip.Trigger>
							<Tooltip.Popup>This tooltip is disabled</Tooltip.Popup>
						</Tooltip.Root>
					</Stack>
				</Specimen>
			</Specimens>
		</Tooltip.Group>
	),
};
