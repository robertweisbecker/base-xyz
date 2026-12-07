import { Autocomplete } from "@base-ui/react/autocomplete";
import type {
	AutocompleteCollectionProps,
	AutocompleteEmptyProps,
	AutocompleteGroupLabelProps,
	AutocompleteGroupProps,
	AutocompleteInputProps,
	AutocompleteItemProps,
	AutocompleteListProps,
	AutocompleteRootProps,
	AutocompleteStatusProps,
} from "@base-ui/react/autocomplete";
import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import { IconEmojiMelt, IconSearch } from "fyicons";
import * as stylex from "@stylexjs/stylex";
import {
	createContext,
	useContext,
	useEffect,
	useEffectEvent,
	useState,
	type ComponentProps,
	type KeyboardEvent,
	type ReactElement,
	type ReactNode,
} from "react";
import { Button, type ButtonProps } from "@/components/button/button";
import {
	modalBackdropStyles,
	modalPopupStyles,
	modalViewportStyles,
} from "@/components/dialog/dialog.stylex";
import { EmptyState } from "@/components/empty-state/empty-state";
import { fieldStyles, fieldTextStyles } from "@/components/field/field.stylex";
import { Kbd } from "@/components/kbd/kbd";
import { Loader } from "@/components/loader/loader";
import {
	menuItemSizeStyles,
	menuItemStyles,
	menuItemVariantStyles,
} from "@/components/menu/menu-item.stylex";
import { ScrollArea } from "@/components/scroll-area/scroll-area";
import { VisuallyHidden } from "@/components/visually-hidden/visually-hidden";
import { rootProps, type BaseStyleProps } from "@/styles/props/base";
import { tokens } from "@/theme/tokens.stylex";

type Styled<T> = Omit<T, "className" | "style"> & BaseStyleProps & { className?: string };

type PaletteContextValue = {
	closeOnSelect: boolean;
	inline: boolean;
	setOpen: (open: boolean) => void;
};
const PaletteContext = createContext<PaletteContextValue | null>(null);

function usePalette() {
	const context = useContext(PaletteContext);
	if (!context)
		throw new Error("CommandPalette parts must be rendered inside CommandPalette.Root.");
	return context;
}

/**
 * ADR 0006: one document listener and a mount-ordered registry; the most recently mounted
 * eligible root owns Command/Ctrl+K.
 */
type ShortcutRegistration = { isEnabled: () => boolean; invoke: () => void };
const registrations = new Set<ShortcutRegistration>();

function handleShortcut(event: globalThis.KeyboardEvent) {
	if (event.defaultPrevented || event.repeat) return;
	if (event.key.toLocaleLowerCase() !== "k" || !(event.metaKey || event.ctrlKey)) return;
	const owner = [...registrations].findLast((registration) => registration.isEnabled());
	if (!owner) return;
	event.preventDefault();
	owner.invoke();
}

function useShortcut(enabled: boolean, toggle: () => void) {
	const isEnabled = useEffectEvent(() => enabled);
	const invoke = useEffectEvent(toggle);
	useEffect(() => {
		const registration = { isEnabled: () => isEnabled(), invoke: () => invoke() };
		if (registrations.size === 0) document.addEventListener("keydown", handleShortcut);
		registrations.add(registration);
		return () => {
			registrations.delete(registration);
			if (registrations.size === 0) document.removeEventListener("keydown", handleShortcut);
		};
	}, []);
}

export type CommandPaletteRootProps<ItemValue> = Omit<
	AutocompleteRootProps<ItemValue>,
	"children" | "inline" | "keepHighlight" | "onOpenChange" | "open"
> &
	BaseStyleProps & {
		children: ReactNode;
		className?: string;
		closeOnSelect?: boolean;
		defaultOpen?: boolean;
		inline?: boolean;
		label?: string;
		onOpenChange?: (open: boolean) => void;
		open?: boolean;
		shortcut?: boolean;
		trigger?: ReactElement;
	};
export type CommandPaletteTriggerProps = Omit<ButtonProps, "children"> & {
	children?: ReactNode;
	shortcut?: ReactNode;
};
export type CommandPaletteInputProps = Omit<Styled<AutocompleteInputProps>, "onKeyDown"> & {
	endSlot?: ReactNode;
	label?: string;
	onKeyDown?: (event: KeyboardEvent<HTMLInputElement>) => void;
	startSlot?: ReactNode;
};
export type CommandPaletteListProps = Styled<AutocompleteListProps>;
export type CommandPaletteGroupProps = Styled<AutocompleteGroupProps>;
export type CommandPaletteGroupLabelProps = Styled<AutocompleteGroupLabelProps>;
export type CommandPaletteItemsProps = AutocompleteCollectionProps;
export type CommandPaletteEmptyProps = Styled<AutocompleteEmptyProps>;
export type CommandPaletteLoadingProps = Styled<AutocompleteStatusProps>;
export type CommandPaletteFooterProps = Styled<ComponentProps<"div">>;
export type CommandPaletteItemProps = Omit<Styled<AutocompleteItemProps>, "children"> & {
	children?: ReactNode;
	closeOnSelect?: boolean;
	description?: ReactNode;
	endSlot?: ReactNode;
	shortcut?: ReactNode;
	startSlot?: ReactNode;
};

export function Root<ItemValue = unknown>({
	autoHighlight = "always",
	children,
	className,
	closeOnSelect = true,
	defaultOpen = false,
	inline = false,
	label = "Command palette",
	onOpenChange,
	open,
	shortcut = false,
	style,
	xstyle,
	trigger,
	...props
}: CommandPaletteRootProps<ItemValue>) {
	const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
	const actualOpen = inline || (open ?? uncontrolledOpen);

	function setOpen(nextOpen: boolean) {
		if (inline) return;
		if (open === undefined) setUncontrolledOpen(nextOpen);
		onOpenChange?.(nextOpen);
	}

	useShortcut(shortcut && !inline, () => setOpen(!actualOpen));

	// SAFETY: Base UI's grouped-items overload loses ItemValue through the rest spread; the root only forwards these props.
	const autocompleteProps = props as AutocompleteRootProps<unknown>;
	const panel = (
		<Autocomplete.Root
			{...autocompleteProps}
			inline
			open
			autoHighlight={inline ? false : autoHighlight}
			keepHighlight={!inline}
		>
			<PaletteContext value={{ closeOnSelect, inline, setOpen }}>
				<div
					aria-label={label}
					role={inline ? "group" : undefined}
					{...rootProps({ className, style, xstyle }, parts.panel, inline && parts.inlinePanel)}
				>
					{children}
				</div>
			</PaletteContext>
		</Autocomplete.Root>
	);

	if (inline) return panel;

	return (
		<BaseDialog.Root open={actualOpen} onOpenChange={setOpen}>
			{trigger ? <BaseDialog.Trigger render={trigger} /> : null}
			<BaseDialog.Portal>
				<BaseDialog.Backdrop {...stylex.props(modalBackdropStyles, parts.backdrop)} />
				<BaseDialog.Viewport {...stylex.props(modalViewportStyles, parts.viewport)}>
					<BaseDialog.Popup aria-label={label} {...stylex.props(modalPopupStyles, parts.popup)}>
						{panel}
						<BaseDialog.Close>
							<VisuallyHidden>Close command palette</VisuallyHidden>
						</BaseDialog.Close>
					</BaseDialog.Popup>
				</BaseDialog.Viewport>
			</BaseDialog.Portal>
		</BaseDialog.Root>
	);
}

export function Trigger({
	children = "Search",
	shortcut = "⌘K",
	...props
}: CommandPaletteTriggerProps) {
	return (
		<Button
			variant="neutral"
			endSlot={shortcut ? <Kbd size="sm">{shortcut}</Kbd> : props.endSlot}
			{...props}
		>
			{children}
		</Button>
	);
}

export function Input({
	className,
	endSlot,
	label = "Search commands",
	placeholder = "Search commands…",
	startSlot = <IconSearch size="1em" aria-hidden />,
	style,
	xstyle,
	...props
}: CommandPaletteInputProps) {
	const { inline } = usePalette();
	return (
		<Autocomplete.InputGroup {...rootProps({ className, style, xstyle }, parts.inputGroup)}>
			{startSlot ? (
				<span aria-hidden {...stylex.props(parts.inputSlot)}>
					{startSlot}
				</span>
			) : null}
			<Autocomplete.Input
				aria-label={label}
				autoFocus={!inline}
				placeholder={placeholder}
				{...stylex.props(fieldStyles.inputUnstyled, fieldTextStyles.md, parts.input)}
				{...props}
			/>
			{endSlot ? <span {...stylex.props(parts.inputEndSlot)}>{endSlot}</span> : null}
			{!endSlot && !inline ? (
				<BaseDialog.Close aria-label="Close dialog">
					<Kbd variant="outline">esc</Kbd>
				</BaseDialog.Close>
			) : null}
		</Autocomplete.InputGroup>
	);
}

export function List(props: CommandPaletteListProps) {
	return (
		<ScrollArea
			label="Command results"
			disableFade
			showScrollbar="scroll"
			{...stylex.props(parts.listArea)}
		>
			<Autocomplete.List {...rootProps(props, parts.list, parts.listContent)} />
		</ScrollArea>
	);
}

export function Group(props: CommandPaletteGroupProps) {
	return <Autocomplete.Group {...rootProps(props, parts.group)} />;
}

export function GroupLabel(props: CommandPaletteGroupLabelProps) {
	return <Autocomplete.GroupLabel {...rootProps(props, parts.groupLabel)} />;
}

export function Items(props: CommandPaletteItemsProps) {
	return <Autocomplete.Collection {...props} />;
}

export function Item({
	children,
	closeOnSelect,
	description,
	endSlot,
	onClick,
	shortcut,
	startSlot,
	...props
}: CommandPaletteItemProps) {
	const palette = usePalette();
	return (
		<Autocomplete.Item
			onClick={(event) => {
				onClick?.(event);
				if (!event.defaultPrevented && (closeOnSelect ?? palette.closeOnSelect)) {
					palette.setOpen(false);
				}
			}}
			{...rootProps(
				props,
				menuItemStyles.item,
				menuItemSizeStyles.md,
				menuItemVariantStyles.default,
				parts.item,
			)}
		>
			<span aria-hidden {...stylex.props(parts.itemIcon)}>
				{startSlot}
			</span>
			<span {...stylex.props(parts.itemText)}>
				<span {...stylex.props(parts.itemLabel)}>{children}</span>
				{description ? <span {...stylex.props(parts.itemDescription)}>{description}</span> : null}
			</span>
			<span {...stylex.props(parts.itemEndSlot)}>
				{endSlot ?? (shortcut ? <Kbd size="sm">{shortcut}</Kbd> : null)}
			</span>
		</Autocomplete.Item>
	);
}

export function Empty({
	children = (
		<EmptyState
			size="sm"
			headingLevel="h3"
			icon={<IconEmojiMelt size="1em" aria-hidden />}
			title="No commands found"
			description="Try a different search term."
		/>
	),
	...props
}: CommandPaletteEmptyProps) {
	return <Autocomplete.Empty {...rootProps(props, parts.empty)}>{children}</Autocomplete.Empty>;
}

export function Loading({ children = "Loading…", ...props }: CommandPaletteLoadingProps) {
	return (
		<Autocomplete.Status {...rootProps(props, parts.loading)}>
			<Loader aria-hidden />
			{children}
		</Autocomplete.Status>
	);
}

export function Footer(props: CommandPaletteFooterProps) {
	return <div {...rootProps(props, parts.footer)} />;
}

const parts = stylex.create({
	backdrop: {
		backgroundColor: "light-dark(rgb(0 0 0 / 8%), rgb(0 0 0 / 8%))",
	},
	viewport: { alignItems: "flex-start", paddingBlockStart: "14dvh" },
	popup: {
		padding: 0,
		borderRadius: tokens["--radius-lg"],
		overflow: "hidden",
		backgroundColor: tokens["--panel"],
		boxShadow: { default: tokens["--shadow-sm"], ":focus-within": tokens["--shadow-md"] },
		outlineWidth: { default: 0, ":focus-visible": 0, ":focus-within": 0 },
		maxWidth: tokens["--size-container-2xl"],
	},
	panel: {
		borderColor: "transparent",
		borderRadius: `calc(${tokens["--radius-lg"]} - 1px)`,
		borderStyle: "solid",
		borderWidth: 1,
		overflow: "hidden",
		color: tokens["--fg"],
		display: "flex",
		flexDirection: "column",
		width: "100%",
	},
	inlinePanel: {
		borderColor: tokens["--border"],
		borderRadius: tokens["--radius-lg"],
		borderStyle: "solid",
		borderWidth: "1px",
		backgroundColor: tokens["--panel"],
	},
	inputGroup: {
		gap: tokens["--space-2"],
		paddingInline: tokens["--space-4"],
		alignItems: "center",
		display: "flex",
		paddingBlockEnd: tokens["--space-2"],
		paddingBlockStart: tokens["--space-3"],
	},
	inputSlot: {
		alignItems: "center",
		color: tokens["--fill-neutral"],
		display: "inline-flex",
		flexShrink: 0,
		fontSize: tokens["--font-size-4"],
		justifyContent: "center",
		height: tokens["--space-5"],
		width: tokens["--space-5"],
	},
	input: {
		color: tokens["--fg"],
		flexBasis: "auto",
		flexGrow: "1",
		flexShrink: "1",
		minWidth: 0,
		"::placeholder": { color: tokens["--fg-placeholder"] },
	},
	inputEndSlot: { alignItems: "center", display: "inline-flex", flexShrink: 0 },
	listArea: { maxHeight: "min(420px, 52dvh)" },
	listContent: { padding: tokens["--space-1"] },
	list: { display: "flex", flexDirection: "column" },
	group: { display: "flex", flexDirection: "column" },
	groupLabel: {
		paddingBlock: tokens["--space-2"],
		paddingInline: tokens["--space-3"],
		color: tokens["--fg-subtle"],
		fontSize: tokens["--font-size-1"],
		letterSpacing: tokens["--letter-spacing-1"],
		lineHeight: tokens["--line-height-1"],
	},
	item: {
		paddingBlock: tokens["--space-2"],
		gridTemplateColumns: `${tokens["--space-5"]} minmax(0, 1fr) auto`,
		paddingInlineEnd: tokens["--space-4"],
	},
	itemIcon: {
		gridColumn: "1",
		alignItems: "center",
		alignSelf: "start",
		color: tokens["--fill-neutral"],
		display: "inline-flex",
		flexShrink: 0,
		fontSize: tokens["--font-size-4"],
		justifyContent: "center",
		height: tokens["--space-5"],
		minHeight: "1lh",
		minWidth: tokens["--space-5"],
		width: tokens["--space-5"],
	},
	itemText: { gridColumn: "2", display: "flex", flexDirection: "column", minWidth: 0 },
	itemLabel: {
		overflow: "hidden",
		color: tokens["--fg"],
		fontSize: tokens["--font-size-2"],
		letterSpacing: tokens["--letter-spacing-2"],
		lineHeight: tokens["--line-height-2"],
		textOverflow: "ellipsis",
		whiteSpace: "nowrap",
		minWidth: 0,
	},
	itemDescription: {
		overflow: "hidden",
		color: tokens["--fg-muted"],
		fontSize: tokens["--font-size-1"],
		letterSpacing: tokens["--letter-spacing-1"],
		lineHeight: tokens["--line-height-1"],
		textOverflow: "ellipsis",
		whiteSpace: "nowrap",
		minWidth: 0,
	},
	itemEndSlot: {
		gridColumn: "3",
		overflow: "hidden",
		alignItems: "center",
		color: tokens["--fg-subtle"],
		display: "inline-flex",
		flexShrink: 0,
		fontSize: tokens["--font-size-1"],
		fontWeight: tokens["--font-weight-medium"],
		justifyContent: "flex-end",
		letterSpacing: tokens["--letter-spacing-1"],
		lineHeight: tokens["--line-height-1"],
		textOverflow: "ellipsis",
		whiteSpace: "nowrap",
		minWidth: 0,
	},
	empty: {
		padding: { default: tokens["--space-1"], ":empty": 0 },
		height: { default: null, ":empty": 0 },
	},
	loading: {
		gap: tokens["--space-2"],
		paddingBlock: tokens["--space-4"],
		paddingInline: tokens["--space-5"],
		alignItems: "center",
		color: tokens["--fg-muted"],
		display: "flex",
	},
	footer: {
		gap: tokens["--space-3"],
		paddingInline: tokens["--space-4"],
		alignItems: "center",
		backgroundColor: tokens["--elevated"],
		borderBlockStartColor: tokens["--border"],
		borderBlockStartStyle: "solid",
		borderBlockStartWidth: "1px",
		color: tokens["--fg-muted"],
		display: "flex",
		flexWrap: "wrap",
		fontSize: tokens["--font-size-1"],
		justifyContent: "space-between",
		letterSpacing: tokens["--letter-spacing-1"],
		lineHeight: tokens["--line-height-1"],
		paddingBlockEnd: tokens["--space-4"],
		paddingBlockStart: tokens["--space-3"],
	},
});

export const CommandPalette = {
	Root,
	Trigger,
	Input,
	List,
	Group,
	GroupLabel,
	Items,
	Item,
	Empty,
	Loading,
	Footer,
} as const;
