import { PointerActivationConstraints, PointerSensor } from "@dnd-kit/dom";
import { arrayMove, move } from "@dnd-kit/helpers";
import {
	DragDropProvider,
	DragOverlay,
	useDraggable,
	useDroppable,
	type DragEndEvent,
} from "@dnd-kit/react";
import { useSortable } from "@dnd-kit/react/sortable";
import {
	IconArchive,
	IconBell,
	IconEnvelopeSimple,
	IconFolder,
	IconGripV,
	IconInbox,
	IconLayoutColumnsThree,
} from "fyicons";
import * as stylex from "@stylexjs/stylex";
import type { StyleXStyles } from "@stylexjs/stylex";
import { useRef, useState, type ComponentProps, type ReactNode, type Ref } from "react";
import { Button, EmptyState, Heading, Menu, Text } from "@/components";
import { useMergedRefs } from "@/hooks/use-merged-refs";
import { focusRing } from "@/styles/recipes/focus";
import { demoStyles } from "./drag-and-drop-demo.stylex";

export type DemoProps = { onReset: () => void };

type Item = { id: string; label: string };

const TASK_TYPE = "application/x-stylex-experimental-task";
const ASSET_TYPE = "application/x-stylex-experimental-asset";
const MENU_ITEM_TYPE = "application/x-stylex-experimental-menu-item";
const ROADMAP: Item = { id: "quarterly-roadmap", label: "Quarterly roadmap" };
const PLANNING = { id: "planning-queue", label: "Planning queue" };
const ASSETS = { id: "asset-library", label: "Asset library" };

const overlayRootStyle = {
	insetBlockStart: 0,
	insetInlineStart: 0,
	overflow: "visible",
	pointerEvents: "none",
	position: "fixed",
	zIndex: 1,
} as const;

/** Snapshot taken at drag start so a cancelled drag restores the optimistic reflow. */
function useSnapshot<T>(initial: T, ready: string) {
	const [items, setItems] = useState(initial);
	const [snapshot, setSnapshot] = useState<T | null>(null);
	const [status, setStatus] = useState(ready);
	return {
		items,
		setItems,
		status,
		setStatus,
		start(message: string) {
			setSnapshot(items);
			setStatus(message);
		},
		end(event: DragEndEvent, restored: string, retained: string) {
			if (event.canceled && snapshot) setItems(snapshot);
			setStatus(event.canceled && snapshot ? restored : retained);
			setSnapshot(null);
		},
	};
}

export function TransferDemo({ onReset }: DemoProps) {
	const [location, setLocation] = useState<"source" | "planning">("source");
	const [dragging, setDragging] = useState(false);
	const [hovering, setHovering] = useState(false);
	const [rejected, setRejected] = useState(false);
	const [status, setStatus] = useState("Ready. Quarterly roadmap starts in the source tray.");
	const touchedInvalid = useRef(false);

	return (
		<DragDropProvider
			onDragStart={() => {
				setDragging(true);
				touchedInvalid.current = false;
				setHovering(false);
				setRejected(false);
				setStatus("dnd-kit drag started.");
			}}
			onDragEnd={({ canceled, operation }) => {
				setDragging(false);
				if (canceled) {
					setStatus("Drag cancelled. The item stayed put.");
					return;
				}
				if (operation.target?.id === PLANNING.id) {
					setLocation("planning");
					setRejected(false);
					setStatus("Dropped Quarterly roadmap into Planning queue.");
					return;
				}
				const rejects = touchedInvalid.current || operation.target?.id === ASSETS.id;
				touchedInvalid.current = false;
				setHovering(false);
				setRejected(rejects);
				setStatus(
					rejects
						? "Asset library rejected the task. The item stayed put."
						: "Drop target was missing. The item stayed put.",
				);
			}}
		>
			<DemoPanel
				title="dnd-kit 0.5"
				description="The provider owns the drag session, and draggable IDs, types, and data drive validation."
				instructions={[
					"Focus the handle and press Space or Enter to start.",
					"Use arrow keys to reach a target, then press Space or Enter to drop.",
					"Pointer and touch activation also start from the handle in this baseline.",
				]}
				status={status}
				onReset={onReset}
			>
				<div {...stylex.props(demoStyles.transferGrid)}>
					<div {...stylex.props(demoStyles.sourceTray)} aria-label="Source tray">
						{location === "source" ? (
							<TransferCard />
						) : (
							<EmptyState
								headingLevel="h3"
								size="sm"
								title="No more items"
								description="Tray is empty."
								icon={<IconInbox size="1em" />}
							/>
						)}
					</div>
					<DropZone {...PLANNING} description="Accepts tasks." accept={TASK_TYPE}>
						{location === "planning" && (
							<DemoCard
								label={ROADMAP.label}
								meta="Dropped task"
								startSlot={<span aria-hidden />}
							/>
						)}
					</DropZone>
					<DropZone
						{...ASSETS}
						description="Accepts assets. This task should be rejected."
						accept={ASSET_TYPE}
						invalid={hovering || rejected}
						onPointerEnter={() => {
							if (!dragging) return;
							touchedInvalid.current = true;
							setHovering(true);
						}}
						onPointerLeave={() => setHovering(false)}
					/>
				</div>
			</DemoPanel>
		</DragDropProvider>
	);
}

function TransferCard() {
	const { ref, handleRef, isDragging } = useDraggable({
		id: ROADMAP.id,
		type: TASK_TYPE,
		data: { label: ROADMAP.label, kind: "task" },
	});
	return (
		<DemoCard
			ref={ref}
			data-dragging={isDragging || undefined}
			label={ROADMAP.label}
			meta="Task item"
			endSlot={<DemoHandle ref={handleRef} label={`Move ${ROADMAP.label}`} />}
		/>
	);
}

function DropZone({
	id,
	label,
	description,
	accept,
	invalid,
	children,
	...props
}: Item &
	Pick<ComponentProps<"div">, "children" | "onPointerEnter" | "onPointerLeave"> & {
		description: string;
		accept: string;
		invalid?: boolean;
	}) {
	const { ref, isDropTarget } = useDroppable({ id, accept });
	return (
		<div
			ref={ref}
			role="group"
			aria-label={label}
			data-drop-target={isDropTarget || undefined}
			data-invalid={invalid || undefined}
			{...props}
			{...stylex.props(demoStyles.dropZone, focusRing.within)}
		>
			<span {...stylex.props(demoStyles.dropZoneLabel, invalid && demoStyles.invalidLabel)}>
				{label}
			</span>
			<span {...stylex.props(demoStyles.dropZoneDescription)}>{description}</span>
			{children}
		</div>
	);
}

const BOARD_COLUMNS = [
	{ id: "backlog", label: "Backlog" },
	{ id: "done", label: "Done" },
] as const;

type Board = { backlog: Item[]; done: Item[] };

const INITIAL_BOARD: Board = {
	backlog: [
		{ id: "draft-onboarding-checklist", label: "Draft onboarding checklist" },
		{ id: "review-billing-copy", label: "Review billing copy" },
		{ id: "publish-release-notes", label: "Publish release notes" },
		{ id: "confirm-analytics-events", label: "Confirm analytics events" },
	],
	done: [],
};

export function BoardDemo({ onReset }: DemoProps) {
	const board = useSnapshot(
		INITIAL_BOARD,
		"Ready. Use the drag handles to reorder tasks or move them between columns.",
	);
	return (
		<DragDropProvider
			onDragStart={() =>
				board.start("dnd-kit drag started. Items reflow optimistically while dragging.")
			}
			onDragOver={(event) => board.setItems((current) => move(current, event))}
			onDragEnd={(event) =>
				board.end(
					event,
					"Drag cancelled. Snapshot restored.",
					"Drop finished. The live reflow state was retained.",
				)
			}
		>
			<DemoPanel
				title="dnd-kit board"
				description="Sortable primitives provide optimistic geometric reflow while the provider reconciles drag events."
				instructions={[
					"Focus a handle and press Space or Enter to start.",
					"Use arrow keys to move through positions or columns.",
					"Press Escape to cancel and restore the snapshot.",
				]}
				status={board.status}
				onReset={onReset}
			>
				<div {...stylex.props(demoStyles.board)}>
					{BOARD_COLUMNS.map((column) => (
						<BoardColumn key={column.id} {...column} items={board.items[column.id]} />
					))}
				</div>
			</DemoPanel>
		</DragDropProvider>
	);
}

function BoardColumn({ id, label, items }: Item & { items: Item[] }) {
	const { ref, isDropTarget } = useDroppable({ id, accept: TASK_TYPE, type: TASK_TYPE });
	return (
		<section
			ref={ref}
			aria-label={label}
			data-drop-target={isDropTarget || undefined}
			{...stylex.props(demoStyles.column, focusRing.within)}
		>
			<div {...stylex.props(demoStyles.columnHeader)}>
				<span {...stylex.props(demoStyles.columnTitle)}>{label}</span>
				<span {...stylex.props(demoStyles.columnCount)}>{items.length} tasks</span>
			</div>
			<ul {...stylex.props(demoStyles.list)}>
				{items.length === 0 && (
					<li>
						<EmptyState
							headingLevel="h3"
							size="sm"
							icon={<IconLayoutColumnsThree size="1em" />}
							title="No items"
							description="Move completed tasks here."
							xstyle={demoStyles.empty}
						/>
					</li>
				)}
				{items.map((item, index) => (
					<li key={item.id}>
						<SortableCard item={item} index={index} group={id} meta="Task" />
					</li>
				))}
			</ul>
		</section>
	);
}

function SortableCard({
	item,
	index,
	group,
	meta,
}: {
	item: Item;
	index: number;
	group: string;
	meta: string;
}) {
	const { ref, handleRef, isDragging, isDropTarget } = useSortable({
		id: item.id,
		index,
		group,
		type: TASK_TYPE,
		accept: TASK_TYPE,
		data: { label: item.label, columnId: group },
	});
	return (
		<DemoCard
			ref={ref}
			data-dragging={isDragging || undefined}
			data-drop-target={isDropTarget || undefined}
			label={item.label}
			meta={meta}
			endSlot={<DemoHandle ref={handleRef} label={`Move ${item.label}`} />}
		/>
	);
}

const FEEDBACK_ITEMS: Item[] = [
	{ id: "triage-signups", label: "Triage signups" },
	{ id: "score-expansion", label: "Score expansion leads" },
	{ id: "draft-playbook", label: "Draft renewal playbook" },
];

export function FeedbackDemo({ onReset }: DemoProps) {
	const list = useSnapshot(
		FEEDBACK_ITEMS,
		"Ready. Pointer activation requires 5px movement, or 250ms touch hold within 5px.",
	);
	const [activeLabel, setActiveLabel] = useState<string | null>(null);

	return (
		<DragDropProvider
			sensors={(defaults) => [
				PointerSensor.configure({
					activationConstraints: (event) =>
						event.pointerType === "touch"
							? [new PointerActivationConstraints.Delay({ value: 250, tolerance: 5 })]
							: [new PointerActivationConstraints.Distance({ value: 5 })],
				}),
				...defaults.filter((sensor) => sensor !== PointerSensor),
			]}
			onDragStart={({ operation }) => {
				list.start("Drag started. Overlay and live reflow are active.");
				setActiveLabel(String(operation.source?.data?.label ?? "Dragged task"));
			}}
			onDragOver={({ operation }) => {
				const sourceId = String(operation.source?.id ?? "");
				const targetId = String(operation.target?.id ?? "");
				if (!sourceId || !targetId || sourceId === targetId) return;
				list.setItems((current) => {
					const from = current.findIndex((item) => item.id === sourceId);
					const to = current.findIndex((item) => item.id === targetId);
					return from >= 0 && to >= 0 ? arrayMove(current, from, to) : current;
				});
			}}
			onDragEnd={(event) => {
				list.end(
					event,
					"Drag cancelled. Snapshot restored.",
					"Drop finished. Overlay removed after drop animation.",
				);
				setActiveLabel(null);
			}}
		>
			<DemoPanel
				title="dnd-kit sensors and overlay"
				description="The current adapter keeps keyboard defaults while allowing pointer activation constraints and custom overlays."
				instructions={[
					"Mouse or pen: move at least 5px before drag starts.",
					"Touch: hold 250ms and stay within 5px tolerance before activation.",
					"Keyboard: Space or Enter starts, arrows move, Space or Enter drops, Escape cancels.",
				]}
				status={list.status}
				onReset={onReset}
			>
				<div {...stylex.props(demoStyles.shortList)}>
					{list.items.map((item, index) => (
						<SortableCard
							key={item.id}
							item={item}
							index={index}
							group="feedback-list"
							meta="Sortable task"
						/>
					))}
				</div>
				<DragOverlay style={overlayRootStyle}>
					{activeLabel && (
						<DemoCard label={activeLabel} meta="Overlay preview" xstyle={demoStyles.overlay} />
					)}
				</DragOverlay>
			</DemoPanel>
		</DragDropProvider>
	);
}

type MenuAction = Item & { shortcut: string; icon: ReactNode };
type MenuGroupId = "record" | "followUp";

const MENU_GROUPS: { id: MenuGroupId; label: string }[] = [
	{ id: "record", label: "Record actions" },
	{ id: "followUp", label: "Follow-up actions" },
];

type MenuGroups = { record: MenuAction[]; followUp: MenuAction[] };

const INITIAL_MENU_GROUPS: MenuGroups = {
	record: [
		{ id: "assign-folder", label: "Assign folder", shortcut: "A", icon: <IconFolder size={16} /> },
		{ id: "notify-team", label: "Notify team", shortcut: "N", icon: <IconBell size={16} /> },
	],
	followUp: [
		{
			id: "email-owner",
			label: "Email owner",
			shortcut: "E",
			icon: <IconEnvelopeSimple size={16} />,
		},
		{
			id: "archive-record",
			label: "Archive record",
			shortcut: "⌘⌫",
			icon: <IconArchive size={16} />,
		},
	],
};

export function MenuDemo({ onReset }: DemoProps) {
	const groups = useSnapshot(
		INITIAL_MENU_GROUPS,
		"Ready. Open either menu from its trigger, then reorder rows or move them between open menus.",
	);
	const [openMenus, setOpenMenus] = useState({ record: true, followUp: true });
	const [activeLabel, setActiveLabel] = useState<string | null>(null);
	const draggingRef = useRef(false);

	return (
		<DragDropProvider
			onDragStart={({ operation }) => {
				draggingRef.current = true;
				setOpenMenus({ record: true, followUp: true });
				groups.start("Dragging a Base UI menu item. Both menus stay open for this specimen.");
				setActiveLabel(String(operation.source?.data?.label ?? "Menu item"));
			}}
			onDragOver={(event) => groups.setItems((current) => move(current, event))}
			onDragEnd={(event) => {
				groups.end(
					event,
					"Drag cancelled. Original menu order restored.",
					"Drop finished. The visible menu order was retained.",
				);
				setActiveLabel(null);
				draggingRef.current = false;
			}}
		>
			<DemoPanel
				title="dnd-kit with Base UI menu items"
				description="Sortable refs attach directly to the design-system Menu.Item rows while Base UI keeps menu row semantics."
				instructions={[
					"Both menus default open so the sortable behavior is inspectable.",
					"Close and reopen a menu from its trigger to test Base UI keyboard navigation before dragging.",
					"Focus a row and press Space or Enter to start keyboard dragging.",
					"Use arrow keys to reorder, then Space or Enter to drop, or Escape to cancel.",
				]}
				status={groups.status}
				onReset={onReset}
			>
				<div {...stylex.props(demoStyles.menuDemo)}>
					{MENU_GROUPS.map(({ id, label }) => (
						<SortableMenu
							key={id}
							id={id}
							label={label}
							items={groups.items[id]}
							open={activeLabel !== null || openMenus[id]}
							onOpenChange={(open) => {
								if (!draggingRef.current) setOpenMenus((current) => ({ ...current, [id]: open }));
							}}
						/>
					))}
				</div>
				<DragOverlay style={overlayRootStyle}>
					{activeLabel && (
						<div {...stylex.props(demoStyles.menuOverlay)}>
							<IconGripV size="1em" aria-hidden />
							<span>{activeLabel}</span>
						</div>
					)}
				</DragOverlay>
			</DemoPanel>
		</DragDropProvider>
	);
}

function SortableMenu({
	id,
	label,
	items,
	open,
	onOpenChange,
}: Item & { items: MenuAction[]; open: boolean; onOpenChange: (open: boolean) => void }) {
	const { ref, isDropTarget } = useDroppable({ id, accept: MENU_ITEM_TYPE, type: MENU_ITEM_TYPE });
	return (
		<Menu.Root open={open} onOpenChange={onOpenChange} modal={false}>
			<Menu.Trigger render={<Button variant="neutral" />}>{label}</Menu.Trigger>
			<Menu.Popup
				ref={ref}
				data-drop-target={isDropTarget || undefined}
				positionerProps={{ side: "bottom", align: "start" }}
				xstyle={demoStyles.sortableMenuPopup}
			>
				<Menu.Group>
					<Menu.GroupLabel>{label}</Menu.GroupLabel>
					{items.length === 0 && (
						<Menu.Item disabled closeOnClick={false} xstyle={demoStyles.emptyMenuItem}>
							Add {label.toLowerCase()}
						</Menu.Item>
					)}
					{items.map((item, index) => (
						<SortableMenuItem key={item.id} item={item} index={index} group={id} />
					))}
				</Menu.Group>
			</Menu.Popup>
		</Menu.Root>
	);
}

function SortableMenuItem({
	item,
	index,
	group,
}: {
	item: MenuAction;
	index: number;
	group: string;
}) {
	const { ref, handleRef, isDragging, isDropTarget } = useSortable({
		id: item.id,
		index,
		group,
		type: MENU_ITEM_TYPE,
		accept: MENU_ITEM_TYPE,
		data: { label: item.label, groupId: group },
	});
	return (
		<Menu.Item
			ref={useMergedRefs(ref, handleRef)}
			closeOnClick={false}
			data-dragging={isDragging || undefined}
			data-drop-target={isDropTarget || undefined}
			xstyle={demoStyles.sortableMenuItem}
		>
			<Menu.ItemIcon>
				<IconGripV size="1em" />
			</Menu.ItemIcon>
			<Menu.ItemLabel>{item.label}</Menu.ItemLabel>
			<Menu.ItemShortcut>{item.shortcut}</Menu.ItemShortcut>
		</Menu.Item>
	);
}

function DemoPanel({
	title,
	description,
	instructions,
	status,
	onReset,
	children,
}: DemoProps & {
	title: string;
	description: string;
	instructions: string[];
	status: string;
	children: ReactNode;
}) {
	return (
		<section {...stylex.props(demoStyles.panel)} aria-label={title}>
			<div {...stylex.props(demoStyles.panelHeader)}>
				<Heading size="3" mb={0}>
					{title}
				</Heading>
				<Text color="muted" size="2" mb={0}>
					{description}
				</Text>
			</div>
			<ol {...stylex.props(demoStyles.instructions)}>
				{instructions.map((instruction) => (
					<li key={instruction} {...stylex.props(demoStyles.instructionItem)}>
						{instruction}
					</li>
				))}
			</ol>
			<div {...stylex.props(demoStyles.workArea)}>{children}</div>
			<div {...stylex.props(demoStyles.panelFooter)}>
				<p {...stylex.props(demoStyles.status)}>{status}</p>
				<Button size="sm" variant="secondary" onClick={onReset}>
					Reset
				</Button>
			</div>
		</section>
	);
}

function DemoCard({
	label,
	meta,
	startSlot,
	endSlot,
	xstyle,
	...props
}: Omit<ComponentProps<"article">, "children" | "className" | "style"> & {
	label: string;
	meta: string;
	startSlot?: ReactNode;
	endSlot?: ReactNode;
	xstyle?: StyleXStyles;
}) {
	return (
		<article {...props} {...stylex.props(demoStyles.card, xstyle)}>
			{startSlot}
			<span {...stylex.props(demoStyles.cardText)}>
				<span {...stylex.props(demoStyles.cardLabel)}>{label}</span>
				<span {...stylex.props(demoStyles.cardMeta)}>{meta}</span>
			</span>
			{endSlot}
		</article>
	);
}

function DemoHandle({ ref, label }: { ref: Ref<HTMLButtonElement>; label: string }) {
	return (
		<button
			ref={ref}
			type="button"
			aria-label={label}
			{...stylex.props(demoStyles.handle, focusRing.offset)}
		>
			<IconGripV aria-hidden focusable="false" size={18} />
		</button>
	);
}
