import type { Meta, StoryObj } from "@storybook/react-vite";
import x from "@stylexjs/atoms";
import { Heading } from "@/components/heading/heading";
import { Specimen, Specimens } from "@/components/storybook/specimen";
import { Box } from "./layout";

const meta = {
	title: "Components/Layout/Box",
	component: Box,
	args: {
		bg: "surfaceSubtle",
		p: 4,
		radius: "md",
		shadow: "sm",
	},
	argTypes: {
		bg: { control: "select", options: ["canvas", "surface", "surfaceSubtle", "elevated"] },
		color: { control: "select", options: ["default", "muted", "accent", "error"] },
		p: { control: "select", options: [0, 1, 2, 3, 4, 5, 6, 8] },
		radius: { control: "select", options: ["xxs", "xs", "sm", "md", "lg", "xl", "full"] },
		shadow: { control: "select", options: ["none", "sm", "md", "lg"] },
	},
	render: (args) => <Box {...args}>Token-backed box</Box>,
} satisfies Meta<typeof Box>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Examples: Story = {
	args: { bg: undefined, p: undefined, radius: undefined, shadow: undefined },
	parameters: { controls: { disable: true } },
	render: () => (
		<Specimens>
			<Specimen label="Logical insets" fill>
				<Box
					borderColor="default"
					borderStyle="solid"
					height="12rem"
					position="relative"
					radius="md"
				>
					<Box
						bg="accent"
						insetEnd={2}
						insetStart={-2}
						insetTop={4}
						p={3}
						position="absolute"
						radius="lg"
					>
						Logical insets
					</Box>
				</Box>
			</Specimen>
			<Specimen label="Polymorphic">
				<Box
					render={<section aria-labelledby="box-heading" />}
					p={4}
					borderColor="default"
					borderStyle="solid"
					radius="md"
				>
					<Heading id="box-heading" render={<h2 />} size="4">
						Rendered as a section
					</Heading>
				</Box>
			</Specimen>
			<Specimen label="Width and precedence">
				<Box width="40rem">
					<Box bg="surfaceSubtle" p={2} width="calc(100% - 2rem)">
						Custom CSS width
					</Box>
					<Box bg="surfaceSubtle" p={2} width="full" xstyle={x.width["12rem"]}>
						xstyle wins over width
					</Box>
					<Box borderColor="default" borderStyle="solid" m={1} mx={2}>
						Axis spacing wins
					</Box>
				</Box>
			</Specimen>
		</Specimens>
	),
};
