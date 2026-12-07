import type { Meta, StoryObj } from "@storybook/react-vite";
import { CopyButton as BlockCopyButton } from "@/blocks";
import { Stack } from "@/components/layout/layout";
import { Specimen, Specimens } from "@/components/storybook/specimen";

import { CopyButton } from "./copy-button";

const meta = {
	title: "Components/Copy button",
	component: CopyButton,
	args: {
		value: "pnpm add @base-ui/react",
		children: "Copy install command",
		tooltip: "Copy to clipboard",
		size: "md",
		variant: "primary",
		shape: "default",
		disabled: false,
	},
	argTypes: {
		value: { control: "text" },
		children: { control: "text" },
		tooltip: { control: "text" },
		size: { control: "inline-radio", options: ["xs", "sm", "md", "lg"] },
		variant: {
			control: "select",
			options: ["primary", "subtle", "secondary", "neutral", "ghost", "error"],
		},
		shape: { control: "inline-radio", options: ["default", "pill", "square", "circle"] },
		disabled: { control: "boolean" },
	},
	parameters: {
		controls: { include: ["value", "children", "tooltip", "size", "variant", "shape", "disabled"] },
	},
} satisfies Meta<typeof CopyButton>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

const row = { align: "center", gap: 3, orientation: "horizontal", wrap: "wrap" } as const;

export const Examples: Story = {
	parameters: { controls: { disable: true } },
	render: () => (
		<Specimens>
			<Specimen label="Common uses">
				<Stack {...row}>
					<CopyButton value="pnpm add @base-ui/react" variant="secondary">
						Copy install command
					</CopyButton>
					<CopyButton tooltip="Copy project ID" value="project_4f28ac" variant="neutral" />
				</Stack>
			</Specimen>
			<Specimen label="Sizes">
				<Stack {...row}>
					{(["xs", "sm", "md", "lg"] as const).map((size) => (
						<CopyButton key={size} size={size} value={size}>
							{size}
						</CopyButton>
					))}
				</Stack>
			</Specimen>
			<Specimen label="Variants">
				<Stack {...row}>
					{(["primary", "subtle", "secondary", "neutral", "ghost", "error"] as const).map(
						(variant) => (
							<CopyButton key={variant} value={variant} variant={variant}>
								{variant}
							</CopyButton>
						),
					)}
				</Stack>
			</Specimen>
			<Specimen label="Shapes">
				<Stack {...row}>
					<CopyButton shape="pill" value="Pill">
						Pill
					</CopyButton>
					<CopyButton shape="square" tooltip="Copy square token" value="square-token" />
					<CopyButton shape="circle" tooltip="Copy circular token" value="circle-token" />
				</Stack>
			</Specimen>
			<Specimen label="Canceled by the caller">
				<CopyButton value="restricted-token" onClick={(event) => event.preventDefault()}>
					Copy restricted token
				</CopyButton>
			</Specimen>
			<Specimen label="Compatible block import">
				<BlockCopyButton value="project_4f28ac" variant="secondary">
					Copy project reference
				</BlockCopyButton>
			</Specimen>
		</Specimens>
	),
};
