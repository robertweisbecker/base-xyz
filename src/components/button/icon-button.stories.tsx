import { IconPencil, IconPlus, IconTrash } from "fyicons";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { Stack } from "@/components/layout/layout";
import { Specimen, Specimens } from "@/components/storybook/specimen";

import { IconButton } from "./button";

const iconOptions = {
	Add: <IconPlus size="1em" aria-hidden />,
	Edit: <IconPencil size="1em" aria-hidden />,
	Delete: <IconTrash size="1em" aria-hidden />,
};

const sizes = ["xs", "sm", "md", "lg"] as const;
const variants = ["primary", "subtle", "secondary", "neutral", "ghost", "plain", "error"] as const;

const meta = {
	title: "Components/Button/Icon button",
	component: IconButton,
	args: {
		closeTooltipOnClick: true,
		disabled: false,
		icon: iconOptions.Add,
		label: "Add item",
		loading: false,
		shape: "square",
		size: "md",
		tooltip: "Add item",
		variant: "neutral",
	},
	argTypes: {
		icon: { control: "select", mapping: iconOptions, options: Object.keys(iconOptions) },
		label: { control: "text" },
		shape: { control: "inline-radio", options: ["circle", "square"] },
		size: { control: "inline-radio", options: sizes },
		tooltip: { control: "text" },
		variant: { control: "select", options: variants },
	},
	parameters: {
		controls: {
			include: [
				"icon",
				"label",
				"variant",
				"size",
				"shape",
				"tooltip",
				"closeTooltipOnClick",
				"disabled",
				"loading",
			],
		},
	},
} satisfies Meta<typeof IconButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

const row = { align: "center", gap: 3, orientation: "horizontal", wrap: "wrap" } as const;

export const SizesAndShapes: Story = {
	parameters: { controls: { disable: true } },
	render: () => (
		<Specimens>
			{(["square", "circle"] as const).map((shape) => (
				<Specimen key={shape} label={shape}>
					<Stack {...row}>
						{sizes.map((size) => (
							<IconButton
								key={size}
								icon={<IconPlus size="1em" aria-hidden />}
								label={`Add item (${size}, ${shape})`}
								shape={shape}
								size={size}
								variant="neutral"
							/>
						))}
					</Stack>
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
					["Enabled", {}],
					["Disabled", { disabled: true }],
					["Loading", { loading: true }],
				] as const
			).map(([state, props]) => (
				<Specimen key={state} label={state}>
					<Stack {...row}>
						{variants.map((variant) => (
							<IconButton
								key={variant}
								icon={<IconPencil size="1em" aria-hidden />}
								label={`Edit project (${variant}, ${state})`}
								variant={variant}
								{...props}
							/>
						))}
					</Stack>
				</Specimen>
			))}
		</Specimens>
	),
};
