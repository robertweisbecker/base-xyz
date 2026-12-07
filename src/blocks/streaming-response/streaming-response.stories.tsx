import { IconArrowClockwise, IconCopy, IconStopFill } from "fyicons";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Button, Toolbar } from "@/components";
import { Stack } from "@/components/layout/layout";
import { Specimen, Specimens } from "@/components/storybook/specimen";
import { Text } from "@/components/text/text";

import { StreamingResponse, type StreamingResponseStatus } from "./streaming-response";

const meta = {
	title: "Blocks/AI/Streaming response",
	component: StreamingResponse.Root,
	parameters: { controls: { disable: true } },
} satisfies Meta<typeof StreamingResponse.Root>;

export default meta;
type Story = StoryObj<typeof meta>;

const responses = {
	streaming:
		"The project uses Base UI for accessible behavior and StyleX for its visual system. I’m checking the remaining stories against those conventions…",
	complete:
		"The Storybook review is complete. The updated stories now follow the shared structure and control conventions.",
	stopped: "Generation stopped after reviewing the current Storybook inventory.",
	error: "The response could not be completed. Try again when the connection is restored.",
} satisfies Record<StreamingResponseStatus, string>;

function ResponseActions({
	status,
	onRetry,
}: {
	status: StreamingResponseStatus;
	onRetry?: () => void;
}) {
	return (
		<StreamingResponse.Actions>
			{status === "error" ? null : (
				<Toolbar.Button aria-label="Copy response">
					<IconCopy aria-hidden size={16} />
				</Toolbar.Button>
			)}
			<Toolbar.Button aria-label="Try again" onClick={onRetry}>
				<IconArrowClockwise aria-hidden size={16} />
			</Toolbar.Button>
		</StreamingResponse.Actions>
	);
}

function InteractiveResponse() {
	const [status, setStatus] = useState<StreamingResponseStatus>("streaming");
	const [streamKey, setStreamKey] = useState(0);

	return (
		<StreamingResponse.Root aria-label="Streaming response" elapsedSeconds={131} status={status}>
			<StreamingResponse.Status />
			<StreamingResponse.Content
				streamKey={streamKey}
				onStreamingComplete={() => setStatus("complete")}
			>
				{responses.streaming}
			</StreamingResponse.Content>
			{status === "streaming" ? (
				<StreamingResponse.Actions>
					<Toolbar.Button aria-label="Stop generating" onClick={() => setStatus("stopped")}>
						<IconStopFill aria-hidden size={12} />
					</Toolbar.Button>
				</StreamingResponse.Actions>
			) : (
				<ResponseActions
					status={status}
					onRetry={() => {
						setStreamKey((key) => key + 1);
						setStatus("streaming");
					}}
				/>
			)}
		</StreamingResponse.Root>
	);
}

export const Examples: Story = {
	render: () => (
		<Specimens>
			<Specimen label="Streaming" fill>
				<InteractiveResponse />
			</Specimen>
			{(
				[
					["Complete", "complete"],
					["Stopped", "stopped"],
					["Error", "error"],
				] as const
			).map(([label, status]) => (
				<Specimen key={status} label={label} fill>
					<StreamingResponse.Root
						aria-label={`${label} response`}
						elapsedSeconds={131}
						status={status}
					>
						<StreamingResponse.Status />
						<StreamingResponse.Content>{responses[status]}</StreamingResponse.Content>
						<ResponseActions status={status} />
					</StreamingResponse.Root>
				</Specimen>
			))}
		</Specimens>
	),
};

export const ReplacementReset: Story = {
	render: () => <ReplacementResetFixture />,
};

function ReplacementResetFixture() {
	const [response, setResponse] = useState(
		"The initial response contains enough words to expose stale reveal state",
	);
	const [streamKey, setStreamKey] = useState(0);
	const [completionCount, setCompletionCount] = useState(0);

	return (
		<Specimens>
			<Specimen label="Streaming response replacement test" fill>
				<StreamingResponse.Root aria-label="Streaming replacement response" status="streaming">
					<StreamingResponse.Status />
					<StreamingResponse.Content
						data-testid="streaming-replacement-content"
						onStreamingComplete={() => setCompletionCount((count) => count + 1)}
						streamKey={streamKey}
					>
						{response}
					</StreamingResponse.Content>
					<Text data-testid="streaming-completion-count" data-value={completionCount}>
						{completionCount}
					</Text>
					<Stack gap={3} orientation="horizontal">
						<Button
							type="button"
							data-testid="streaming-replace"
							onClick={() => setResponse("The replacement response is ready")}
						>
							Replace response
						</Button>
						<Button
							type="button"
							data-testid="streaming-retry"
							onClick={() => setStreamKey((key) => key + 1)}
						>
							Retry same response
						</Button>
					</Stack>
				</StreamingResponse.Root>
			</Specimen>
		</Specimens>
	);
}
