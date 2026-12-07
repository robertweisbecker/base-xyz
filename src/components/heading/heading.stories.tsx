import type { Meta, StoryObj } from "@storybook/react-vite";
import { Code } from "@/components/code/code";
import { Stack } from "@/components/layout/layout";
import { Specimen, Specimens } from "@/components/storybook/specimen";
import { Heading } from "./heading";

const sizeOptions = ["1", "2", "3", "4", "5", "6", "7", "8", "9"] as const;

const meta = {
	title: "Components/Heading",
	component: Heading,
	args: {
		children: "The quick brown fox",
		color: "default",
		fontFamily: "sans",
		fontWeight: "semibold",
		size: "5",
		truncate: false,
		wrap: "balance",
	},
	argTypes: {
		children: { control: "text" },
		size: { control: "select", options: sizeOptions },
		fontFamily: { control: "inline-radio", options: ["sans", "serif", "mono"] },
		fontWeight: { control: "select", options: ["regular", "medium", "semibold", "bold"] },
		color: {
			control: "select",
			options: [
				"default",
				"subtle",
				"muted",
				"accent",
				"error",
				"success",
				"warning",
				"inverse",
				"inverse-muted",
				"inherit",
			],
		},
		textAlign: { control: "inline-radio", options: ["start", "center", "end", "justify"] },
		wrap: { control: "inline-radio", options: ["wrap", "nowrap", "pretty", "balance"] },
		truncate: { control: "boolean" },
	},
	parameters: {
		controls: {
			include: [
				"children",
				"size",
				"fontFamily",
				"fontWeight",
				"color",
				"textAlign",
				"wrap",
				"truncate",
			],
		},
	},
} satisfies Meta<typeof Heading>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Sizes: Story = {
	parameters: { controls: { disable: true } },
	render: () => (
		<Specimens>
			{sizeOptions.map((size) => (
				<Specimen key={size} label={`Size ${size}`}>
					<Heading size={size}>Heading size {size}</Heading>
				</Specimen>
			))}
		</Specimens>
	),
};

export const Styles: Story = {
	parameters: { controls: { disable: true } },
	render: () => (
		<Specimens>
			{(["sans", "serif", "mono"] as const).map((fontFamily) => (
				<Specimen key={fontFamily} label={fontFamily}>
					<Stack orientation="horizontal" gap={3} wrap="wrap" align="center">
						{(["regular", "medium", "semibold", "bold"] as const).map((fontWeight) => (
							<Heading key={fontWeight} fontFamily={fontFamily} fontWeight={fontWeight} size="4">
								{fontWeight}
							</Heading>
						))}
					</Stack>
				</Specimen>
			))}
		</Specimens>
	),
};

export const Colors: Story = {
	parameters: { controls: { disable: true } },
	render: () => (
		<Specimens>
			{(["default", "subtle", "muted", "accent", "error", "success", "warning"] as const).map(
				(color) => (
					<Specimen key={color} label={color}>
						<Heading color={color} size="4">
							Workspace activity
						</Heading>
					</Specimen>
				),
			)}
		</Specimens>
	),
};

export const SemanticLevels: Story = {
	parameters: { controls: { disable: true } },
	render: () => (
		<Specimens>
			<Specimen label="Level and visual size are independent">
				<Heading render={<h2 />} size="6">
					Account settings <Code>h2</Code>
				</Heading>
				<Heading render={<h3 />} size="4">
					Profile <Code>h3</Code>
				</Heading>
			</Specimen>
			<Specimen label="Render callback">
				<Heading
					render={(props) => <h3 {...props} data-story-element="render-callback" />}
					size="4"
				>
					Notifications <Code>h3</Code>
				</Heading>
			</Specimen>
		</Specimens>
	),
};
