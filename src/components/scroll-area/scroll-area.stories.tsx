import type { Meta, StoryObj } from "@storybook/react-vite";
import { Box, Stack } from "@/components/layout/layout";
import { Specimen, Specimens } from "@/components/storybook/specimen";
import { Text } from "@/components/text/text";
import { ScrollArea, type ScrollAreaProps } from "./scroll-area";

type Orientation = NonNullable<ScrollAreaProps["orientation"]>;

const rows = Array.from({ length: 16 }, (_, index) => `Prototype ${index + 1}`);
const frames = { vertical: "280px", horizontal: "136px", both: "280px" } as const;

function Fixture({
	orientation,
	...props
}: Omit<ScrollAreaProps, "children"> & { orientation: Orientation }) {
	const horizontal = orientation !== "vertical";
	return (
		<Box height={frames[orientation]} width="280px">
			<ScrollArea orientation={orientation} {...props}>
				<Stack gap={2} p={3} width={horizontal ? "980px" : undefined}>
					{rows.map((row) => (
						<Text key={row}>{horizontal ? `${row} · ${"wide content ".repeat(8)}` : row}</Text>
					))}
				</Stack>
			</ScrollArea>
		</Box>
	);
}

const meta = {
	title: "Components/Scroll area",
	component: ScrollArea,
	args: {
		children: null,
		disableFade: false,
		label: "Recent prototypes",
		orientation: "vertical",
		showScrollbar: "hover",
		size: "fill",
	},
	argTypes: {
		children: { control: false },
		orientation: { control: "inline-radio", options: ["vertical", "horizontal", "both"] },
		showScrollbar: { control: "inline-radio", options: ["always", "scroll", "hover"] },
		size: { control: "inline-radio", options: ["fill", "content"] },
	},
	parameters: {
		controls: { include: ["disableFade", "label", "orientation", "showScrollbar", "size"] },
	},
} satisfies Meta<typeof ScrollArea>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {
	render: ({ children: _children, orientation = "vertical", ...args }) => (
		<Fixture orientation={orientation} {...args} />
	),
};

export const Options: Story = {
	parameters: { controls: { disable: true } },
	render: () => (
		<Specimens>
			{(["vertical", "horizontal", "both"] as const).map((orientation) => (
				<Specimen key={orientation} label={`Orientation: ${orientation}`}>
					<Fixture label={`${orientation} scroll area`} orientation={orientation} />
				</Specimen>
			))}
			{(["always", "scroll", "hover"] as const).map((mode) => (
				<Specimen key={mode} label={`Scrollbar: ${mode}`}>
					<Fixture
						label={`${mode} scrollbar visibility`}
						orientation="vertical"
						showScrollbar={mode}
					/>
				</Specimen>
			))}
			<Specimen label="Fade disabled">
				<Fixture disableFade label="Fade disabled" orientation="vertical" />
			</Specimen>
		</Specimens>
	),
};
