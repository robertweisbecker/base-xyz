import { IconGlobe, IconLink, IconPaperclip } from "fyicons";
import type { Meta, StoryObj } from "@storybook/react-vite";
import * as stylex from "@stylexjs/stylex";
import { useState, type ReactNode } from "react";
import { Button, Menu } from "@/components";
import { Specimen, Specimens } from "@/components/storybook/specimen";
import { Stack } from "@/components/layout/layout";
import { Text } from "@/components/text/text";

import { ModelSelector } from "@/blocks/model-selector/model-selector";
import {
	exampleDefaultValue,
	exampleEffortOptions,
	exampleModelGroups,
	exampleSpeedOptions,
	getExampleModelLabel,
} from "@/blocks/model-selector/model-selector.examples";
import { PromptComposer, type PromptComposerRootProps } from "./prompt-composer";

type ComposerDemoProps = Pick<PromptComposerRootProps, "clearOnSubmit" | "defaultValue" | "layout">;

const meta = {
	title: "Blocks/AI/Prompt composer",
	component: PromptComposer.Root,
	args: {
		onSubmit: () => {},
	},
	argTypes: {
		onSubmit: { control: false },
	},
	parameters: {
		controls: { disable: true },
	},
} satisfies Meta<typeof PromptComposer.Root>;

export default meta;
type Story = StoryObj<typeof meta>;

export const Examples: Story = {
	render: () => (
		<Specimens>
			<Specimen label="Ready, empty" fill>
				<ComposerDemo testId="adaptive-prompt-composer" />
			</Specimen>
			<Specimen label="Ready, filled" fill>
				<ComposerDemo clearOnSubmit={false} defaultValue="Summarize the open review comments." />
			</Specimen>
			<Specimen label="Growing input" fill>
				<ComposerDemo
					testId="growing-prompt-composer"
					clearOnSubmit={false}
					defaultValue={
						"Summarize the open review comments.\nInclude the affected components and the verification steps."
					}
				/>
			</Specimen>
			<Specimen label="Always stacked" fill>
				<ComposerDemo testId="stacked-prompt-composer" layout="stacked" />
			</Specimen>
			<Specimen label="Disabled" fill>
				<PromptComposer.Root
					defaultValue="Summarize the open review comments."
					disabled
					onSubmit={() => {}}
				>
					<ComposerSurface />
				</PromptComposer.Root>
			</Specimen>
			<Specimen label="Generating" fill>
				<GeneratingDemo />
			</Specimen>
		</Specimens>
	),
};

function ComposerSurface({
	children,
	actions,
	submitting = false,
	onStop,
}: {
	children?: React.ReactNode;
	actions?: ReactNode;
	submitting?: boolean;
	onStop?: () => void;
}) {
	return (
		<PromptComposer.Surface>
			<PromptComposer.Input />
			<PromptComposer.Footer>
				<PromptComposer.Options>{children}</PromptComposer.Options>
				<PromptComposer.Actions>
					{actions}
					{submitting ? <PromptComposer.Stop onClick={onStop} /> : <PromptComposer.Submit />}
				</PromptComposer.Actions>
			</PromptComposer.Footer>
		</PromptComposer.Surface>
	);
}

function AddMenu({ setFeedback }: { setFeedback: (message: string) => void }) {
	return (
		<Menu.Root>
			<PromptComposer.AddTrigger />
			<PromptComposer.AddPopup>
				<Menu.Group>
					<Menu.GroupLabel>Add</Menu.GroupLabel>
					<Menu.Item onClick={() => setFeedback("Attachment action requested.")}>
						<Menu.ItemIcon>
							<IconPaperclip aria-hidden size={16} />
						</Menu.ItemIcon>
						<PromptComposer.AddItemContent>Files and folders</PromptComposer.AddItemContent>
					</Menu.Item>
					<Menu.Item onClick={() => setFeedback("Link action requested.")}>
						<Menu.ItemIcon>
							<IconLink aria-hidden size={16} />
						</Menu.ItemIcon>
						<PromptComposer.AddItemContent>
							<span>Add a link</span>
							<PromptComposer.AddItemDescription>Paste a URL</PromptComposer.AddItemDescription>
						</PromptComposer.AddItemContent>
					</Menu.Item>
				</Menu.Group>
			</PromptComposer.AddPopup>
		</Menu.Root>
	);
}

function GeneratingDemo() {
	const [feedback, setFeedback] = useState("Generating a response…");
	const [submitting, setSubmitting] = useState(true);
	const [webSearch, setWebSearch] = useState(false);

	return (
		<Stack gap={3} maxWidth="42rem" width="full">
			<PromptComposer.Root
				defaultValue="Summarize the open review comments."
				onSubmit={(prompt) => setFeedback(`Submitted: ${prompt}`)}
				submitting={submitting}
			>
				<ComposerSurface
					submitting={submitting}
					onStop={() => {
						setSubmitting(false);
						setFeedback("Generation stopped.");
					}}
				>
					<Button
						variant="neutral"
						size="sm"
						shape="pill"
						startSlot={<IconGlobe size="1em" aria-hidden />}
						aria-label="Search the web"
						aria-pressed={webSearch}
						onClick={() => {
							setWebSearch((enabled) => !enabled);
							setFeedback(webSearch ? "Web search disabled." : "Web search enabled.");
						}}
					>
						Search
					</Button>
				</ComposerSurface>
			</PromptComposer.Root>
			<Feedback>{feedback}</Feedback>
		</Stack>
	);
}

function ComposerDemo({ testId, ...props }: ComposerDemoProps & { testId?: string }) {
	const [feedback, setFeedback] = useState(
		"Press Enter to send. Use Shift + Enter for a new line.",
	);

	return (
		<Stack data-testid={testId} gap={3} maxWidth="42rem" width="full">
			<PromptComposer.Root {...props} onSubmit={(prompt) => setFeedback(`Submitted: ${prompt}`)}>
				<ComposerSurface
					actions={
						<ModelSelector.Root
							groups={exampleModelGroups}
							effortOptions={exampleEffortOptions}
							speedOptions={exampleSpeedOptions}
							defaultValue={exampleDefaultValue}
							onValueChange={(value, { reason }) =>
								setFeedback(
									{
										reset: "Model settings reset to defaults.",
										model: `Model changed to ${getExampleModelLabel(value.model)}.`,
										effort: `Effort changed to ${value.effort}.`,
										speed: `Speed changed to ${value.speed}.`,
									}[reason],
								)
							}
						>
							<ModelSelector.Trigger
								variant="neutral"
								size="sm"
								shape="pill"
								xstyle={storyParts.modelTrigger}
							/>
							<ModelSelector.Popup />
						</ModelSelector.Root>
					}
				>
					<AddMenu setFeedback={setFeedback} />
				</ComposerSurface>
			</PromptComposer.Root>
			<Feedback>{feedback}</Feedback>
		</Stack>
	);
}

function Feedback({ children }: { children: ReactNode }) {
	return (
		<Text aria-live="polite" size="1" color="muted">
			{children}
		</Text>
	);
}

const storyParts = stylex.create({
	modelTrigger: {
		maxWidth: "100%",
	},
});
