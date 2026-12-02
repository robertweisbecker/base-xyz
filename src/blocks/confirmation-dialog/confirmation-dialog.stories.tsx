import { IconSendTilt } from "fyicons";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { StrictMode, useRef, useState, type ComponentProps, type ReactElement } from "react";
import { Button, Checkbox, Field, Label, Separator } from "@/components";
import { Stack } from "@/components/layout/layout";
import { Text } from "@/components/text/text";

import {
	ConfirmationDialog,
	type ConfirmationDialogProps,
	type ConfirmationDialogSuccessToast,
} from "./confirmation-dialog";

const meta = {
	title: "Blocks/Confirmation dialog",
	component: ConfirmationDialog.Root,
	parameters: {
		controls: { disable: true },
	},
} satisfies Meta<typeof ConfirmationDialog.Root>;

export default meta;
type Story = StoryObj;

const reviewItems = Array.from({ length: 28 }, (_, index) => ({
	label: `Milestone ${index + 1}`,
	status: index < 23 ? "Complete" : "Pending",
}));

export const Examples: Story = {
	render: () => (
		<Stack gap={8}>
			<Example title="Default">
				<ConfirmationDialog.Root
					trigger={<Button>Publish project</Button>}
					successToast={{
						title: "Project published",
						description: "The project is now available to everyone with access.",
					}}
				>
					<ConfirmationDialog.Header>
						<ConfirmationDialog.Title>Publish this project?</ConfirmationDialog.Title>
						<ConfirmationDialog.Description>
							Anyone with project access will be able to view the latest changes.
						</ConfirmationDialog.Description>
					</ConfirmationDialog.Header>
					<ConfirmationDialog.Body>
						Publishing makes the current version available immediately. You can continue editing and
						publish another version later.
					</ConfirmationDialog.Body>
					<ConfirmationDialog.Footer>
						<ConfirmationDialog.Actions>
							<ConfirmationDialog.Cancel>Cancel</ConfirmationDialog.Cancel>
							<ConfirmationDialog.Confirm>Publish</ConfirmationDialog.Confirm>
						</ConfirmationDialog.Actions>
					</ConfirmationDialog.Footer>
				</ConfirmationDialog.Root>
			</Example>

			<Separator />

			<Example title="With visual">
				<ConfirmationDialog.Root
					size="sm"
					trigger={<Button>Submit for review</Button>}
					successToast={{
						title: "App submitted",
						description: "The review team has been notified.",
					}}
				>
					<ConfirmationDialog.Header>
						<ConfirmationDialog.Visual>
							<IconSendTilt aria-hidden size={18} />
						</ConfirmationDialog.Visual>
						<ConfirmationDialog.Title>Submit app for review?</ConfirmationDialog.Title>
						<ConfirmationDialog.Description>
							The review team will be notified and can leave feedback on this version.
						</ConfirmationDialog.Description>
					</ConfirmationDialog.Header>
					<ConfirmationDialog.Body>
						You can continue working on a new draft while this version is under review.
					</ConfirmationDialog.Body>
					<ConfirmationDialog.Footer>
						<ConfirmationDialog.Actions>
							<ConfirmationDialog.Cancel>Cancel</ConfirmationDialog.Cancel>
							<ConfirmationDialog.Confirm>Submit</ConfirmationDialog.Confirm>
						</ConfirmationDialog.Actions>
					</ConfirmationDialog.Footer>
				</ConfirmationDialog.Root>
			</Example>

			<Separator />

			<Example title="With footer option">
				<ConfirmationDialog.Root
					trigger={<Button>Archive project</Button>}
					successToast={{
						title: "Project archived",
						description: "You can restore it from the archive.",
					}}
				>
					<ConfirmationDialog.Header>
						<ConfirmationDialog.Title>Archive this project?</ConfirmationDialog.Title>
						<ConfirmationDialog.Description>
							Archived projects are hidden from the active workspace.
						</ConfirmationDialog.Description>
					</ConfirmationDialog.Header>
					<ConfirmationDialog.Body>
						The project will remain available to workspace administrators from the archive.
					</ConfirmationDialog.Body>
					<ConfirmationDialog.Footer>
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
						<ConfirmationDialog.Actions>
							<ConfirmationDialog.Cancel>Cancel</ConfirmationDialog.Cancel>
							<ConfirmationDialog.Confirm>Archive</ConfirmationDialog.Confirm>
						</ConfirmationDialog.Actions>
					</ConfirmationDialog.Footer>
				</ConfirmationDialog.Root>
			</Example>

			<Separator />

			<Example title="Long content">
				<ConfirmationDialog.Root
					size="lg"
					trigger={<Button>Complete project</Button>}
					successToast={{
						title: "Project completed",
						description: "The project and its milestones are now read-only.",
					}}
				>
					<ConfirmationDialog.Header>
						<ConfirmationDialog.Title>Complete this project?</ConfirmationDialog.Title>
						<ConfirmationDialog.Description>
							Review the milestone status before making the project read-only.
						</ConfirmationDialog.Description>
					</ConfirmationDialog.Header>
					<ConfirmationDialog.Body label="Project milestone status">
						<Stack gap={3}>
							{reviewItems.map((item) => (
								<Stack
									key={item.label}
									align="center"
									gap={4}
									justify="space-between"
									orientation="horizontal"
								>
									<Text size="2" fontWeight="medium">
										{item.label}
									</Text>
									<Text size="1" color="muted">
										{item.status}
									</Text>
								</Stack>
							))}
						</Stack>
					</ConfirmationDialog.Body>
					<ConfirmationDialog.Footer>
						<ConfirmationDialog.Actions>
							<ConfirmationDialog.Cancel>Cancel</ConfirmationDialog.Cancel>
							<ConfirmationDialog.Confirm>Complete project</ConfirmationDialog.Confirm>
						</ConfirmationDialog.Actions>
					</ConfirmationDialog.Footer>
				</ConfirmationDialog.Root>
			</Example>
		</Stack>
	),
};

export const AsyncSettlement: Story = {
	render: () => (
		<StrictMode>
			<AsyncSettlementFixture />
		</StrictMode>
	),
};

function AsyncSettlementFixture() {
	const [operationCount, setOperationCount] = useState(0);
	const [errorCount, setErrorCount] = useState(0);
	const [retryOpen, setRetryOpen] = useState(false);
	const [closeCount, setCloseCount] = useState(0);
	const [abortCount, setAbortCount] = useState(0);
	const retryActionsRef = useRef<{ close: () => void; unmount: () => void } | null>(null);
	const retryAttemptedRef = useRef(false);

	async function resolveAsyncAction(signal: AbortSignal) {
		setOperationCount((count) => count + 1);
		// Records the request but still resolves, like an operation that can't be interrupted.
		signal.addEventListener("abort", () => setAbortCount((count) => count + 1));
		await settleAfterDelay();
	}

	async function rejectAsyncAction() {
		await settleAfterDelay();
		throw new Error("Async action failed");
	}

	async function rejectThenResolveAsyncAction() {
		const retrying = retryAttemptedRef.current;
		retryAttemptedRef.current = true;
		await settleAfterDelay();
		if (!retrying) throw new Error("Async action failed");
	}

	return (
		<Stack gap={3}>
			<Text data-testid="confirmation-operation-count" data-value={operationCount}>
				{operationCount}
			</Text>
			<Text data-testid="confirmation-error-count" data-value={errorCount}>
				{errorCount}
			</Text>
			<Text data-testid="confirmation-close-count" data-value={closeCount}>
				{closeCount}
			</Text>
			<Text data-testid="confirmation-abort-count" data-value={abortCount}>
				{abortCount}
			</Text>
			<AsyncSettlementDialog
				testId="resolve"
				trigger={<Button data-testid="resolve-trigger">Resolve async action</Button>}
				confirmLabel="Confirm resolve async action"
				onConfirm={resolveAsyncAction}
				successToast={{
					title: (
						<span data-testid="confirmation-success-announcement">Async action completed</span>
					),
				}}
			/>
			<AsyncSettlementDialog
				testId="reject"
				trigger={<Button data-testid="reject-trigger">Reject async action</Button>}
				confirmLabel="Confirm reject async action"
				onConfirm={rejectAsyncAction}
				onConfirmError={() => setErrorCount((count) => count + 1)}
				successToast={{
					title: (
						<span data-testid="confirmation-unexpected-success-announcement">
							Unexpected success
						</span>
					),
				}}
				failureToast={{
					title: <span data-testid="confirmation-failure-announcement">Async action failed</span>,
				}}
			/>
			<AsyncSettlementDialog
				testId="retry"
				trigger={<Button data-testid="retry-trigger">Reject then resolve async action</Button>}
				confirmLabel="Confirm retryable async action"
				open={retryOpen}
				onOpenChange={(open) => {
					setRetryOpen(open);
					if (!open) setCloseCount((count) => count + 1);
				}}
				actionsRef={retryActionsRef}
				onConfirm={rejectThenResolveAsyncAction}
				successToast={{
					title: <span data-testid="confirmation-retry-announcement">Async action completed</span>,
				}}
				failureToast={{
					title: <span data-testid="confirmation-failure-announcement">Async action failed</span>,
				}}
			/>
			<AsyncSettlementDialog
				testId="prevent"
				trigger={<Button data-testid="prevent-trigger">Prevent confirmation</Button>}
				confirmLabel="Prevent confirmation"
				onConfirmClick={(event) => event.preventDefault()}
				successToast={{
					title: (
						<span data-testid="confirmation-prevented-announcement">
							Prevented action completed
						</span>
					),
				}}
			/>
		</Stack>
	);
}

function AsyncSettlementDialog({
	confirmLabel,
	failureToast,
	onConfirm,
	onConfirmClick,
	onConfirmError,
	successToast,
	testId,
	trigger,
	...rootProps
}: Pick<ComponentProps<typeof ConfirmationDialog.Root>, "actionsRef" | "onOpenChange" | "open"> & {
	confirmLabel: string;
	failureToast?: ConfirmationDialogSuccessToast | false;
	onConfirm?: ConfirmationDialogProps["onConfirm"];
	onConfirmClick?: ComponentProps<typeof ConfirmationDialog.Confirm>["onClick"];
	onConfirmError?: (error: unknown) => void;
	successToast?: ConfirmationDialogSuccessToast | false;
	testId: string;
	trigger: ReactElement;
}) {
	return (
		<ConfirmationDialog.Root
			{...rootProps}
			trigger={trigger}
			onConfirm={onConfirm}
			onConfirmError={onConfirmError}
			successToast={successToast}
			failureToast={failureToast}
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

function settleAfterDelay() {
	return new Promise<void>((resolve) => {
		setTimeout(resolve, 500);
	});
}

function Example({ children, title }: { children: React.ReactNode; title: string }) {
	return (
		<Stack align="start" gap={3}>
			<Text size="1" color="muted">
				{title}
			</Text>
			{children}
		</Stack>
	);
}
