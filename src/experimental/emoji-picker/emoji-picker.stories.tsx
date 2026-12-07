import type { Meta, StoryObj } from "@storybook/react-vite";
import { Specimen, Specimens } from "@/components/storybook/specimen";
import { EmojiPicker } from "./emoji-picker";
import "../ui-sdk/agent";

const meta = {
	title: "Experimental/Emoji picker",
	component: EmojiPicker,
	parameters: { controls: { disable: true } },
	decorators: [
		(Story) => (
			<Specimens>
				<Specimen label="↓ to browse · Enter to select · Esc to search">
					<Story />
				</Specimen>
			</Specimens>
		),
	],
} satisfies Meta<typeof EmojiPicker>;
export default meta;
type Story = StoryObj<typeof meta>;

export const Playground: Story = {};
export const RightToLeft: Story = {
	name: "Right to left",
	render: () => (
		<div dir="rtl">
			<EmojiPicker />
		</div>
	),
};
export const Cancellation: Story = {
	args: { onValueChange: (_, details) => details.cancel() },
};
