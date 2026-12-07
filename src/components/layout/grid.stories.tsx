import type { Meta, StoryObj } from "@storybook/react-vite";
import x from "@stylexjs/atoms";
import * as stylex from "@stylexjs/stylex";
import { breakpoints } from "@/styles/constants.stylex";
import { Card } from "@/components/card/card";
import { Specimen, Specimens } from "@/components/storybook/specimen";
import { Box, Grid, type BoxProps } from "./layout";

const meta = {
	title: "Components/Layout/Grid",
	component: Grid,
	args: { columns: 3, gap: 3 },
	argTypes: {
		align: { control: "select", options: ["start", "center", "end", "stretch", "baseline"] },
		columns: { control: { type: "number", min: 1, max: 12, step: 1 } },
		flow: { control: "select", options: ["row", "column", "dense", "row dense", "column dense"] },
		gap: { control: "select", options: [0, 1, 2, 3, 4, 5, 6, 8] },
		justify: { control: "select", options: ["start", "center", "end", "stretch"] },
		placeContent: {
			control: "select",
			options: [
				"start",
				"center",
				"end",
				"stretch",
				"space-between",
				"space-around",
				"space-evenly",
			],
		},
		placeItems: { control: "select", options: ["start", "center", "end", "stretch", "baseline"] },
	},
	parameters: {
		controls: {
			include: ["align", "columns", "flow", "gap", "justify", "placeContent", "placeItems"],
		},
	},
	render: (args) => (
		<Grid {...args}>
			<Item columnSpan={2}>Spans two columns</Item>
			<Item>One column</Item>
			<Item columnSpan="full">Full row</Item>
		</Grid>
	),
} satisfies Meta<typeof Grid>;

export default meta;
type Story = StoryObj<typeof meta>;

function Item(props: BoxProps) {
	return (
		<Box
			bg="surfaceSubtle"
			borderColor="default"
			borderStyle="solid"
			p={3}
			radius="sm"
			{...props}
		/>
	);
}

export const Playground: Story = {};

export const ResponsiveSpanStyle: Story = {
	args: { columns: 12, gap: 3 },
	parameters: { controls: { disable: true } },
	render: (args) => (
		<Specimens>
			<Specimen label="Predeclared responsive span and a static Atom span" fill>
				<Grid {...args}>
					<Card.Root xstyle={styles.responsiveSpan}>
						<Card.Content>
							<Card.Title>Predeclared responsive span</Card.Title>
						</Card.Content>
					</Card.Root>
					<Card.Root xstyle={x.gridColumn["span 6 / span 6"]}>
						<Card.Content>Atom six-column span</Card.Content>
					</Card.Root>
				</Grid>
			</Specimen>
		</Specimens>
	),
};

const styles = stylex.create({
	responsiveSpan: {
		gridColumn: {
			default: "span 12 / span 12",
			[breakpoints.md]: "span 6 / span 6",
		},
	},
});
