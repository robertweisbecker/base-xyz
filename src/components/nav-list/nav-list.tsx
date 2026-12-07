import { Collapsible as BaseCollapsible } from "@base-ui/react/collapsible";
import { useRender } from "@base-ui/react/use-render";
import * as stylex from "@stylexjs/stylex";
import { IconArrowLeft, IconArrowRight, IconPage } from "fyicons";
import {
	Children,
	Fragment,
	createContext,
	isValidElement,
	use,
	useEffect,
	useId,
	useRef,
	useState,
	type ComponentProps,
	type MouseEvent,
	type ReactNode,
	type Ref,
	type RefObject,
} from "react";
import { Collapsible } from "@/components/collapsible/collapsible";
import { menuItemVars } from "@/components/menu/menu-item-vars.stylex";
import {
	menuItemSizeStyles,
	menuItemStyles,
	menuItemVariantStyles,
} from "@/components/menu/menu-item.stylex";
import { Popover } from "@/components/popover/popover";
import { fontWeightStyles, textStyles, typescaleStyles } from "@/components/text/text.stylex";
import { Tooltip } from "@/components/tooltip/tooltip";
import { VisuallyHidden } from "@/components/visually-hidden/visually-hidden";
import { media } from "@/styles/constants.stylex";
import { rootProps, type BaseStyleProps, type RootStyleProps } from "@/styles/props/base";
import { focusRing } from "@/styles/recipes/focus";
import { tokens } from "@/theme/tokens.stylex";

export type NavListSize = "sm" | "md";
export type NavListCurrent = "page" | "location";
export type NavListIndentLevel = 0 | 1;
type Side = "left" | "right";
type Direction = "forward" | "back";
type NavigateHandler = (event: MouseEvent<HTMLElement>) => void;
type PartStyleProps = BaseStyleProps & { className?: string };

export type NavListRootProps = Omit<ComponentProps<"nav">, keyof RootStyleProps> &
	RootStyleProps & {
		children: ReactNode;
		size?: NavListSize;
		onNavigate?: NavigateHandler;
	} & ({ "aria-label": string } | { "aria-labelledby": string });

export type NavListSectionProps = PartStyleProps & {
	label: string;
	description?: string;
	endSlot?: ReactNode;
	visuallyHideLabel?: boolean;
	children: ReactNode;
};

export type NavListItemProps = PartStyleProps & {
	ref?: Ref<HTMLElement>;
	label: string;
	icon?: ReactNode;
	startSlot?: ReactNode;
	endSlot?: ReactNode;
	children?: ReactNode;
	badge?: ReactNode;
	href?: string;
	render?: useRender.RenderProp;
	current?: NavListCurrent | false;
	active?: boolean;
	indentLevel?: NavListIndentLevel;
	disabled?: boolean;
	tooltip?: string | false;
	"aria-label"?: string;
	onClick?: NavigateHandler;
};

export type CollapsibleGroupProps = PartStyleProps & {
	ref?: Ref<HTMLLIElement>;
	children: ReactNode;
	open?: boolean;
	defaultOpen?: boolean;
	onOpenChange?: (open: boolean) => void;
};
export type CollapsibleGroupTriggerProps = Omit<NavListItemProps, "current" | "href" | "render">;
export type CollapsibleGroupPanelProps = PartStyleProps & {
	ref?: Ref<HTMLDivElement>;
	children: ReactNode;
	keepMounted?: boolean;
};

export type NavListDrilldownProps = {
	value?: string;
	defaultValue: string;
	onValueChange?: (value: string, details: { direction: Direction }) => void;
	children: ReactNode;
};
export type NavListDrilldownPanelProps = { value: string; label: string; children: ReactNode };
export type NavListDrilldownTriggerProps = CollapsibleGroupTriggerProps & { to: string };
export type NavListDrilldownBackProps = PartStyleProps & { to: string; label?: string };

type Presentation = {
	presentation: "expanded" | "icon";
	popoverSide?: Side;
	scrollMode?: "internal" | "external";
	scrollRef?: RefObject<HTMLElement | null>;
};
type NavListContextValue = Presentation & { size: NavListSize; onNavigate?: NavigateHandler };

const NavListContext = createContext<NavListContextValue>({ presentation: "expanded", size: "md" });

/** Sets how descendant nav lists present (e.g. a collapsed Sidebar rail) while keeping Root's size and navigation callback. */
export function NavListPresentationProvider({
	children,
	...presentation
}: Presentation & { children: ReactNode }) {
	const { size, onNavigate } = use(NavListContext);
	return <NavListContext value={{ size, onNavigate, ...presentation }}>{children}</NavListContext>;
}

function Root({ children, size = "md", onNavigate, ...props }: NavListRootProps) {
	const context = use(NavListContext);
	const localScrollRef = useRef<HTMLDivElement>(null);
	const external = context.scrollMode === "external";
	const navigation = (
		<nav
			data-presentation={context.presentation}
			data-scroll-mode={context.scrollMode ?? "internal"}
			data-size={size}
			{...rootProps(props, styles.root, external && styles.rootExternal)}
		>
			<div
				ref={localScrollRef}
				{...stylex.props(styles.scroller, external && styles.scrollerExternal)}
			>
				{children}
			</div>
		</nav>
	);

	return (
		<NavListContext
			value={{ ...context, size, onNavigate, scrollRef: context.scrollRef ?? localScrollRef }}
		>
			{context.presentation === "icon" ? (
				<Tooltip.Group positionerProps={{ side: context.popoverSide ?? "right" }}>
					{navigation}
				</Tooltip.Group>
			) : (
				navigation
			)}
		</NavListContext>
	);
}

function Section({
	label,
	description,
	endSlot,
	visuallyHideLabel = false,
	children,
	...props
}: NavListSectionProps) {
	const headingId = useId();

	return (
		<section role="group" aria-labelledby={headingId} {...rootProps(props, styles.section)}>
			{visuallyHideLabel ? (
				<VisuallyHidden id={headingId}>{label}</VisuallyHidden>
			) : (
				<div
					id={headingId}
					{...stylex.props(
						textStyles.body,
						typescaleStyles["1"],
						fontWeightStyles.medium,
						styles.sectionLabel,
					)}
				>
					<span {...stylex.props(styles.sectionLabelText)}>{label}</span>
					{endSlot ? <span {...stylex.props(styles.sectionEndSlot)}>{endSlot}</span> : null}
					{description ? (
						<span
							{...stylex.props(textStyles.body, typescaleStyles["1"], styles.sectionDescription)}
						>
							{description}
						</span>
					) : null}
				</div>
			)}
			<ul {...stylex.props(styles.list)}>{children}</ul>
		</section>
	);
}

type RowProps = NavListItemProps & {
	/** Disclosure rows are buttons that never report `onNavigate`. */
	disclosure?: "collapse" | "forward" | "back";
	listItem?: boolean;
	/** Collapse disclosure state. */
	open?: boolean;
	onActivate?: NavigateHandler;
};

const disclosureIcons = {
	collapse: <Collapsible.Icon />,
	forward: <IconArrowRight size="1em" />,
	back: null,
};

function rowTag({ href, disclosure, onClick }: RowProps): "a" | "button" | "div" {
	if (href && !disclosure) return "a";
	return disclosure || onClick ? "button" : "div";
}

const flag = (value: boolean) => (value ? "" : undefined);

function handleRowClick(
	event: MouseEvent<HTMLElement> & { preventBaseUIHandler?: () => void },
	{ disabled, onClick, disclosure, onActivate }: RowProps,
	onNavigate: NavigateHandler | undefined,
) {
	if (disabled) {
		event.preventDefault();
		event.stopPropagation();
	} else onClick?.(event);
	if (event.defaultPrevented) event.preventBaseUIHandler?.();
	else (disclosure ? onActivate : onNavigate)?.(event);
}

function rowAttributes(
	props: RowProps,
	tag: ReturnType<typeof rowTag>,
	iconMode: boolean,
	onNavigate: NavigateHandler | undefined,
) {
	const { current, active, disabled = false, disclosure, href, render, label } = props;
	const ariaLabel = props["aria-label"];

	return {
		"aria-current": current || (active ? "page" : undefined),
		"aria-label": iconMode ? (ariaLabel ?? label) : ariaLabel,
		"aria-disabled": disabled || undefined,
		"data-current": flag(Boolean(current || active)),
		"data-disabled": flag(disabled),
		"data-icon-mode": flag(iconMode),
		"data-nav-list-back": flag(disclosure === "back"),
		href: tag === "a" && !disabled ? href : undefined,
		type: tag === "button" && !render ? "button" : undefined,
		disabled: (tag === "button" && disabled) || undefined,
		onClick:
			tag === "div"
				? undefined
				: (event: MouseEvent<HTMLElement>) => handleRowClick(event, props, onNavigate),
	};
}

function RowContent({
	iconMode,
	disclosure,
	icon,
	startSlot,
	label,
	children,
	endSlot,
	badge,
	open,
}: RowProps & { iconMode: boolean }) {
	const iconNode = (
		<span aria-hidden {...stylex.props(styles.icon)}>
			{disclosure === "back" ? (
				<IconArrowLeft size="1em" />
			) : (
				icon || startSlot || <IconPage size="1em" />
			)}
		</span>
	);
	if (iconMode) return iconNode;
	const disclosureIcon = disclosure && disclosureIcons[disclosure];

	return (
		<>
			{iconNode}
			<span {...stylex.props(menuItemStyles.label, styles.labelCell)}>
				<span {...stylex.props(styles.labelText)}>{children ?? label}</span>
			</span>
			{(endSlot ?? badge) ? (
				<span {...stylex.props(styles.endSlot)}>{endSlot ?? badge}</span>
			) : null}
			{disclosureIcon ? (
				<span
					aria-hidden
					{...stylex.props(
						styles.disclosureIcon,
						disclosure === "collapse" && styles.collapseIcon,
						open && styles.collapseIconOpen,
					)}
				>
					{disclosureIcon}
				</span>
			) : null}
		</>
	);
}

function Row(props: RowProps) {
	const { ref, render, label, tooltip, disclosure, current, active, className, style, xstyle } =
		props;
	const { open = false, disabled = false, listItem = false, indentLevel = 0 } = props;
	const { presentation, size, onNavigate } = use(NavListContext);
	const iconMode = presentation === "icon";
	const tag = rowTag(props);
	const row = useRender({
		defaultTagName: tag,
		ref,
		render,
		props: {
			...rootProps(
				{ className, style, xstyle },
				menuItemStyles.item,
				menuItemSizeStyles[size],
				menuItemVariantStyles.default,
				focusRing.inset,
				styles.row,
				Boolean(current || active) && !disabled && styles.currentRow,
				open && !disabled && styles.collapsibleTriggerOpen,
				disclosure === "back" && styles.backRow,
				iconMode && styles.iconModeRow,
				disclosure === "back" && styles.backControl,
			),
			...rowAttributes(props, tag, iconMode, onNavigate),
			children: <RowContent {...props} iconMode={iconMode} />,
		},
	});
	const tip = iconMode && !disclosure && (tooltip ?? label);
	const node = tip === false ? row : <Tooltip.Trigger payload={tip} render={row} />;
	if (!listItem) return node;

	return (
		<li
			{...stylex.props(styles.listItem, !iconMode && indentLevel === 1 && styles.indentedListItem)}
		>
			{node}
		</li>
	);
}

function Item(props: NavListItemProps) {
	return <Row {...props} listItem />;
}

function PopoverTrigger(props: CollapsibleGroupTriggerProps) {
	return (
		<Row {...props} disclosure="forward" render={<Popover.Trigger disabled={props.disabled} />} />
	);
}

/** Child navigation for collapsed (icon) presentation, shown beside the rail. */
function ChildPopup({ children }: { children: ReactNode }) {
	const { popoverSide = "right" } = use(NavListContext);

	return (
		<Popover.Popup
			positionerProps={{ side: popoverSide, align: "start" }}
			showClose={false}
			xstyle={styles.childPopover}
		>
			<NavListPresentationProvider presentation="expanded" popoverSide={popoverSide}>
				{children}
			</NavListPresentationProvider>
		</Popover.Popup>
	);
}

const CollapsibleOpenContext = createContext(false);

/** Expanded groups disclose inline; icon groups open their panel in a popover. */
function CollapsibleGroup({
	ref,
	children,
	open,
	defaultOpen = false,
	onOpenChange,
	...props
}: CollapsibleGroupProps) {
	const { presentation } = use(NavListContext);
	const [internalOpen, setInternalOpen] = useState(defaultOpen);
	const resolvedOpen = open ?? internalOpen;

	return (
		<li ref={ref} {...rootProps(props, styles.collapsibleGroup)}>
			{presentation === "icon" ? (
				<Popover.Root>{children}</Popover.Root>
			) : (
				<BaseCollapsible.Root
					open={resolvedOpen}
					onOpenChange={(nextOpen) => {
						setInternalOpen(nextOpen);
						onOpenChange?.(nextOpen);
					}}
				>
					<CollapsibleOpenContext value={resolvedOpen}>{children}</CollapsibleOpenContext>
				</BaseCollapsible.Root>
			)}
		</li>
	);
}

function CollapsibleGroupTrigger(props: CollapsibleGroupTriggerProps) {
	const { presentation } = use(NavListContext);
	const open = use(CollapsibleOpenContext);

	return presentation === "icon" ? (
		<PopoverTrigger {...props} />
	) : (
		<Row {...props} disclosure="collapse" open={open} render={<BaseCollapsible.Trigger />} />
	);
}

function CollapsibleGroupPanel({
	ref,
	children,
	keepMounted = true,
	...props
}: CollapsibleGroupPanelProps) {
	const { presentation } = use(NavListContext);
	if (presentation === "icon") {
		return (
			<ChildPopup>
				<ul {...stylex.props(styles.list)}>{children}</ul>
			</ChildPopup>
		);
	}

	return (
		<BaseCollapsible.Panel
			ref={ref}
			keepMounted={keepMounted}
			render={({ hidden: _hidden, ...panelProps }, { open }) => (
				<ul
					{...panelProps}
					aria-hidden={open ? undefined : true}
					inert={!open || undefined}
					{...rootProps(props, styles.collapsiblePanel)}
				>
					{children}
				</ul>
			)}
		/>
	);
}

type DrilldownContextValue = {
	value: string;
	panels: Map<string, NavListDrilldownPanelProps>;
	/** Label of the panel rendering the consumer. */
	label: string;
	hideBack?: boolean;
	navigate: (value: string, direction: Direction, opener?: HTMLElement) => void;
};

const DrilldownContext = createContext<DrilldownContextValue | null>(null);

function collectPanels(
	children: ReactNode,
	panels = new Map<string, NavListDrilldownPanelProps>(),
) {
	for (const child of Children.toArray(children)) {
		if (!isValidElement<NavListDrilldownPanelProps>(child)) continue;
		if (child.type === Fragment) collectPanels(child.props.children, panels);
		else if (child.type === DrilldownPanel) panels.set(child.props.value, child.props);
	}
	return panels;
}

function Drilldown({ value, defaultValue, onValueChange, children }: NavListDrilldownProps) {
	const [internalValue, setInternalValue] = useState(defaultValue);
	const current = value ?? internalValue;
	const { scrollRef } = use(NavListContext);
	const ref = useRef<HTMLDivElement>(null);
	const scrollPositions = useRef(new Map<string, number>());
	const openers = useRef(new Map<string, HTMLElement>());
	const pending = useRef<{ direction: Direction; from: string; to: string } | null>(null);
	const panels = collectPanels(children);
	const entries = [...panels.values()];
	const activeIndex = entries.findIndex((panel) => panel.value === current);

	const navigate = (next: string, direction: Direction, opener?: HTMLElement) => {
		if (!panels.has(next)) return;
		const scrollTop = scrollRef?.current?.scrollTop;
		if (scrollTop !== undefined) scrollPositions.current.set(current, scrollTop);
		if (opener && direction === "forward") openers.current.set(next, opener);
		pending.current = { direction, from: current, to: next };
		if (value === undefined) setInternalValue(next);
		onValueChange?.(next, { direction });
	};

	// Once the requested panel is shown (controlled values may arrive later), restore its scroll
	// position and move focus to its Back control, or back to the control that opened it.
	useEffect(() => {
		const request = pending.current;
		if (request?.to !== current) return;
		pending.current = null;
		scrollRef?.current?.scrollTo({
			top: scrollPositions.current.get(current) ?? 0,
			behavior: "instant",
		});
		requestAnimationFrame(() => {
			const target =
				request.direction === "forward"
					? ref.current?.querySelector<HTMLElement>("[data-active] [data-nav-list-back]")
					: openers.current.get(request.from);
			target?.focus();
		});
	}, [current, scrollRef]);

	return (
		<div ref={ref} {...stylex.props(styles.drilldown)}>
			{entries.map((panel, index) => {
				const active = index === activeIndex;
				const position = index < activeIndex ? "before" : "after";

				return (
					<section
						key={panel.value}
						role="group"
						aria-label={panel.label}
						aria-hidden={active ? undefined : true}
						inert={!active || undefined}
						tabIndex={active ? -1 : undefined}
						data-active={active ? "" : undefined}
						data-position={active ? "active" : position}
						{...stylex.props(styles.drilldownPanel)}
					>
						<DrilldownContext value={{ value: current, panels, label: panel.label, navigate }}>
							{panel.children}
						</DrilldownContext>
					</section>
				);
			})}
		</div>
	);
}

/** Declares a Drilldown panel; Drilldown reads its props and renders it. */
function DrilldownPanel({ children }: NavListDrilldownPanelProps) {
	return children;
}

function DrilldownTrigger({ to, ...props }: NavListDrilldownTriggerProps) {
	const drilldown = use(DrilldownContext);
	const { presentation } = use(NavListContext);
	if (presentation === "icon" && drilldown) {
		return <DrilldownPopover {...props} to={to} drilldown={drilldown} />;
	}

	return (
		<Row
			{...props}
			listItem
			disclosure="forward"
			onActivate={(event) => drilldown?.navigate(to, "forward", event.currentTarget)}
		/>
	);
}

function DrilldownBack({ to, label, ...props }: NavListDrilldownBackProps) {
	const drilldown = use(DrilldownContext);
	if (drilldown?.hideBack) return null;
	const prefix = label ?? "Back";
	const destination = drilldown?.panels.get(to)?.label;

	return (
		<Row
			{...props}
			aria-label={destination ? `${prefix} to ${destination}` : prefix}
			disclosure="back"
			label={label ?? drilldown?.label ?? "Back"}
			onActivate={() => drilldown?.navigate(to, "back")}
		/>
	);
}

/** Icon presentation: browse panels in a popover with its own history, reset on every open. */
function DrilldownPopover({
	to,
	drilldown,
	...props
}: NavListDrilldownTriggerProps & { drilldown: DrilldownContextValue }) {
	const [open, setOpen] = useState(false);
	const [value, setValue] = useState(to);
	const panel = drilldown.panels.get(value);
	const navigate = (next: string, direction: Direction) => {
		if (!drilldown.panels.has(next)) return;
		// The rail already shows this panel, so returning to it closes the popover.
		if (direction === "back" && next === drilldown.value) setOpen(false);
		else setValue(next);
	};

	return (
		<Popover.Root
			open={open}
			onOpenChange={(nextOpen) => {
				setOpen(nextOpen);
				if (nextOpen) setValue(to);
			}}
		>
			<PopoverTrigger {...props} />
			<ChildPopup>
				{panel ? (
					<DrilldownContext
						value={{ ...drilldown, value, label: panel.label, hideBack: value === to, navigate }}
					>
						<div role="group" aria-label={panel.label}>
							{panel.children}
						</div>
					</DrilldownContext>
				) : null}
			</ChildPopup>
		</Popover.Root>
	);
}

export const NavList = {
	NavListPresentationProvider,
	Root,
	Section,
	Item,
	CollapsibleGroup,
	CollapsibleGroupTrigger,
	CollapsibleGroupPanel,
	Drilldown,
	DrilldownPanel,
	DrilldownTrigger,
	DrilldownBack,
} as const;

const styles = stylex.create({
	root: {
		gap: tokens["--space-2"],
		blockSize: "100%",
		color: tokens["--fg"],
		display: "flex",
		flexDirection: "column",
		maxBlockSize: "100%",
		minHeight: 0,
		width: "100%",
	},
	rootExternal: {
		blockSize: "auto",
		minBlockSize: "100%",
	},
	scroller: {
		gap: tokens["--space-2"],
		overscrollBehavior: "contain",
		display: "flex",
		flexBasis: "auto",
		flexDirection: "column",
		flexGrow: "1",
		flexShrink: "1",
		minHeight: 0,
		overflowY: "auto",
	},
	scrollerExternal: {
		flexShrink: "0",
		overflowY: "visible",
	},
	list: {
		margin: 0,
		padding: 0,
		gap: 1,
		listStyle: "none",
		display: "flex",
		flexDirection: "column",
	},
	listItem: {
		minWidth: 0,
	},
	indentedListItem: {
		borderInlineStartColor: tokens["--border"],
		borderInlineStartStyle: "solid",
		borderInlineStartWidth: tokens["--border-width"],
		boxSizing: "border-box",
		marginInlineStart: tokens["--space-4"],
		paddingInlineStart: tokens["--space-1-5"],
	},
	row: {
		[menuItemVars.columns]: `${tokens["--space-4"]} minmax(0, 1fr) auto`,
		[menuItemVars.columnGap]: tokens["--space-2"],
		[menuItemVars.paddingInlineEnd]: tokens["--space-2"],
		[menuItemVars.paddingInlineStart]: tokens["--space-2"],
		borderColor: "transparent",
		borderRadius: tokens["--radius-md"],
		borderStyle: "solid",
		borderWidth: "1px",
		backgroundColor: {
			"[data-current]": tokens["--surface-subtle"],
			default: "transparent",
			":hover": {
				[media.canHover]: tokens["--bg-highlight"],
			},
		},
		color: {
			"[data-current]": tokens["--fg"],
			"[data-disabled]": tokens["--fg-subtle"],
			default: tokens["--fg"],
			":hover": {
				[media.canHover]: tokens["--fg"],
			},
		},
		fontFamily: "inherit",
		textAlign: "start",
		height: tokens["--size-control-md"],
		width: "100%",
	},
	currentRow: {
		backgroundColor: tokens["--surface-subtle-active"],
		color: tokens["--fg"],
	},
	collapsibleTriggerOpen: {
		color: tokens["--fg"],
	},
	backRow: {
		color: {
			default: tokens["--fg-subtle"],
			":hover": tokens["--fg"],
		},
		marginBlockEnd: tokens["--space-1"],
	},
	backControl: {
		paddingBlock: tokens["--space-1"],
		fontSize: tokens["--font-size-1"],
		fontWeight: tokens["--font-weight-regular"],
		letterSpacing: tokens["--letter-spacing-1"],
		lineHeight: tokens["--line-height-1"],
		marginBlockEnd: 1,
	},
	iconModeRow: {
		[menuItemVars.columns]: "1fr",
		[menuItemVars.columnGap]: 0,
		[menuItemVars.minHeight]: tokens["--size-control-md"],
		[menuItemVars.paddingInlineEnd]: 0,
		[menuItemVars.paddingInlineStart]: 0,
		justifyContent: "center",
		minInlineSize: [menuItemVars.minHeight],
	},
	icon: {
		gridColumn: "1",
		alignItems: "center",
		color: "currentColor",
		display: "inline-flex",
		justifyContent: "center",
		justifySelf: "center",
		height: tokens["--space-4"],
		width: tokens["--space-4"],
	},
	labelCell: {
		overflow: "hidden",
		display: "flex",
		flexDirection: "column",
	},
	labelText: {
		overflow: "hidden",
		textOverflow: "ellipsis",
		whiteSpace: "nowrap",
	},
	endSlot: {
		gridColumn: "3",
		color: tokens["--fg-muted"],
		display: "inline-flex",
		justifySelf: "end",
	},
	disclosureIcon: {
		gridColumn: "3",
		color: tokens["--fg-subtle"],
		display: "inline-flex",
		justifySelf: "end",
	},
	collapseIcon: {
		transform: {
			default: "rotate(0deg)",
		},
		transitionDuration: tokens["--motion-duration-short"],
		transitionProperty: "transform",
		transitionTimingFunction: tokens["--motion-ease-smooth-out"],
	},
	collapseIconOpen: {
		transform: "rotate(180deg)",
	},
	section: {
		gap: tokens["--space-1"],
		display: "flex",
		flexDirection: "column",
	},
	sectionLabel: {
		paddingInline: tokens["--space-3"],
		color: tokens["--fg-subtle"],
		display: "grid",
		fontSize: tokens["--font-size-1"],
		fontWeight: tokens["--font-weight-regular"],
		gridTemplateColumns: "1fr auto",
		letterSpacing: tokens["--letter-spacing-1"],
		lineHeight: tokens["--line-height-1"],
		paddingBlockEnd: tokens["--space-1"],
		paddingBlockStart: tokens["--space-3"],
		rowGap: tokens["--space-0-5"],
	},
	sectionLabelText: {
		gridColumn: "1",
	},
	sectionDescription: {
		color: tokens["--fg-muted"],
		gridColumnEnd: "-1",
		gridColumnStart: "1",
	},
	sectionEndSlot: {
		gridColumn: "2",
		color: tokens["--fg-muted"],
	},
	collapsibleGroup: {
		gap: 1,
		display: "flex",
		flexDirection: "column",
	},
	collapsiblePanel: {
		margin: 0,
		gap: 1,
		listStyle: "none",
		marginBlock: {
			'[aria-hidden="true"]': 0,
			"[data-ending-style]": 0,
			"[data-starting-style]": 0,
			default: 2,
		},
		overflow: "hidden",
		borderInlineStartColor: tokens["--border"],
		borderInlineStartStyle: "solid",
		borderInlineStartWidth: tokens["--border-width"],
		boxSizing: "border-box",
		display: "flex",
		flexDirection: "column",
		marginInlineStart: tokens["--space-4"],
		paddingInlineEnd: tokens["--space-0"],
		paddingInlineStart: tokens["--space-1-5"],
		transitionDuration: tokens["--motion-duration-short"],
		transitionProperty: "height, padding",
		transitionTimingFunction: tokens["--motion-ease-out"],
		visibility: {
			'[aria-hidden="true"]': "hidden",
			default: "visible",
		},
		height: {
			'[aria-hidden="true"]': 0,
			"[data-ending-style]": 0,
			"[data-starting-style]": 0,
			default: "var(--collapsible-panel-height)",
		},
	},
	drilldown: {
		overflow: "hidden",
		display: "grid",
		position: "relative",
	},
	drilldownPanel: {
		gridColumnStart: "1",
		gridRowStart: "1",
		opacity: {
			'[aria-hidden="true"]': 0,
			default: 1,
		},
		pointerEvents: {
			'[aria-hidden="true"]': "none",
			default: "auto",
		},
		transform: {
			"[data-active]": "translateX(0)",
			'[data-position="after"]': {
				"[dir='rtl'] &": "translateX(-16px)",
				default: "translateX(16px)",
			},
			'[data-position="before"]': {
				"[dir='rtl'] &": "translateX(16px)",
				default: "translateX(-16px)",
			},
		},
		transitionDuration: tokens["--motion-duration-medium"],
		transitionProperty: "opacity, transform",
		transitionTimingFunction: tokens["--motion-ease-smooth-out"],
		minWidth: 0,
	},
	childPopover: {
		gap: tokens["--space-1"],
		paddingBlock: tokens["--space-1"],
		paddingInline: tokens["--space-1"],
		maxWidth: "min(10rem, calc(100vw - 2rem))",
	},
});
