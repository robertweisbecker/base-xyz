import {
	IconAlertFill,
	IconCheck,
	IconCircleCheckFill,
	IconCopy,
	IconFloppyDisk,
	IconPencil,
	IconPlugsUnplug,
	IconSendTilt,
	IconX,
} from "fyicons";
import type { Meta, StoryObj } from "@storybook/react-vite";
import { useRef, useState } from "react";
import { Button, IconButton } from "@/components/button/button";
import { Stack } from "@/components/layout/layout";
import { Loader } from "@/components/loader/loader";
import { MeterGauge } from "@/components/meter/meter-gauge";
import { Specimen, Specimens } from "@/components/storybook/specimen";
import { Text } from "@/components/text/text";
import { Tooltip } from "@/components/tooltip/tooltip";
import { Toast } from "./toast";

type StoryArgs = {
	_side: "top" | "right" | "bottom" | "left";
	_align: "start" | "center" | "end";
	_limit: number;
	_swipeDirection: "up" | "down" | "left" | "right";
	_timeout: number;
};
type Placement = Pick<StoryArgs, "_side" | "_align">;

const meta = {
	title: "Components/Toast",
	args: { _side: "top", _align: "center", _limit: 3, _swipeDirection: "right", _timeout: 5000 },
	argTypes: {
		_side: { control: "inline-radio", options: ["top", "right", "bottom", "left"] },
		_align: { control: "inline-radio", options: ["start", "center", "end"] },
		_limit: { control: { type: "number", min: 1, max: 10, step: 1 } },
		_swipeDirection: { control: "inline-radio", options: ["up", "down", "left", "right"] },
		_timeout: { control: { type: "number", min: 0, step: 500 } },
	},
} satisfies Meta<StoryArgs>;

export default meta;
type Story = StoryObj<StoryArgs>;

const row = { align: "center", gap: 3, orientation: "horizontal", wrap: "wrap" } as const;

export const Playground: Story = {
	parameters: { controls: { include: ["_limit", "_swipeDirection", "_timeout"] } },
	render: ({ _limit, _swipeDirection, _timeout }) => (
		<Toast.Provider limit={_limit} timeout={_timeout}>
			<StackedExample swipeDirection={_swipeDirection} />
		</Toast.Provider>
	),
};

export const Stacking: Story = {
	parameters: { controls: { include: ["_limit", "_swipeDirection"] } },
	render: ({ _limit, _swipeDirection }) => (
		<Toast.Provider timeout={0} limit={_limit}>
			<Specimens>
				<Specimen label="Create several toasts, then hover or focus the stack to expand it">
					<StackedExample showStackControls swipeDirection={_swipeDirection} />
				</Specimen>
			</Specimens>
		</Toast.Provider>
	),
};

export const AnchoredVariants: Story = {
	parameters: { controls: { include: ["_side", "_align", "_limit", "_timeout"] } },
	render: ({ _side, _align, _limit, _timeout }) => (
		<Toast.AnchoredProvider limit={_limit} timeout={_timeout}>
			<Tooltip.Provider>
				<Specimens>
					<Specimen label="Default: a standard toast positioned relative to its trigger">
						<DefaultAnchoredExample _side={_side} _align={_align} />
					</Specimen>
					<Specimen label="Tooltip: the ordinary tooltip is disabled while its feedback is visible">
						<TooltipAnchoredExample _side={_side} _align={_align} />
					</Specimen>
					<Specimen label="Popover: title, description, status, and close action">
						<PopoverAnchoredExample _side={_side} _align={_align} />
					</Specimen>
					<Specimen label="Pill: start a goal, update its progress, then complete it or disconnect">
						<PillAnchoredExample _side={_side} _align={_align} />
					</Specimen>
				</Specimens>
			</Tooltip.Provider>
		</Toast.AnchoredProvider>
	),
};

const deduplicatedToastManager = Toast.createAnchoredToastManager();

export const AnchoredDeduplicated: Story = {
	parameters: { controls: { include: ["_side", "_align", "_limit", "_timeout"] } },
	render: ({ _side, _align, _limit, _timeout }) => (
		<Toast.AnchoredProvider
			toastManager={deduplicatedToastManager}
			limit={_limit}
			timeout={_timeout}
		>
			<Specimens>
				<Specimen label="Click repeatedly: the stable ID updates one toast and replays its attention animation">
					<DeduplicatedAnchoredExample _side={_side} _align={_align} />
				</Specimen>
			</Specimens>
		</Toast.AnchoredProvider>
	),
};

const stackMessages = [
	"Your project settings are up to date.",
	"Three collaborators were notified about your changes.",
	"All checks passed. This longer message demonstrates how differently sized notifications animate in the stack.",
];

function StackedExample({
	showStackControls = false,
	swipeDirection,
}: {
	showStackControls?: boolean;
	swipeDirection: StoryArgs["_swipeDirection"];
}) {
	const manager = Toast.useToastManager();
	const count = useRef(0);

	function createToast(description = stackMessages[0]) {
		count.current += 1;
		manager.add({
			title: `Changes saved ${count.current > 1 ? `(${count.current})` : ""}`,
			description,
		});
	}

	return (
		<>
			<Stack {...row}>
				<Button onClick={() => createToast()}>Create toast</Button>
				{showStackControls && (
					<>
						<Button
							variant="secondary"
							onClick={() => {
								for (const message of stackMessages) createToast(message);
							}}
						>
							Create stack
						</Button>
						<Button variant="ghost" onClick={() => manager.close()}>
							Dismiss all
						</Button>
					</>
				)}
			</Stack>
			<Toast.Portal>
				<Toast.Viewport>
					<ToastList swipeDirection={swipeDirection} />
				</Toast.Viewport>
			</Toast.Portal>
		</>
	);
}

function ToastList({ swipeDirection }: { swipeDirection: StoryArgs["_swipeDirection"] }) {
	const { toasts } = Toast.useToastManager();

	return toasts.map((toast) => (
		<Toast.Root key={toast.id} toast={toast} swipeDirection={swipeDirection}>
			<Toast.Content>
				<Toast.Text>
					<Toast.Title />
					<Toast.Description />
				</Toast.Text>
				<Toast.Close aria-label="Dismiss notification">
					<IconX aria-hidden size={16} />
				</Toast.Close>
			</Toast.Content>
		</Toast.Root>
	));
}

/** Shared anchor wiring: returns the anchor ref and a positioner factory for this placement. */
function useAnchor({ _side, _align }: Placement, sideOffset: number) {
	const anchorRef = useRef<HTMLButtonElement | null>(null);
	const positionerProps = () => ({
		anchor: anchorRef.current,
		side: _side,
		align: _align,
		sideOffset,
	});
	return { anchorRef, positionerProps };
}

function DefaultAnchoredExample(placement: Placement) {
	const manager = Toast.useAnchoredToastManager();
	const { anchorRef, positionerProps } = useAnchor(placement, 10);

	return (
		<Button
			ref={anchorRef}
			onClick={() =>
				manager.add({
					id: "settings-saved",
					title: "Changes saved",
					description: "Your notification preferences are up to date.",
					positionerProps: positionerProps(),
					data: {
						variant: "default",
						tone: "success",
						status: "success",
						icon: <IconCircleCheckFill aria-hidden size={20} />,
						dismissible: true,
					},
				})
			}
			startSlot={<IconFloppyDisk size="1em" aria-hidden />}
		>
			Save preferences
		</Button>
	);
}

function TooltipAnchoredExample(placement: Placement) {
	const manager = Toast.useAnchoredToastManager();
	const { anchorRef, positionerProps } = useAnchor(placement, 10);
	const [feedbackVisible, setFeedbackVisible] = useState(false);

	function copyLink() {
		void navigator.clipboard?.writeText("https://example.com/design-system").catch(() => null);
		setFeedbackVisible(true);
		manager.add({
			id: "copy-feedback",
			description: "Copied!",
			timeout: 1600,
			onClose: () => setFeedbackVisible(false),
			positionerProps: positionerProps(),
			data: { variant: "tooltip", tone: "neutral", status: "success", dismissible: false },
		});
	}

	return (
		<Tooltip.Root disabled={feedbackVisible}>
			<Tooltip.Trigger
				ref={anchorRef}
				closeOnClick={false}
				render={
					<IconButton
						icon={
							feedbackVisible ? (
								<IconCheck size="1em" aria-hidden />
							) : (
								<IconCopy size="1em" aria-hidden />
							)
						}
						label="Copy design system link"
						onClick={copyLink}
						tooltip={false}
						variant="neutral"
					/>
				}
			/>
			<Tooltip.Popup positionerProps={{ side: placement._side, align: placement._align }}>
				Copy link
			</Tooltip.Popup>
		</Tooltip.Root>
	);
}

function PopoverAnchoredExample(placement: Placement) {
	const manager = Toast.useAnchoredToastManager();
	const { anchorRef, positionerProps } = useAnchor(placement, 8);
	const [isSubmitting, setIsSubmitting] = useState(false);

	function submitForm() {
		manager.close("submit-error");
		setIsSubmitting(true);
		window.setTimeout(() => {
			setIsSubmitting(false);
			manager.add({
				id: "submit-error",
				title: "Couldn’t submit changes",
				description: "The server is not responding. Check your connection and try again.",
				priority: "high",
				positionerProps: positionerProps(),
				data: {
					variant: "popover",
					tone: "error",
					status: "error",
					icon: <IconAlertFill aria-hidden size={20} />,
					dismissible: true,
				},
			});
		}, 3000);
	}

	return (
		<Button
			ref={anchorRef}
			disabled={isSubmitting}
			onClick={submitForm}
			startSlot={isSubmitting ? <Loader aria-hidden /> : <IconSendTilt size="1em" aria-hidden />}
		>
			{isSubmitting ? "Submitting…" : "Submit changes"}
		</Button>
	);
}

const editingSteps = [
	{ files: 4, additions: 12, deletions: 3 },
	{ files: 11, additions: 83, deletions: 24 },
	{ files: 29, additions: 279, deletions: 277 },
	{ files: 37, additions: 341, deletions: 302 },
	{ files: 42, additions: 398, deletions: 331 },
] as const;

function EditingProgressGauge({ complete = false, value }: { complete?: boolean; value: number }) {
	return (
		<MeterGauge
			aria-hidden
			fillColor="currentColor"
			showValue={false}
			size={16}
			trackColor="color-mix(in srgb, currentColor 25%, transparent)"
			value={value}
		>
			{complete && <IconCheck height={8} width={8} />}
		</MeterGauge>
	);
}

const outcomes = {
	success: {
		title: "Editing complete",
		priority: "low",
		tone: "success",
		icon: <EditingProgressGauge complete value={100} />,
	},
	error: {
		title: "Disconnected from agent",
		priority: "high",
		tone: "error",
		icon: <IconPlugsUnplug aria-hidden size={16} />,
	},
} as const;

function PillAnchoredExample(placement: Placement) {
	const manager = Toast.useAnchoredToastManager();
	const { anchorRef, positionerProps } = useAnchor(placement, 12);
	const [stepIndex, setStepIndex] = useState(0);
	const [ongoing, setOngoing] = useState(false);

	function showStep(index: number) {
		const step = editingSteps[index];
		setOngoing(true);
		setStepIndex(index);
		manager.add({
			id: "agent-editing-progress",
			title: `Step ${index + 1} / ${editingSteps.length} · ${step.files} files changed`,
			description: (
				<Stack orientation="horizontal" gap={1} render={<span />}>
					<Text size="1" color="success" tabular render={<span />} fontFamily="mono">
						+{step.additions}
					</Text>
					<Text size="1" color="error" tabular render={<span />} fontFamily="mono">
						−{step.deletions}
					</Text>
				</Stack>
			),
			timeout: 0,
			positionerProps: positionerProps(),
			onClose: () => {
				setOngoing(false);
				setStepIndex(0);
			},
			data: {
				variant: "pill",
				tone: "accent",
				status: "ongoing",
				icon: <EditingProgressGauge value={((index + 1) / editingSteps.length) * 100} />,
				dismissible: false,
			},
		});
	}

	function finish(status: keyof typeof outcomes) {
		const { title, priority, tone, icon } = outcomes[status];
		setOngoing(false);
		manager.add({
			id: "agent-editing-progress",
			title,
			description:
				status === "success" ? `${editingSteps[stepIndex].files} files updated` : "Editing paused",
			timeout: 2200,
			priority,
			positionerProps: positionerProps(),
			data: { variant: "pill", tone, status, icon, dismissible: false },
		});
	}

	return (
		<Stack {...row}>
			<Button
				ref={anchorRef}
				disabled={ongoing}
				onClick={() => showStep(0)}
				startSlot={<IconPencil size="1em" aria-hidden />}
			>
				Start goal
			</Button>
			<Button
				variant="secondary"
				disabled={!ongoing || stepIndex >= editingSteps.length - 1}
				onClick={() => showStep(stepIndex + 1)}
			>
				Update
			</Button>
			<Button variant="secondary" disabled={!ongoing} onClick={() => finish("success")}>
				Complete goal
			</Button>
			<Button
				variant="error"
				disabled={!ongoing}
				onClick={() => finish("error")}
				startSlot={<IconPlugsUnplug size="1em" aria-hidden />}
			>
				Disconnect
			</Button>
		</Stack>
	);
}

function DeduplicatedAnchoredExample(placement: Placement) {
	const manager = Toast.useAnchoredToastManager();
	const { anchorRef, positionerProps } = useAnchor(placement, 10);
	const count = useRef(0);

	function saveDraft() {
		count.current += 1;
		manager.add({
			id: "draft-saved",
			title: "Draft saved",
			description: `Re-notified ${count.current} ${count.current === 1 ? "time" : "times"}. The toast remains a single instance.`,
			positionerProps: positionerProps(),
			data: {
				variant: "default",
				tone: "accent",
				status: "success",
				icon: <IconCircleCheckFill aria-hidden size={20} />,
				dismissible: true,
			},
		});
	}

	return (
		<Button
			ref={anchorRef}
			onClick={saveDraft}
			startSlot={<IconFloppyDisk size="1em" aria-hidden />}
		>
			Save draft
		</Button>
	);
}
