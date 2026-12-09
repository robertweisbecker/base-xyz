import { IconSendTilt } from "fyicons";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { StrictMode, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { Button, Checkbox, Field, Label } from "@/components";
import { Specimen, Specimens } from "@/components/storybook/specimen";
import { Stack } from "@/components/layout/layout";
import { Text } from "@/components/text/text";

import { ConfirmationDialog, type ConfirmationDialogProps } from "./confirmation-dialog";

const meta = {
	title: "Blocks/Confirmation dialog",
	component: ConfirmationDialog.Root,
	parameters: { controls: { disable: true } },
} satisfies Meta<typeof ConfirmationDialog.Root>;

export default meta;
type Story = StoryObj;

const milestones = (
	<Stack gap={3}>
		{Array.from({ length: 28 }, (_, index) => (
			<Stack key={index} align="center" gap={4} justify="space-between" orientation="horizontal">
				<Text size="2" fontWeight="medium">
					Milestone {index + 1}
				</Text>
				<Text size="1" color="muted">
					{index < 23 ? "Complete" : "Pending"}
				</Text>
			</Stack>
		))}
	</Stack>
);

const examples: {
	example: string;
	size?: ConfirmationDialogProps["size"];
	trigger: string;
	toast: [string, string];
	visual?: ReactNode;
	title: string;
	description: string;
	bodyLabel?: string;
	body: ReactNode;
	option?: boolean;
	confirm: string;
}[] = [
	{
		example: "Default",
		trigger: "Publish project",
		toast: ["Project published", "The project is now available to everyone with access."],
		title: "Publish this project?",
		description: "Anyone with project access will be able to view the latest changes.",
		body: "Publishing makes the current version available immediately. You can continue editing and publish another version later.",
		confirm: "Publish",
	},
	{
		example: "With visual",
		size: "sm",
		trigger: "Submit for review",
		toast: ["App submitted", "The review team has been notified."],
		visual: <IconSendTilt aria-hidden size={18} />,
		title: "Submit app for review?",
		description: "The review team will be notified and can leave feedback on this version.",
		body: "You can continue working on a new draft while this version is under review.",
		confirm: "Submit",
	},
	{
		example: "With footer option",
		trigger: "Archive project",
		toast: ["Project archived", "You can restore it from the archive."],
		title: "Archive this project?",
		description: "Archived projects are hidden from the active workspace.",
		body: "The project will remain available to workspace administrators from the archive.",
		option: true,
		confirm: "Archive",
	},
	{
		example: "Long content",
		size: "lg",
		trigger: "Complete project",
		toast: ["Project completed", "The project and its milestones are now read-only."],
		title: "Complete this project?",
		description: "Review the milestone status before making the project read-only.",
		bodyLabel: "Project milestone status",
		body: milestones,
		confirm: "Complete project",
	},
];

export const Examples: Story = {
	render: () => (
		<Specimens>
			{examples.map((example) => (
				<Specimen key={example.example} label={example.example}>
					<ConfirmationDialog.Root
						size={example.size}
						trigger={<Button>{example.trigger}</Button>}
						successToast={{ title: example.toast[0], description: example.toast[1] }}
					>
						<ConfirmationDialog.Header>
							{example.visual ? (
								<ConfirmationDialog.Visual>{example.visual}</ConfirmationDialog.Visual>
							) : null}
							<ConfirmationDialog.Title>{example.title}</ConfirmationDialog.Title>
							<ConfirmationDialog.Description>{example.description}</ConfirmationDialog.Description>
						</ConfirmationDialog.Header>
						<ConfirmationDialog.Body label={example.bodyLabel}>
							{example.body}
						</ConfirmationDialog.Body>
						<ConfirmationDialog.Footer>
							{example.option ? (
								<Field.Root>
									<Stack
										render={<Label variant="item" />}
										orientation="horizontal"
										align="start"
										gap={2}
									>
										<Checkbox name="skip-archive-confirmation" />
										Do not ask again
									</Stack>
								</Field.Root>
							) : null}
							<ConfirmationDialog.Actions>
								<ConfirmationDialog.Cancel>Cancel</ConfirmationDialog.Cancel>
								<ConfirmationDialog.Confirm>{example.confirm}</ConfirmationDialog.Confirm>
							</ConfirmationDialog.Actions>
						</ConfirmationDialog.Footer>
					</ConfirmationDialog.Root>
				</Specimen>
			))}
		</Specimens>
	),
};

export const AsyncSettlement: Story = {
	render: () => (
		<StrictMode>
			<AsyncSettlementFixture />
		</StrictMode>
	),
};

const settleAfterDelay = () => new Promise<void>((resolve) => setTimeout(resolve, 500));

const announcement = (testId: string, text: string) => ({
	title: <span data-testid={`confirmation-${testId}-announcement`}>{text}</span>,
});

function AsyncSettlementFixture() {
	const [counts, setCounts] = useState({ operation: 0, error: 0, close: 0, abort: 0 });
	const [retryOpen, setRetryOpen] = useState(false);
	const retryAttemptedRef = useRef(false);
	const retryActionsRef = useRef<{ close: () => void; unmount: () => void } | null>(null);
	const count = (key: keyof typeof counts) =>
		setCounts((current) => ({ ...current, [key]: current[key] + 1 }));

	return (
		<Specimens>
			<Specimen label="Async settlement">
				<Stack gap={3}>
					{Object.entries(counts).map(([key, value]) => (
						<Text key={key} data-testid={`confirmation-${key}-count`} data-value={value}>
							{value}
						</Text>
					))}
					<AsyncSettlementDialog
						testId="resolve"
						trigger="Resolve async action"
						confirmLabel="Confirm resolve async action"
						onConfirm={async (signal) => {
							count("operation");
							// Records the request but still resolves, like an operation that can't be interrupted.
							signal.addEventListener("abort", () => count("abort"));
							await settleAfterDelay();
						}}
						successToast={announcement("success", "Async action completed")}
					/>
					<AsyncSettlementDialog
						testId="reject"
						trigger="Reject async action"
						confirmLabel="Confirm reject async action"
						onConfirm={async () => {
							await settleAfterDelay();
							throw new Error("Async action failed");
						}}
						onConfirmError={() => count("error")}
						successToast={announcement("unexpected-success", "Unexpected success")}
						failureToast={announcement("failure", "Async action failed")}
					/>
					<AsyncSettlementDialog
						testId="retry"
						trigger="Reject then resolve async action"
						confirmLabel="Confirm retryable async action"
						open={retryOpen}
						onOpenChange={(open) => {
							setRetryOpen(open);
							if (!open) count("close");
						}}
						actionsRef={retryActionsRef}
						onConfirm={async () => {
							const retrying = retryAttemptedRef.current;
							retryAttemptedRef.current = true;
							await settleAfterDelay();
							if (!retrying) throw new Error("Async action failed");
						}}
						successToast={announcement("retry", "Async action completed")}
						failureToast={announcement("failure", "Async action failed")}
					/>
					<AsyncSettlementDialog
						testId="prevent"
						trigger="Prevent confirmation"
						confirmLabel="Prevent confirmation"
						onConfirmClick={(event) => event.preventDefault()}
						successToast={announcement("prevented", "Prevented action completed")}
					/>
				</Stack>
			</Specimen>
		</Specimens>
	);
}

function AsyncSettlementDialog({
	confirmLabel,
	onConfirmClick,
	testId,
	trigger,
	...props
}: Omit<ConfirmationDialogProps, "children" | "trigger"> & {
	confirmLabel: string;
	onConfirmClick?: ComponentProps<typeof ConfirmationDialog.Confirm>["onClick"];
	testId: string;
	trigger: string;
}) {
	return (
		<ConfirmationDialog.Root
			{...props}
			trigger={<Button data-testid={`${testId}-trigger`}>{trigger}</Button>}
		>
			<ConfirmationDialog.Header>
				<ConfirmationDialog.Title data-testid={`${testId}-title`}>
					Confirm async action?
				</ConfirmationDialog.Title>
				<ConfirmationDialog.Description>
					The operation will settle before this dialog closes.
				</ConfirmationDialog.Description>
			</ConfirmationDialog.Header>
			<ConfirmationDialog.Body>Review the operation before confirming it.</ConfirmationDialog.Body>
			<ConfirmationDialog.Footer>
				<ConfirmationDialog.Actions>
					<ConfirmationDialog.Cancel data-testid={`${testId}-cancel`}>
						Cancel
					</ConfirmationDialog.Cancel>
					<ConfirmationDialog.Confirm data-testid={`${testId}-confirm`} onClick={onConfirmClick}>
						{confirmLabel}
					</ConfirmationDialog.Confirm>
				</ConfirmationDialog.Actions>
			</ConfirmationDialog.Footer>
		</ConfirmationDialog.Root>
	);
}
