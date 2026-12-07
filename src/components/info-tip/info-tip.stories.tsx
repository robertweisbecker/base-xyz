import type { Meta, StoryObj } from "@storybook/react-vite";
import { Stack } from "@/components/layout/layout";
import { Specimen, Specimens } from "@/components/storybook/specimen";
import { Text } from "@/components/text/text";
import { InfoTip } from "./info-tip";

const sizes = ["xs", "sm", "md", "lg"] as const;

const meta = {
	title: "Components/Info tip",
	component: InfoTip,
	args: { content: "This setting applies to everyone in the workspace.", help: false, size: "sm" },
	argTypes: {
		content: { control: "text" },
		size: { control: "inline-radio", options: sizes },
	},
	parameters: { controls: { include: ["content", "help", "size"] } },
} satisfies Meta<typeof InfoTip>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Examples: Story = {
	parameters: { controls: { disable: true } },
	render: () => (
		<Specimens>
			{[false, true].map((help) => (
				<Specimen key={String(help)} label={help ? "Help" : "Information"}>
					<Stack orientation="horizontal" gap={3} wrap="wrap" align="center">
						{sizes.map((size) => (
							<InfoTip key={size} content={`Size ${size}`} help={help} size={size} />
						))}
					</Stack>
				</Specimen>
			))}
			<Specimen label="Rich content">
				<InfoTip
					help
					content={
						<Stack gap={1}>
							<Text fontWeight="medium">Workspace visibility</Text>
							<Text color="muted">Only members of this workspace can view the project.</Text>
						</Stack>
					}
				/>
			</Specimen>
		</Specimens>
	),
};
