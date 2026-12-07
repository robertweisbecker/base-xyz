import type { Meta, StoryObj } from "@storybook/react-vite";
import { Specimen, Specimens } from "@/components/storybook/specimen";
import { GoalToolbar } from "./goal-toolbar";

const meta = {
	title: "Blocks/AI/Goal toolbar",
	component: GoalToolbar,
	parameters: { controls: { disable: true } },
} satisfies Meta<typeof GoalToolbar>;

export default meta;
type Story = StoryObj;

const goal = "Standardize Storybook stories across the component library.";

export const Examples: Story = {
	render: () => (
		<Specimens>
			{(
				[
					["Active goal", true, goal],
					["Inactive goal", false, goal],
					[
						"Long description",
						true,
						"Audit every component and block story, consolidate repetitive examples, preserve meaningful controls, and verify the resulting Storybook navigation and behavior.",
					],
				] as const
			).map(([label, active, description]) => (
				<Specimen key={label} label={label} fill>
					<GoalToolbar defaultActive={active} defaultDescription={description} />
				</Specimen>
			))}
		</Specimens>
	),
};
