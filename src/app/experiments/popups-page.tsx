import * as stylex from "@stylexjs/stylex";
import { useRef, useState, type ComponentProps, type ReactElement, type ReactNode } from "react";
import { ConfirmationDialog } from "@/blocks";
import {
	AlertDialog,
	Button,
	Checkbox,
	CommandPalette,
	createLinkPreviewHandle,
	createPopoverHandle,
	createTooltipHandle,
	Dialog,
	Drawer,
	Field,
	Label,
	LinkPreview,
	Menu,
	Popover,
	ScrollArea,
	Select,
	Stack,
	Text,
	Textarea,
	TextField,
	Toast,
	Tooltip,
} from "@/components";
import { popupMotionStyles } from "@/components/popover/popover.stylex";
import { tokens } from "@/theme/tokens.stylex";
import { ItemLabel } from "../demo";
import { ExperimentPage } from "./experiments-layout";

const environmentItems = [
	{ label: "Production", value: "production" },
	{ label: "Preview", value: "preview" },
	{ label: "Development", value: "development" },
];
const commandItems = [
	"Create project",
	"Invite teammate",
	"Open deployment logs",
	"Change theme",
	"View keyboard shortcuts",
];
const longFormSections = [
	"Choose the right surface for the task.",
	"Keep titles specific and action-oriented.",
	"Move focus into the popup when it opens.",
	"Keep keyboard focus contained for modal work.",
	"Return focus to the trigger after dismissal.",
	"Use explicit close actions in addition to Escape.",
	"Allow translated labels and descriptions to wrap.",
	"Keep destructive actions visually distinct.",
	"Preserve useful page context behind the backdrop.",
	"Verify long content at short viewport heights.",
];
const drawerSnapPoints: Array<string | number> = ["22rem", "36rem", 1];

type SharedPopupPayload = { title: string; description: string };
const sharedTooltip = createTooltipHandle<string>();
const sharedLinkPreview = createLinkPreviewHandle<SharedPopupPayload>();
const sharedPopover = createPopoverHandle<SharedPopupPayload>();
const sharedTooltipItems = [
	{ label: "Notifications", content: "Review notification settings" },
	{ label: "Information", content: "Read workspace information" },
	{ label: "Settings", content: "Open workspace settings" },
];
const sharedPreviewItems: Array<SharedPopupPayload & { label: string }> = [
	{
		label: "Dialog",
		title: "Dialog",
		description: "A focused surface for short, interruptive workflows.",
	},
	{
		label: "Drawer",
		title: "Drawer",
		description: "A bottom sheet for contextual tasks and progressive disclosure.",
	},
	{
		label: "Popover",
		title: "Popover",
		description: "An anchored surface for lightweight supporting content.",
	},
];
const sharedPopoverItems: Array<SharedPopupPayload & { label: string }> = [
	{ label: "Inbox", title: "Inbox zero", description: "There are no unread messages." },
	{
		label: "Mentions",
		title: "Two mentions",
		description: "Alex mentioned you in Design critique and Release planning.",
	},
	{
		label: "Updates",
		title: "Product updates",
		description: "The component lab was updated a few seconds ago.",
	},
];

const neutralButton = <Button variant="neutral" />;
const variationButton = <Button size="sm" variant="secondary" />;

const longDialogContent = (
	<Stack gap={4}>
		{longFormSections.map((section, index) => (
			<Stack gap={1} key={section}>
				<Text fontWeight="medium">
					{index + 1}. {section}
				</Text>
				<Text color="muted" size="1">
					Check focus order, wrapping, and scroll reachability at this point in the content.
				</Text>
			</Stack>
		))}
	</Stack>
);

/** Dialog with a trigger, header, caller-owned body, and a neutral close action. */
function DemoDialog({
	actions,
	children,
	close = "Close",
	description,
	label,
	title,
	trigger = neutralButton,
	...props
}: Omit<ComponentProps<typeof Dialog.Popup>, "children" | "title"> & {
	actions?: ReactNode;
	children: ReactNode;
	close?: string;
	description: string;
	label: string;
	title: string;
	trigger?: ReactElement;
}) {
	return (
		<Dialog.Root>
			<Dialog.Trigger render={trigger}>{label}</Dialog.Trigger>
			<Dialog.Popup {...props}>
				<Dialog.Header>
					<Dialog.Title>{title}</Dialog.Title>
					<Dialog.Description>{description}</Dialog.Description>
				</Dialog.Header>
				{children}
				<Dialog.Footer>
					<Dialog.Close render={neutralButton}>{close}</Dialog.Close>
					{actions}
				</Dialog.Footer>
			</Dialog.Popup>
		</Dialog.Root>
	);
}

function DialogExample() {
	const popupRef = useRef<HTMLDivElement>(null);
	return (
		<DemoDialog
			close="Done"
			description="Open sizes and scroll behaviors without leaving the popup laboratory."
			label="Dialog"
			title="Dialog variations"
		>
			<Dialog.Body>
				<Stack gap={3} orientation="horizontal" wrap="wrap">
					<DemoDialog
						description="A compact confirmation-sized surface."
						label="Small"
						title="Small dialog"
						trigger={variationButton}
						xstyle={styles.smallDialog}
					>
						<Dialog.Body>Use this size for short, focused tasks.</Dialog.Body>
					</DemoDialog>
					<DemoDialog
						actions={<Dialog.Close render={<Button />}>Save</Dialog.Close>}
						close="Cancel"
						description="A wider workspace for a composed form."
						label="Large"
						title="Large dialog"
						trigger={variationButton}
						xstyle={styles.largeDialog}
					>
						<Dialog.Body>
							<Stack gap={4}>
								<Field.Root>
									<Label>Project name</Label>
									<TextField defaultValue="Design system" />
								</Field.Root>
								<Field.Root>
									<Label>Release notes</Label>
									<Textarea rows={5} />
								</Field.Root>
							</Stack>
						</Dialog.Body>
					</DemoDialog>
					<DemoDialog
						description="The entire popup scrolls while staying within the viewport."
						label="Popup scroll"
						scrollBehavior="popup"
						title="Popup scrolling"
						trigger={variationButton}
					>
						<Dialog.Body>{longDialogContent}</Dialog.Body>
					</DemoDialog>
					<DemoDialog
						description="The header and footer stay fixed around a scrollable region."
						label="Inside scroll"
						scrollBehavior="inside"
						title="Inside scrolling"
						trigger={variationButton}
						xstyle={styles.insideScrollDialog}
					>
						<ScrollArea
							label="Inside-scroll dialog guidance"
							size="content"
							xstyle={styles.dialogScrollArea}
						>
							<Dialog.Body>{longDialogContent}</Dialog.Body>
						</ScrollArea>
					</DemoDialog>
					<DemoDialog
						description="The viewport scrolls around content taller than the screen."
						initialFocus={popupRef}
						label="Outside scroll"
						ref={popupRef}
						scrollBehavior="outside"
						title="Outside scrolling"
						trigger={variationButton}
					>
						<Dialog.Body>{longDialogContent}</Dialog.Body>
					</DemoDialog>
				</Stack>
			</Dialog.Body>
		</DemoDialog>
	);
}

function DrawerExample() {
	const [mode, setMode] = useState<"details" | "activity">("details");
	const [snapPoint, setSnapPoint] = useState<string | number | null>(drawerSnapPoints[0]);

	return (
		<Drawer.Root
			snapPoints={drawerSnapPoints}
			snapPoint={snapPoint}
			onSnapPointChange={setSnapPoint}
			snapToSequentialPoints
		>
			<Drawer.Trigger render={neutralButton}>Drawer</Drawer.Trigger>
			<Drawer.Portal>
				<Drawer.Backdrop />
				<Drawer.Viewport>
					<Drawer.Popup layout="snap-points">
						<Drawer.Handle />
						<Drawer.Header>
							<Drawer.Title>Drawer variations</Drawer.Title>
							<Drawer.Description>
								Switch content, change snap points, scroll, and open a nested drawer.
							</Drawer.Description>
						</Drawer.Header>
						<Drawer.Content aria-label="Drawer variation content" role="region" scrollable>
							<Drawer.Body>
								<Stack gap={4}>
									<Stack gap={2} orientation="horizontal" wrap="wrap">
										{(["details", "activity"] as const).map((value) => (
											<Button
												key={value}
												aria-pressed={mode === value}
												onClick={() => setMode(value)}
												size="sm"
												variant={mode === value ? "primary" : "secondary"}
											>
												{value === "details" ? "Details" : "Activity"}
											</Button>
										))}
										{(
											[
												[drawerSnapPoints[0], "Compact"],
												[drawerSnapPoints[2], "Full height"],
											] as const
										).map(([point, label]) => (
											<Button
												key={label}
												aria-pressed={snapPoint === point}
												onClick={() => setSnapPoint(point)}
												size="sm"
												variant="secondary"
											>
												{label}
											</Button>
										))}
									</Stack>
									{mode === "details" ? (
										<Stack gap={4}>
											<Field.Root>
												<Label>Project name</Label>
												<TextField defaultValue="BaseX lab" />
											</Field.Root>
											<Field.Root>
												<ItemLabel control={<Checkbox defaultChecked />}>
													Require preview authentication
												</ItemLabel>
											</Field.Root>
											<Field.Root>
												<Label>Description</Label>
												<Textarea rows={4} />
											</Field.Root>
										</Stack>
									) : (
										<Stack gap={3}>
											{Array.from({ length: 14 }, (_, index) => (
												<Stack gap={1} key={index} xstyle={styles.activityRow}>
													<Text fontWeight="medium">Activity {index + 1}</Text>
													<Text color="muted" size="1">
														A teammate updated popup experiment settings.
													</Text>
												</Stack>
											))}
										</Stack>
									)}
									<Drawer.Root>
										<Drawer.Trigger render={<Button variant="secondary" />}>
											Open nested drawer
										</Drawer.Trigger>
										<Drawer.Portal>
											<Drawer.Backdrop />
											<Drawer.Viewport>
												<Drawer.Popup>
													<Drawer.Handle />
													<Drawer.Content>
														<Drawer.Header>
															<Drawer.Title>Nested drawer</Drawer.Title>
															<Drawer.Description>
																The parent drawer should scale and remain visible behind this layer.
															</Drawer.Description>
														</Drawer.Header>
														<Drawer.Body>
															Nested focus and swipe dismissal stay scoped to the frontmost drawer.
														</Drawer.Body>
														<Drawer.Footer>
															<Drawer.Close render={<Button variant="secondary" />}>
																Back
															</Drawer.Close>
														</Drawer.Footer>
													</Drawer.Content>
												</Drawer.Popup>
											</Drawer.Viewport>
										</Drawer.Portal>
									</Drawer.Root>
								</Stack>
							</Drawer.Body>
						</Drawer.Content>
						<Drawer.Footer>
							<Drawer.Close render={<Button variant="secondary" />}>Close</Drawer.Close>
						</Drawer.Footer>
					</Drawer.Popup>
				</Drawer.Viewport>
			</Drawer.Portal>
		</Drawer.Root>
	);
}

function SharedGroup({ children, label }: { children: ReactNode; label: string }) {
	return (
		<Stack aria-label={`Shared ${label} transition`} gap={2} render={<section />}>
			<Text color="muted" size="1">
				{label}
			</Text>
			{children}
		</Stack>
	);
}

function movingPositioner(name: string) {
	return {
		className: `popup-transition-positioner-${name}`,
		xstyle: popupMotionStyles.movingPositioner,
	};
}

function SharedTransitionsExample() {
	return (
		<DemoDialog
			close="Done"
			description="Move focus or pointer between each group’s triggers to reuse one animated popup."
			label="Shared transitions"
			title="Shared transitions"
			xstyle={styles.largeDialog}
		>
			<Dialog.Body>
				<Stack gap={6}>
					<Tooltip.Provider>
						<SharedGroup label="Tooltip">
							<Stack gap={2} orientation="horizontal" wrap="wrap">
								{sharedTooltipItems.map(({ label, content }) => (
									<Tooltip.Trigger
										key={label}
										closeDelay={100}
										delay={0}
										handle={sharedTooltip}
										payload={content}
										render={variationButton}
									>
										{label}
									</Tooltip.Trigger>
								))}
							</Stack>
							<Tooltip.Root handle={sharedTooltip}>
								{({ payload }) => (
									<Tooltip.Popup
										data-shared-transition-popup="tooltip"
										positionerProps={movingPositioner("tooltip")}
										xstyle={popupMotionStyles.movingPopup}
									>
										<Tooltip.Viewport>{payload}</Tooltip.Viewport>
									</Tooltip.Popup>
								)}
							</Tooltip.Root>
						</SharedGroup>
					</Tooltip.Provider>
					<SharedGroup label="Link Preview">
						<Stack gap={2} orientation="horizontal" wrap="wrap">
							{sharedPreviewItems.map(({ label, title, description }) => (
								<LinkPreview.Trigger
									key={label}
									closeDelay={100}
									delay={0}
									handle={sharedLinkPreview}
									payload={{ title, description }}
									render={variationButton}
									xstyle={styles.linkPreviewButton}
								>
									{label}
								</LinkPreview.Trigger>
							))}
						</Stack>
						<LinkPreview.Root handle={sharedLinkPreview}>
							{({ payload }) => (
								<LinkPreview.Popup
									data-shared-transition-popup="link-preview"
									positionerProps={movingPositioner("link-preview")}
									xstyle={popupMotionStyles.movingPopup}
								>
									<LinkPreview.Viewport>
										{payload ? (
											<LinkPreview.Content>
												<LinkPreview.Title>{payload.title}</LinkPreview.Title>
												<LinkPreview.Description>{payload.description}</LinkPreview.Description>
											</LinkPreview.Content>
										) : null}
									</LinkPreview.Viewport>
								</LinkPreview.Popup>
							)}
						</LinkPreview.Root>
					</SharedGroup>
					<SharedGroup label="Popover">
						<Stack gap={2} orientation="horizontal" wrap="wrap">
							{sharedPopoverItems.map(({ label, title, description }) => (
								<Popover.Trigger
									key={label}
									handle={sharedPopover}
									payload={{ title, description }}
									render={variationButton}
								>
									{label}
								</Popover.Trigger>
							))}
						</Stack>
						<Popover.Root handle={sharedPopover}>
							{({ payload }) => (
								<Popover.Popup
									data-shared-transition-popup="popover"
									positionerProps={movingPositioner("popover")}
									xstyle={popupMotionStyles.movingPopup}
								>
									<Popover.Viewport>
										<Popover.Title>{payload?.title}</Popover.Title>
										<Popover.Description>{payload?.description}</Popover.Description>
									</Popover.Viewport>
								</Popover.Popup>
							)}
						</Popover.Root>
					</SharedGroup>
				</Stack>
			</Dialog.Body>
		</DemoDialog>
	);
}

function TooltipToAnchoredToastControl() {
	const manager = Toast.useAnchoredToastManager();
	const anchorRef = useRef<HTMLButtonElement | null>(null);
	const [feedbackVisible, setFeedbackVisible] = useState(false);

	async function showFeedback() {
		setFeedbackVisible(true);
		let copied = true;
		try {
			await navigator.clipboard.writeText("https://example.com/invite/design-system");
		} catch {
			copied = false;
		}

		manager.add({
			id: "popup-lab-tooltip-feedback",
			description: copied ? "Copied invite link" : "Unable to copy invite link",
			timeout: 1600,
			onClose: () => setFeedbackVisible(false),
			positionerProps: { anchor: anchorRef.current, align: "center", side: "top", sideOffset: 6 },
			data: {
				variant: "tooltip",
				tone: copied ? "neutral" : "error",
				status: copied ? "success" : "error",
				dismissible: false,
			},
		});
	}

	return (
		<Tooltip.Root disabled={feedbackVisible}>
			<Tooltip.Trigger
				ref={anchorRef}
				closeOnClick={false}
				delay={0}
				render={<Button onClick={() => void showFeedback()} variant="neutral" />}
			>
				Tooltip to toast
			</Tooltip.Trigger>
			<Tooltip.Popup>Copy invite link</Tooltip.Popup>
		</Tooltip.Root>
	);
}

function TooltipToAnchoredToastExample() {
	const [toastManager] = useState(() => Toast.createAnchoredToastManager());
	return (
		<Toast.AnchoredProvider toastManager={toastManager} timeout={1600}>
			<Tooltip.Provider>
				<TooltipToAnchoredToastControl />
			</Tooltip.Provider>
		</Toast.AnchoredProvider>
	);
}

export function PopupsPage() {
	return (
		<ExperimentPage
			description="Open each popup directly, then exercise focus, dismissal, scrolling, nesting, and stacking behavior."
			title="Popups"
		>
			<Stack data-popup-trigger-grid align="start" gap={3} orientation="horizontal" wrap="wrap">
				<Menu.Root>
					<Menu.Trigger render={neutralButton}>Menu</Menu.Trigger>
					<Menu.Popup positionerProps={{ align: "start" }}>
						<Menu.Item>
							<Menu.ItemLabel>Duplicate project</Menu.ItemLabel>
							<Menu.ItemShortcut>⌘D</Menu.ItemShortcut>
						</Menu.Item>
						<Menu.Item>
							<Menu.ItemLabel>Move to archive</Menu.ItemLabel>
						</Menu.Item>
						<Menu.SubmenuRoot>
							<Menu.SubmenuTrigger>
								<Menu.ItemLabel>Share</Menu.ItemLabel>
							</Menu.SubmenuTrigger>
							<Menu.Popup positionerProps={{ align: "start", side: "inline-end", sideOffset: 4 }}>
								<Menu.Item>
									<Menu.ItemLabel>Copy link</Menu.ItemLabel>
								</Menu.Item>
								<Menu.Item>
									<Menu.ItemLabel>Email teammate</Menu.ItemLabel>
								</Menu.Item>
							</Menu.Popup>
						</Menu.SubmenuRoot>
						<Menu.Separator />
						<Menu.Item variant="error">
							<Menu.ItemLabel>Delete project</Menu.ItemLabel>
						</Menu.Item>
					</Menu.Popup>
				</Menu.Root>
				<Select.Root<string> defaultValue="production" items={environmentItems}>
					<Select.Trigger render={neutralButton}>Select</Select.Trigger>
					<Select.Popup positionerProps={{ alignItemWithTrigger: false }}>
						<Select.List>
							{environmentItems.map((item) => (
								<Select.Item key={item.value} value={item.value}>
									{item.label}
								</Select.Item>
							))}
						</Select.List>
					</Select.Popup>
				</Select.Root>
				<Popover.Root>
					<Popover.Trigger render={neutralButton}>Popover</Popover.Trigger>
					<Popover.Popup positionerProps={{ align: "start" }} showClose>
						<Popover.Title>Create a preview deployment</Popover.Title>
						<Popover.Description>
							Mixed content combines supporting copy, form controls, and actions.
						</Popover.Description>
						<Stack gap={3} mt={4}>
							<Field.Root>
								<Label>Branch</Label>
								<TextField defaultValue="feature/popup-lab" />
							</Field.Root>
							<Field.Root>
								<ItemLabel control={<Checkbox defaultChecked />}>
									Include environment variables
								</ItemLabel>
							</Field.Root>
						</Stack>
						<Popover.Footer>
							<Button size="sm">Create preview</Button>
						</Popover.Footer>
					</Popover.Popup>
				</Popover.Root>
				<LinkPreview.Root>
					<LinkPreview.Trigger
						closeDelay={100}
						delay={0}
						xstyle={styles.linkPreviewButton}
						render={neutralButton}
					>
						Link Preview
					</LinkPreview.Trigger>
					<LinkPreview.Popup positionerProps={{ align: "start" }}>
						<LinkPreview.Content>
							<LinkPreview.Title>Base UI popup primitives</LinkPreview.Title>
							<LinkPreview.Description>
								Accessible positioning, focus management, collision handling, and composable
								rendering.
							</LinkPreview.Description>
						</LinkPreview.Content>
					</LinkPreview.Popup>
				</LinkPreview.Root>
				<Tooltip.Provider>
					<Tooltip.Root>
						<Tooltip.Trigger delay={0} render={neutralButton}>
							Tooltip
						</Tooltip.Trigger>
						<Tooltip.Popup>This tooltip opens on hover or keyboard focus.</Tooltip.Popup>
					</Tooltip.Root>
				</Tooltip.Provider>
				<CommandPalette.Root<string>
					items={commandItems}
					itemToStringValue={(item) => item}
					label="Command palette example"
					trigger={<Button variant="neutral">Command Palette</Button>}
				>
					<CommandPalette.Input placeholder="Search commands…" />
					<CommandPalette.List>
						<CommandPalette.Items>
							{(item: string) => (
								<CommandPalette.Item key={item} value={item}>
									{item}
								</CommandPalette.Item>
							)}
						</CommandPalette.Items>
					</CommandPalette.List>
					<CommandPalette.Empty />
				</CommandPalette.Root>
				<DialogExample />
				<AlertDialog.Root>
					<AlertDialog.Trigger render={neutralButton}>Alert Dialog</AlertDialog.Trigger>
					<AlertDialog.Popup>
						<AlertDialog.Header>
							<AlertDialog.Title>Discard the draft?</AlertDialog.Title>
							<AlertDialog.Description>
								Your unsaved popup test notes will be permanently lost.
							</AlertDialog.Description>
						</AlertDialog.Header>
						<AlertDialog.Footer>
							<AlertDialog.Close render={neutralButton}>Keep editing</AlertDialog.Close>
							<AlertDialog.Close render={<Button variant="error" />}>Discard</AlertDialog.Close>
						</AlertDialog.Footer>
					</AlertDialog.Popup>
				</AlertDialog.Root>
				<ConfirmationDialog.Root
					successToast={false}
					trigger={<Button variant="neutral">Confirmation Dialog</Button>}
				>
					<ConfirmationDialog.Header>
						<ConfirmationDialog.Title>Publish this project?</ConfirmationDialog.Title>
						<ConfirmationDialog.Description>
							The current preview will become the production deployment.
						</ConfirmationDialog.Description>
					</ConfirmationDialog.Header>
					<ConfirmationDialog.Body>
						Review the production environment and confirm when you are ready.
					</ConfirmationDialog.Body>
					<ConfirmationDialog.Footer>
						<ConfirmationDialog.Actions>
							<ConfirmationDialog.Cancel>Cancel</ConfirmationDialog.Cancel>
							<ConfirmationDialog.Confirm>Publish</ConfirmationDialog.Confirm>
						</ConfirmationDialog.Actions>
					</ConfirmationDialog.Footer>
				</ConfirmationDialog.Root>
				<DrawerExample />
				<DemoDialog
					description="Open each child layer and verify it remains interactive above its parent."
					label="Nested popups"
					title="Nested popup stack"
				>
					<Dialog.Body>
						<Stack gap={4} orientation="horizontal" wrap="wrap">
							<Popover.Root>
								<Popover.Trigger render={<Button variant="secondary" />}>
									Open nested popover
								</Popover.Trigger>
								<Popover.Popup positionerProps={{ align: "start" }}>
									<Popover.Title>Nested popover</Popover.Title>
									<Popover.Description>
										This anchored layer should sit above the modal dialog.
									</Popover.Description>
									<Stack mt={4}>
										<Menu.Root>
											<Menu.Trigger render={<Button variant="secondary" />}>
												Open nested menu
											</Menu.Trigger>
											<Menu.Popup positionerProps={{ align: "start" }}>
												<Menu.Item>
													<Menu.ItemLabel>First nested action</Menu.ItemLabel>
												</Menu.Item>
												<Menu.Item>
													<Menu.ItemLabel>Second nested action</Menu.ItemLabel>
												</Menu.Item>
											</Menu.Popup>
										</Menu.Root>
									</Stack>
								</Popover.Popup>
							</Popover.Root>
							<Tooltip.Provider>
								<Tooltip.Root>
									<Tooltip.Trigger delay={0} render={<Button variant="secondary" />}>
										Nested tooltip
									</Tooltip.Trigger>
									<Tooltip.Popup>Tooltip above modal content</Tooltip.Popup>
								</Tooltip.Root>
							</Tooltip.Provider>
						</Stack>
					</Dialog.Body>
				</DemoDialog>
				<SharedTransitionsExample />
				<TooltipToAnchoredToastExample />
			</Stack>
		</ExperimentPage>
	);
}

const styles = stylex.create({
	linkPreviewButton: { textDecoration: "none" },
	smallDialog: { maxWidth: "22rem" },
	largeDialog: { maxWidth: "48rem" },
	insideScrollDialog: { height: "min(32rem, calc(100dvh - 4rem))" },
	dialogScrollArea: { flexBasis: "auto", flexGrow: 1, flexShrink: 1, minHeight: 0 },
	activityRow: {
		padding: tokens["--space-3"],
		borderColor: tokens["--border"],
		borderRadius: tokens["--radius-md"],
		borderStyle: "solid",
		borderWidth: tokens["--border-width"],
		backgroundColor: tokens["--surface-subtle"],
	},
});
