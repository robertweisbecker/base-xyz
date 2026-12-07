import type { Meta, StoryObj } from "@storybook/react-vite";
import { Specimen, Specimens } from "@/components/storybook/specimen";
import { Box, Stack, type StackProps } from "./layout";

const meta = {
	title: "Components/Layout/Stack",
	component: Stack,
	args: { gap: 3, orientation: "vertical" },
	argTypes: {
		align: { control: "select", options: ["start", "center", "end", "stretch", "baseline"] },
		gap: { control: "select", options: [0, 1, 2, 3, 4, 5, 6, 8] },
		justify: {
			control: "select",
			options: ["start", "center", "end", "space-between", "space-around", "space-evenly"],
		},
		orientation: { control: "inline-radio", options: ["vertical", "horizontal"] },
		reverse: { control: "boolean" },
		wrap: { control: "select", options: ["nowrap", "wrap", "wrap-reverse"] },
	},
	render: (args) => <Items {...args} />,
} satisfies Meta<typeof Stack>;

export default meta;
type Story = StoryObj<typeof meta>;

function Items(props: StackProps) {
	return (
		<Stack {...props}>
			{["First", "Second", "Third"].map((label) => (
				<Box
					key={label}
					bg="surfaceSubtle"
					borderColor="default"
					borderStyle="solid"
					p={3}
					radius="sm"
				>
					{label}
				</Box>
			))}
		</Stack>
	);
}

export const Playground: Story = {};

export const Orientation: Story = {
	parameters: { controls: { disable: true } },
	render: () => (
		<Specimens>
			<Specimen label="Horizontal">
				<Items gap={4} orientation="horizontal" />
			</Specimen>
			<Specimen label="Horizontal reverse">
				<Items gap={3} orientation="horizontal" reverse />
			</Specimen>
		</Specimens>
	),
};
