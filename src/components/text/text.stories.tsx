import type { Meta, StoryObj } from "@storybook/react-vite";
import * as stylex from "@stylexjs/stylex";
import { Box, Stack } from "@/components/layout/layout";
import { Specimen, Specimens } from "@/components/storybook/specimen";
import { Text } from "./text";
import { textStyles } from "./text.stylex";

const sizeOptions = ["1", "2", "3", "4", "5", "6", "7", "8", "9"] as const;
const fontFamilies = ["sans", "serif", "mono"] as const;
const fontWeights = ["regular", "medium", "semibold", "bold"] as const;
const colors = ["default", "subtle", "muted", "accent", "error", "success", "warning"] as const;

const meta = {
	title: "Components/Text",
	component: Text,
	args: {
		children:
			"Turmoil has engulfed the Galactic Republic. " +
			"The taxation of trade routes to outlying star systems is in dispute.\n" +
			"Hoping to resolve the matter with a blockade " +
			"of deadly battleships, the greedy Trade Federation " +
			"has stopped all shipping to the small planet of Naboo.\n" +
			"While the congress of the Republic endlessly debates " +
			"this alarming chain of events, the Supreme Chancellor " +
			"has secretly dispatched two Jedi Knights, the guardians " +
			"of peace and justice in the galaxy, to settle the conflict....",
		color: "default",
		fontFamily: "sans",
		fontWeight: "regular",
		size: "2",
		truncate: false,
		wrap: "wrap",
	},
	argTypes: {
		children: { control: "text" },
		size: { control: "select", options: sizeOptions },
		fontFamily: { control: "inline-radio", options: fontFamilies },
		fontWeight: { control: "select", options: fontWeights },
		color: { control: "select", options: [...colors, "inverse", "inverse-muted", "inherit"] },
		textAlign: { control: "inline-radio", options: ["start", "center", "end", "justify"] },
		wrap: { control: "inline-radio", options: ["wrap", "nowrap", "pretty", "balance"] },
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
	decorators: [
		(Story) => (
			<Box maxWidth="720px">
				<Story />
			</Box>
		),
	],
} satisfies Meta<typeof Text>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Sizes: Story = {
	parameters: { controls: { disable: true } },
	render: () => (
		<Specimens>
			{sizeOptions.map((size) => (
				<Specimen key={size} label={`Size ${size}`}>
					<Text size={size}>Text size {size}</Text>
				</Specimen>
			))}
		</Specimens>
	),
};

export const Styles: Story = {
	parameters: { controls: { disable: true } },
	render: () => (
		<Specimens>
			{fontFamilies.map((fontFamily) => (
				<Specimen key={fontFamily} label={fontFamily}>
					<Stack orientation="horizontal" gap={3} wrap="wrap" align="center">
						{fontWeights.map((fontWeight) => (
							<Text key={fontWeight} fontFamily={fontFamily} fontWeight={fontWeight} size="3">
								{fontWeight}
							</Text>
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
			<Specimen label="Colors">
				<Stack gap={3}>
					{colors.map((color) => (
						<Text key={color} color={color} fontWeight="medium">
							{color}
						</Text>
					))}
				</Stack>
			</Specimen>
			<Specimen label="Inverse" fill>
				<Box bg="inverse" p={3}>
					<Text color="inverse">inverse</Text>
					<Text color="inverse-muted">inverse-muted</Text>
				</Box>
			</Specimen>
		</Specimens>
	),
};

export const Rendering: Story = {
	parameters: { controls: { disable: true } },
	render: () => (
		<Specimens>
			<Specimen label="Rendered as a label with logical margin and alignment">
				<Text render={<label />} fontWeight="medium" ms={4} textAlign="center">
					Workspace name <input />
				</Text>
			</Specimen>
			<Specimen label="Exported text styles on native elements">
				<span {...stylex.props(textStyles.body)}>textStyles.body</span>
				<span {...stylex.props(textStyles.label)}>textStyles.label</span>
				<code {...stylex.props(textStyles.code)}>textStyles.code</code>
			</Specimen>
		</Specimens>
	),
};
