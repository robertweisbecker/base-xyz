import { Menu as BaseMenu } from "@base-ui/react/menu";
import { IconCheck } from "fyicons";
import * as stylex from "@stylexjs/stylex";
import type { StyleXStyles } from "@stylexjs/stylex";
import {
	createContext,
	useContext,
	useId,
	useLayoutEffect,
	useRef,
	useState,
	type Dispatch,
	type ReactNode,
	type SetStateAction,
} from "react";
import { menuItemStyles, menuItemVariantStyles } from "@/components/menu/menu-item.stylex";
import {
	morphingChildPopupMarker,
	morphingMenuStyles as styles,
	morphingRootPopupMarker,
	morphingSubmenuTriggerMarker,
} from "./morphing-menu.stylex";

/**
 * Experimental iOS-style menu ported from a Base UI popup demo. The compound owns
 * the morphing state and geometry; examples provide trigger and row content.
 */

type Level = { menuWidth: string; setOpenSubmenuId: Dispatch<SetStateAction<string | null>> };

/** Submenu popups are portaled, so each level passes its width and open-child setter down. */
const LevelContext = createContext<Level>({ menuWidth: "10rem", setOpenSubmenuId: () => null });

const rowStyles = [
	menuItemStyles.item,
	menuItemVariantStyles.default,
	styles.row,
	styles.interactiveRow,
];

type ItemProps<P> = Omit<P, "className" | "style"> & { xstyle?: StyleXStyles };

export function Root({
	children,
	defaultOpen,
	menuWidth = "10rem",
	rootRowCount = 6,
	trigger,
	triggerLabel,
	triggerXstyle,
}: {
	children: ReactNode;
	defaultOpen?: boolean;
	menuWidth?: string;
	rootRowCount?: number;
	trigger: ReactNode;
	triggerLabel: string;
	triggerXstyle?: StyleXStyles;
}) {
	const [closing, setClosing] = useState(false);
	const [openSubmenuId, setOpenSubmenuId] = useState<string | null>(null);
	const scope = [styles.scope, styles.menuWidth(menuWidth), styles.rootRows(rootRowCount)];

	return (
		<LevelContext value={{ menuWidth, setOpenSubmenuId }}>
			<BaseMenu.Root
				defaultOpen={defaultOpen}
				onOpenChange={(open) => {
					if (open) return;
					setClosing(true);
					setOpenSubmenuId(null);
				}}
				onOpenChangeComplete={() => setClosing(false)}
			>
				<span {...stylex.props(scope, styles.root)}>
					<BaseMenu.Trigger
						aria-label={triggerLabel}
						data-morphing={closing ? "" : undefined}
						{...stylex.props(styles.trigger, triggerXstyle)}
					>
						{trigger}
					</BaseMenu.Trigger>
				</span>
				<BaseMenu.Portal>
					<BaseMenu.Positioner
						side="top"
						align="start"
						sideOffset={-10}
						{...stylex.props(scope, styles.positioner)}
					>
						<BaseMenu.Popup
							data-has-open-submenu={openSubmenuId ? "" : undefined}
							{...stylex.props(
								morphingRootPopupMarker,
								styles.popup,
								styles.popupWidth,
								styles.rootPopup,
							)}
						>
							<div {...stylex.props(styles.rootSurface)}>
								<div {...stylex.props(styles.popupContent)}>{children}</div>
							</div>
						</BaseMenu.Popup>
					</BaseMenu.Positioner>
				</BaseMenu.Portal>
			</BaseMenu.Root>
		</LevelContext>
	);
}

export function Submenu({
	children,
	label,
	renderRow,
	rowXstyle,
}: {
	children: ReactNode;
	label: string;
	renderRow: (back: boolean) => ReactNode;
	rowXstyle?: StyleXStyles;
}) {
	const parent = useContext(LevelContext);
	const submenuId = useId();
	const actionsRef = useRef<BaseMenu.Root.Actions>(null);
	const popupRef = useRef<HTMLDivElement>(null);
	const focusPopupOnOpenRef = useRef(false);
	const [open, setOpen] = useState(false);
	const [closing, setClosing] = useState(false);
	const [openSubmenuId, setOpenSubmenuId] = useState<string | null>(null);

	// Pointer presses focus the popup itself so the first row is not highlighted.
	useLayoutEffect(() => {
		if (!open || !focusPopupOnOpenRef.current) return;
		const frame = requestAnimationFrame(() => {
			popupRef.current?.focus({ preventScroll: true });
			focusPopupOnOpenRef.current = false;
		});
		return () => cancelAnimationFrame(frame);
	}, [open]);

	return (
		<LevelContext value={{ menuWidth: parent.menuWidth, setOpenSubmenuId }}>
			<BaseMenu.SubmenuRoot
				actionsRef={actionsRef}
				onOpenChange={(nextOpen, { event, reason }) => {
					setOpen(nextOpen);
					focusPopupOnOpenRef.current =
						nextOpen && reason === "trigger-press" && isPhysicalPointerPress(event);
					if (nextOpen) {
						parent.setOpenSubmenuId(submenuId);
						return;
					}
					parent.setOpenSubmenuId((current) => (current === submenuId ? null : current));
					setClosing(true);
					setOpenSubmenuId(null);
				}}
				onOpenChangeComplete={() => setClosing(false)}
			>
				<BaseMenu.SubmenuTrigger
					data-morphing={closing ? "" : undefined}
					label={label}
					openOnHover={false}
					{...stylex.props(
						morphingSubmenuTriggerMarker,
						rowStyles,
						styles.submenuTrigger,
						rowXstyle,
					)}
				>
					{renderRow(false)}
				</BaseMenu.SubmenuTrigger>
				<BaseMenu.Portal>
					<BaseMenu.Positioner
						side="bottom"
						align="center"
						sideOffset={({ side, anchor }) =>
							side === "top" || side === "bottom" ? -anchor.height : -anchor.width
						}
						collisionAvoidance={{ side: "flip", align: "shift", fallbackAxisSide: "none" }}
						{...stylex.props(
							styles.scope,
							styles.menuWidth(parent.menuWidth),
							styles.positioner,
							styles.childPositioner,
						)}
					>
						<BaseMenu.Popup
							ref={popupRef}
							data-has-open-submenu={openSubmenuId ? "" : undefined}
							{...stylex.props(
								morphingChildPopupMarker,
								styles.popup,
								styles.popupWidth,
								styles.childPopup,
							)}
						>
							<div aria-hidden {...stylex.props(styles.childSurface)} />
							<BaseMenu.Item
								aria-label={`Back from ${label}`}
								closeOnClick={false}
								onClick={() => actionsRef.current?.close()}
								{...stylex.props(rowStyles, styles.submenuHeader, rowXstyle)}
							>
								{renderRow(true)}
							</BaseMenu.Item>
							<div aria-hidden {...stylex.props(styles.submenuHeaderSpacer)} />
							<div aria-hidden {...stylex.props(styles.submenuSeparator)} />
							<div {...stylex.props(styles.childItems)}>{children}</div>
						</BaseMenu.Popup>
					</BaseMenu.Positioner>
				</BaseMenu.Portal>
			</BaseMenu.SubmenuRoot>
		</LevelContext>
	);
}

export function Item({ xstyle, ...props }: ItemProps<BaseMenu.Item.Props>) {
	return <BaseMenu.Item {...stylex.props(rowStyles, xstyle)} {...props} />;
}

export function RadioItem({ children, xstyle, ...props }: ItemProps<BaseMenu.RadioItem.Props>) {
	return (
		<BaseMenu.RadioItem {...stylex.props(rowStyles, xstyle)} {...props}>
			{children}
			<BaseMenu.RadioItemIndicator
				keepMounted
				{...stylex.props(menuItemStyles.indicator, styles.radioIndicator)}
			>
				<IconCheck aria-hidden height="1em" width="1em" />
			</BaseMenu.RadioItemIndicator>
		</BaseMenu.RadioItem>
	);
}

export const RadioGroup = BaseMenu.RadioGroup;

function isPhysicalPointerPress(event: Event) {
	if ("pointerType" in event && typeof event.pointerType === "string") {
		return event.pointerType.length > 0;
	}
	return "touches" in event || (event instanceof MouseEvent && event.detail > 0);
}
