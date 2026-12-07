import type { Meta, StoryObj } from "@storybook/react-vite";
import { IconFolderOpen, IconSearch } from "fyicons";
import { Button } from "@/components/button/button";
import { Specimen, Specimens } from "@/components/storybook/specimen";
import { EmptyState, type EmptyStateProps } from "./empty-state";

type EmptyStateStoryArgs = EmptyStateProps & { _showSecondaryAction: boolean };

const iconOptions = {
	None: undefined,
	Folder: <IconFolderOpen aria-hidden size="1em" />,
	Search: <IconSearch aria-hidden size="1em" />,
};

const meta = {
	title: "Components/Empty state",
	component: EmptyState,
	args: {
		description:
			"Create your first project to organize files, tasks, and collaborators in one place.",
		headingLevel: "h2",
		icon: iconOptions.Folder,
		_showSecondaryAction: true,
		size: "md",
		title: "No projects yet",
	},
	argTypes: {
		description: { control: "text" },
		headingLevel: { control: "select", options: ["h1", "h2", "h3", "h4", "h5", "h6"] },
		icon: { control: "select", mapping: iconOptions, options: Object.keys(iconOptions) },
		size: { control: "inline-radio", options: ["sm", "md", "lg"] },
		title: { control: "text" },
	},
	parameters: {
		controls: {
			include: ["title", "description", "headingLevel", "size", "icon", "_showSecondaryAction"],
		},
	},
} satisfies Meta<EmptyStateStoryArgs>;

export default meta;
type Story = StoryObj<EmptyStateStoryArgs>;

export const Playground: Story = {
	render: ({ _showSecondaryAction, ...args }) => (
		<EmptyState {...args}>
			<Button size={args.size === "sm" ? "sm" : "md"}>Create project</Button>
			{_showSecondaryAction && (
				<Button size={args.size === "sm" ? "sm" : "md"} variant="secondary">
					Import project
				</Button>
			)}
		</EmptyState>
	),
};

export const Examples: Story = {
	parameters: { controls: { disable: true } },
	render: () => (
		<Specimens>
			<Specimen label="First-use state" fill>
				<EmptyState
					description="Create your first project to organize files, tasks, and collaborators in one place."
					headingLevel="h3"
					icon={iconOptions.Folder}
					size="lg"
					title="No projects yet"
				>
					<Button>Create project</Button>
					<Button variant="secondary">Import project</Button>
				</EmptyState>
			</Specimen>
			<Specimen label="No results" fill>
				<EmptyState
					description="Try a different keyword or clear the active filters."
					headingLevel="h3"
					icon={iconOptions.Search}
					size="sm"
					title="No matching projects"
				>
					<Button size="sm" variant="secondary">
						Clear filters
					</Button>
				</EmptyState>
			</Specimen>
			<Specimen label="Message only" fill>
				<EmptyState
					description="Files shared with you will appear here."
					headingLevel="h3"
					title="Nothing shared yet"
				/>
			</Specimen>
		</Specimens>
	),
};
