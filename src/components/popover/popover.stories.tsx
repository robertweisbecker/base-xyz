import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "@/components/button/button";
import { Stack } from "@/components/layout/layout";
import { createPopoverHandle } from "@/components/popup-handles";
import { Specimen, Specimens } from "@/components/storybook/specimen";
import { Popover } from "./popover";
import { popupMotionStyles } from "./popover.stylex";

type Side = "top" | "right" | "bottom" | "left";
type Align = "start" | "center" | "end";
type StoryArgs = { _side: Side; _align: Align; _showClose: boolean };

const sides: Side[] = ["top", "right", "bottom", "left"];
const aligns: Align[] = ["start", "center", "end"];

const meta = {
	title: "Components/Popover",
	args: { _side: "bottom", _align: "center", _showClose: true },
	argTypes: {
		_side: { control: "inline-radio", options: sides },
		_align: { control: "inline-radio", options: aligns },
	},
} satisfies Meta<StoryArgs>;

export default meta;
type Story = StoryObj<StoryArgs>;

export const Playground: Story = {
	render: ({ _side, _align, _showClose }) => (
		<Popover.Root>
			<Popover.Trigger render={<Button variant="secondary" />}>Open {_side}</Popover.Trigger>
			<Popover.Popup positionerProps={{ side: _side, align: _align }} showClose={_showClose}>
				<Popover.Title>Notifications</Popover.Title>
				<Popover.Description>
					You are all caught up. New activity will appear here.
				</Popover.Description>
			</Popover.Popup>
		</Popover.Root>
	),
};

export const Positioning: Story = {
	parameters: { controls: { disable: true } },
	render: () => (
		<Specimens>
			{sides.map((side) => (
				<Specimen key={side} label={side}>
					<Stack orientation="horizontal" gap={3} wrap="wrap" align="center">
						{aligns.map((align) => (
							<Popover.Root key={align}>
								<Popover.Trigger render={<Button size="sm" variant="secondary" />}>
									{align}
								</Popover.Trigger>
								<Popover.Popup positionerProps={{ side, align }}>
									<Popover.Title>{`${side} · ${align}`}</Popover.Title>
								</Popover.Popup>
							</Popover.Root>
						))}
					</Stack>
				</Specimen>
			))}
		</Specimens>
	),
};

type Payload = { title: string; description: string };
const sharedPopover = createPopoverHandle<Payload>();
const sharedPanels = [
	{ label: "Inbox", title: "Inbox zero!", description: "No unread messages." },
	{
		label: "Mentions",
		title: "Two mentions",
		description: "Alex mentioned you in Design critique and Release planning.",
	},
	{
		label: "Updates",
		title: "Product updates",
		description: "StyleX Lab was updated a few seconds ago.",
	},
];

export const SharedTriggers: Story = {
	render: ({ _side, _align, _showClose }) => (
		<Specimens>
			<Specimen label="Open one popover, then move between the shared triggers">
				<Stack orientation="horizontal" gap={3} wrap="wrap" align="center">
					{sharedPanels.map(({ label, ...payload }) => (
						<Popover.Trigger
							key={label}
							handle={sharedPopover}
							payload={payload}
							render={<Button size="sm" variant="secondary" />}
						>
							{label}
						</Popover.Trigger>
					))}
				</Stack>
				<Popover.Root handle={sharedPopover}>
					{({ payload }) => (
						<Popover.Popup
							positionerProps={{
								side: _side,
								align: _align,
								xstyle: popupMotionStyles.movingPositioner,
							}}
							showClose={_showClose}
							xstyle={popupMotionStyles.movingPopup}
						>
							<Popover.Viewport>
								<Popover.Title>{payload?.title}</Popover.Title>
								<Popover.Description>{payload?.description}</Popover.Description>
							</Popover.Viewport>
						</Popover.Popup>
					)}
				</Popover.Root>
			</Specimen>
		</Specimens>
	),
};
