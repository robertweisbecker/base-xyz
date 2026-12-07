import type { Meta, StoryObj } from "@storybook/react-vite";
import { Specimen, Specimens } from "@/components/storybook/specimen";
import { Text } from "@/components/text/text";
import { Link } from "./link";

const meta = {
	title: "Components/Link",
	component: Link,
	args: {
		children: "Read the documentation",
		href: "#documentation",
		external: false,
		color: "accent",
	},
	argTypes: {
		children: { control: "text" },
		color: { control: "inline-radio", options: ["accent", "neutral", "inherit"] },
	},
	parameters: { controls: { include: ["children", "href", "external", "color"] } },
} satisfies Meta<typeof Link>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};

export const Examples: Story = {
	parameters: { controls: { disable: true } },
	render: () => (
		<Specimens>
			{(["accent", "neutral", "inherit"] as const).map((color) => (
				<Specimen key={color} label={color}>
					<Link href="#account-settings" color={color}>
						Account settings
					</Link>
				</Specimen>
			))}
			<Specimen label="External link">
				<Link href="https://base-ui.com/" external>
					Base UI documentation
				</Link>
			</Specimen>
			<Specimen label="In a sentence">
				<Text>
					Review the <Link href="#release-notes">release notes</Link> before upgrading.
				</Text>
			</Specimen>
		</Specimens>
	),
};
