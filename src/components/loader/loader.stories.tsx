import type { Meta, StoryObj } from "@storybook/react-vite";
import { Specimen, Specimens } from "@/components/storybook/specimen";
import { Text } from "@/components/text/text";
import { Loader, type LoaderProps } from "./loader";

type LoaderStoryArgs = LoaderProps & { _color: string; _fontSize: number };

const meta = {
	title: "Components/Loader",
	component: Loader,
	args: { "aria-label": "Loading", _color: "#1677ff", _fontSize: 24 },
	argTypes: {
		"aria-label": { control: "text" },
		_color: { control: "color" },
		_fontSize: { control: { type: "range", min: 8, max: 64, step: 1 } },
		size: { control: "text" },
	},
	parameters: { controls: { include: ["aria-label", "size", "_fontSize", "_color"] } },
} satisfies Meta<LoaderStoryArgs>;

export default meta;
type Story = StoryObj<LoaderStoryArgs>;

export const Playground: Story = {
	render: ({ _color, _fontSize, ...props }) => (
		<span style={{ color: _color, fontSize: _fontSize }}>
			<Loader {...props} />
		</span>
	),
};

export const Examples: Story = {
	parameters: { controls: { disable: true } },
	render: () => (
		<Specimens>
			{(
				[
					["1", "default"],
					["3", "accent"],
					["6", "error"],
				] as const
			).map(([size, color]) => (
				<Specimen key={size} label={`Inherits text size ${size} and ${color} color`}>
					<Text size={size} color={color}>
						<Loader aria-label="Loading" />
					</Text>
				</Specimen>
			))}
		</Specimens>
	),
};
