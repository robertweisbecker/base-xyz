import { IconArrowRight, IconPlus } from "fyicons";
import type { Meta, StoryObj } from "@storybook/react-vite";
import x from "@stylexjs/atoms";
import { Stack } from "@/components/layout/layout";
import { Specimen, Specimens } from "@/components/storybook/specimen";
import { Button, type ButtonProps } from "./button";

const add = <IconPlus size="1em" aria-hidden />;
const iconOptions = {
	None: undefined,
	Add: add,
	Continue: <IconArrowRight size="1em" aria-hidden />,
};
const sizes = ["xs", "sm", "md", "lg"] as const;
const variants = ["primary", "subtle", "secondary", "neutral", "ghost", "plain", "error"] as const;
const row = { align: "center", gap: 3, orientation: "horizontal", wrap: "wrap" } as const;

const meta = {
	title: "Components/Button",
	component: Button,
	args: { children: "Create project" },
	argTypes: {
		children: { control: "text" },
		variant: { control: "select", options: variants },
		size: { control: "select", options: sizes },
		shape: { control: "select", options: ["default", "pill", "circle", "square"] },
		endSlot: { control: "select", mapping: iconOptions, options: Object.keys(iconOptions) },
		startSlot: { control: "select", mapping: iconOptions, options: Object.keys(iconOptions) },
	},
	parameters: {
		controls: {
			include: [
				"children",
				"variant",
				"size",
				"shape",
				"startSlot",
				"endSlot",
				"disabled",
				"loading",
				"loadingText",
			],
		},
	},
} satisfies Meta<typeof Button>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

const states = [
	["Enabled", {}],
	["Disabled", { disabled: true }],
	["Default loading text", { loading: true }],
	["Custom loading text", { loading: true, loadingText: "Creating…", startSlot: add }],
	["Loader only", { loading: true, loadingText: "" }],
] as const satisfies readonly (readonly [string, ButtonProps])[];

export const VariantsAndStates: Story = {
	parameters: { controls: { disable: true } },
	render: () => (
		<Specimens>
			{states.map(([label, props]) => (
				<Specimen key={label} label={label}>
					<Stack {...row}>
						{variants.map((variant) => (
							<Button key={variant} variant={variant} {...props}>
								{variant}
							</Button>
						))}
					</Stack>
				</Specimen>
			))}
		</Specimens>
	),
};

export const SizesAndIcons: Story = {
	parameters: { controls: { disable: true } },
	render: () => (
		<Specimens>
			{sizes.map((size) => (
				<Specimen key={size} label={size}>
					<Stack {...row}>
						<Button size={size}>Create project</Button>
						<Button size={size} startSlot={add} variant="secondary">
							Create project
						</Button>
						<Button size={size} endSlot={iconOptions.Continue} variant="neutral">
							Continue
						</Button>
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
			<Specimen fill label="Full width">
				<Button xstyle={x.width["100%"]}>Continue</Button>
			</Specimen>
			<Specimen label="Rendered as another element (prefer LinkButton for navigation)">
				<Button nativeButton={false} render={<div />}>
					Button as div
				</Button>
			</Specimen>
		</Specimens>
	),
};
