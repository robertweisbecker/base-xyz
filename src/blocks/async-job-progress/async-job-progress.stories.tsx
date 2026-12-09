import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button, Collapsible } from "@/components";
import { Specimen, Specimens } from "@/components/storybook/specimen";
import { Text } from "@/components/text/text";

import {
	AsyncJobProgress,
	type AsyncJobHeadingLevel,
	type AsyncJobProgressRootProps,
} from "./async-job-progress";

const meta = {
	title: "Blocks/AI/Task progress",
	component: AsyncJobProgress.Root,
	parameters: { controls: { disable: true } },
} satisfies Meta<typeof AsyncJobProgress.Root>;

export default meta;
type Story = StoryObj;

const cancel = (
	<Button size="sm" variant="neutral">
		Cancel
	</Button>
);

const states: (Pick<AsyncJobProgressRootProps, "status" | "value"> & {
	example: string;
	level?: AsyncJobHeadingLevel;
	title: string;
	description: string;
	details?: [string, ...string[]];
	action: React.ReactNode;
})[] = [
	{
		example: "Queued",
		status: "queued",
		title: "Export workspace data",
		description: "The export will start when the current job finishes.",
		action: cancel,
	},
	{
		example: "Running with known progress",
		status: "running",
		value: 62,
		title: "Export workspace data",
		description: "Collecting files and preparing the archive.",
		details: [
			"Show export log",
			"Collected 148 of 240 files",
			"Compressed 86 MB",
			"Estimated time remaining: 24 seconds",
		],
		action: cancel,
	},
	{
		example: "Running without a known value",
		status: "running",
		value: null,
		title: "Index knowledge base",
		description: "Discovering documents before indexing begins.",
		action: cancel,
	},
	{
		example: "Complete",
		status: "complete",
		level: 4,
		title: "Export workspace data",
		description: "The archive is ready to download.",
		details: ["Show export summary", "Created workspace-export.zip", "240 files · 132 MB"],
		action: <Button size="sm">Download archive</Button>,
	},
	{
		example: "Failed",
		status: "error",
		value: 76,
		title: "Export workspace data",
		description: "The export stopped before the archive could be created.",
		details: [
			"Show error details",
			"UploadError: Storage destination is unavailable",
			"Last successful file: assets/research-notes.pdf",
		],
		action: <Button size="sm">Retry</Button>,
	},
];

export const Examples: Story = {
	render: () => (
		<Specimens>
			{states.map(({ example, status, value, level, title, description, details, action }) => (
				<Specimen key={example} label={example} fill>
					<AsyncJobProgress.Root status={status} value={value}>
						<AsyncJobProgress.Header>
							<AsyncJobProgress.Heading>
								<AsyncJobProgress.Title level={level}>{title}</AsyncJobProgress.Title>
								<AsyncJobProgress.Description>{description}</AsyncJobProgress.Description>
							</AsyncJobProgress.Heading>
							<AsyncJobProgress.Status />
						</AsyncJobProgress.Header>
						<AsyncJobProgress.Progress />
						{details ? (
							<Collapsible.Root>
								<Collapsible.Trigger size="sm" variant="link">
									{details[0]}
									<Collapsible.Icon />
								</Collapsible.Trigger>
								<Collapsible.Panel>
									<Collapsible.Content>
										{details.slice(1).map((line) => (
											<Text key={line} render={<span />}>
												{line}
											</Text>
										))}
									</Collapsible.Content>
								</Collapsible.Panel>
							</Collapsible.Root>
						) : null}
						<AsyncJobProgress.Actions>{action}</AsyncJobProgress.Actions>
					</AsyncJobProgress.Root>
				</Specimen>
			))}
		</Specimens>
	),
};
