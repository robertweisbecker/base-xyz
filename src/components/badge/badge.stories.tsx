import type { Meta, StoryObj } from "@storybook/react-vite";
import x from "@stylexjs/atoms";
import { IconCircleCheckFill, IconWarningFill } from "fyicons";
import { Stack } from "@/components/layout/layout";
import { Specimen, Specimens } from "@/components/storybook/specimen";
import { Icon } from "../icons";
import { Badge } from "./badge";

const iconOptions = {
	None: undefined,
	Check: <IconCircleCheckFill size="1em" aria-hidden />,
	Warning: <IconWarningFill size="1em" aria-hidden />,
};
const iconControl = {
	control: "select",
	options: Object.keys(iconOptions),
	mapping: iconOptions,
} as const;

const meta = {
	title: "Components/Badge",
	component: Badge,
	args: {
		children: "In progress",
		hue: "neutral",
		shape: "default",
		size: "md",
		variant: "subtle",
	},
	argTypes: {
		variant: { control: "inline-radio", options: ["subtle", "elevated", "solid"] },
		hue: { control: "inline-radio", options: ["neutral", "accent", "error", "warning", "success"] },
		size: { control: "inline-radio", options: ["xs", "sm", "md"] },
		shape: { control: "select", options: ["default", "pill"] },
		startSlot: iconControl,
		children: { control: "text" },
		endSlot: iconControl,
	},
	parameters: {
		controls: { include: ["children", "variant", "hue", "size", "shape", "startSlot", "endSlot"] },
	},
} satisfies Meta<typeof Badge>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

const row = { orientation: "horizontal", gap: 3, wrap: "wrap", align: "center" } as const;
const check = <IconCircleCheckFill size="1em" aria-hidden />;

export const Variants: Story = {
	parameters: { controls: { disable: true } },
	render: () => (
		<Specimens>
			{(["subtle", "elevated", "solid"] as const).map((variant) => (
				<Specimen key={variant} label={variant}>
					<Stack {...row}>
						{(["neutral", "accent", "error", "warning", "success"] as const).map((hue) => (
							<Badge key={hue} hue={hue} variant={variant}>
								{hue}
							</Badge>
						))}
					</Stack>
				</Specimen>
			))}
		</Specimens>
	),
};

export const SizesAndShapes: Story = {
	parameters: { controls: { disable: true } },
	render: () => (
		<Specimens>
			{(["xs", "sm", "md"] as const).map((size) => (
				<Specimen key={size} label={size}>
					<Stack {...row}>
						<Badge hue="accent" size={size}>
							Default
						</Badge>
						<Badge hue="accent" shape="pill" size={size}>
							Pill
						</Badge>
						<Badge
							hue="accent"
							label="Circle status"
							shape="circle"
							size={size}
							startSlot={check}
						/>
						<Badge
							hue="accent"
							label="Square status"
							shape="square"
							size={size}
							startSlot={check}
						/>
					</Stack>
				</Specimen>
			))}
		</Specimens>
	),
};

export const Options: Story = {
	parameters: { controls: { disable: true } },
	render: () => (
		<Specimens>
			<Specimen label="Slots">
				<Stack {...row}>
					<Badge hue="success" startSlot={check}>
						Approved
					</Badge>
					<Badge
						endSlot={<IconWarningFill size="1em" aria-hidden />}
						hue="warning"
						startSlot={<Icon.Dot />}
					>
						Review requested
					</Badge>
				</Stack>
			</Specimen>
			<Specimen label="As a link">
				<Badge hue="accent" render={<a href="#release-notes" />}>
					View release notes
				</Badge>
			</Specimen>
			<Specimen label="Full width" fill>
				<Badge xstyle={[x.maxWidth.none, x.width["100%"]]}>Full-width badge</Badge>
			</Specimen>
		</Specimens>
	),
};

export const TruncationTooltip: Story = {
	parameters: { controls: { disable: true } },
	render: () => (
		<Specimens>
			<Specimen label="Hover or focus the truncated badge to read its full text">
				<Stack maxWidth="180px">
					<Badge data-testid="truncated-badge" hue="accent" startSlot={check}>
						Approved for the upcoming production release
					</Badge>
				</Stack>
			</Specimen>
		</Specimens>
	),
};
