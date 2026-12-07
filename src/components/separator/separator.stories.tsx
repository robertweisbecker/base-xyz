import type { Meta, StoryObj } from "@storybook/react-vite";
import { Stack } from "@/components/layout/layout";
import { Specimen, Specimens } from "@/components/storybook/specimen";
import { Text } from "@/components/text/text";
import { Separator } from "./separator";

const meta = {
	title: "Components/Separator",
	component: Separator,
	args: { orientation: "horizontal" },
	argTypes: { orientation: { control: "inline-radio", options: ["horizontal", "vertical"] } },
	parameters: { controls: { include: ["orientation"] } },
} satisfies Meta<typeof Separator>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Orientation: Story = {
	parameters: { controls: { disable: true } },
	render: () => (
		<Specimens>
			<Specimen label="Horizontal" fill>
				<Stack gap={3}>
					<Text size="2">The quick brown fox</Text>
					<Separator />
					<Text color="muted" size="2">
						No updates in the last hour.
					</Text>
				</Stack>
			</Specimen>
			<Specimen label="Vertical">
				<Stack orientation="horizontal" gap={3} wrap="wrap" align="center">
					<Text render={<span />} size="2">
						Overview
					</Text>
					<Separator orientation="vertical" />
					<Text render={<span />} size="2">
						Activity
					</Text>
					<Separator orientation="vertical" />
					<Text render={<span />} size="2">
						Settings
					</Text>
				</Stack>
			</Specimen>
		</Specimens>
	),
};
