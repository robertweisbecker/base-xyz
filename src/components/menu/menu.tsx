import { Menu as BaseMenu } from "@base-ui/react/menu";
import { Collapsible as BaseCollapsible } from "@base-ui/react/collapsible";
import { IconCheck, IconChevronRight } from "fyicons";
import * as stylex from "@stylexjs/stylex";
import { createContext, useContext, type ComponentProps, type ReactNode } from "react";
import { Collapsible } from "@/components/collapsible/collapsible";
import { Icon } from "@/components/icons";
import { viewportProps } from "@/components/popover/popover";
import { popupMotionStyles, popupPositionerStyles } from "@/components/popover/popover.stylex";
import { popupVars } from "@/components/popover/popover-vars.stylex";
import { fontFamilyStyles, fontWeightStyles, textStyles } from "@/components/text/text.stylex";
import { rootProps, type BaseStyleProps } from "@/styles/props/base";
import { tokens } from "@/theme/tokens.stylex";
import {
	menuItemSizeStyles,
	menuItemStyles,
	menuItemVariantStyles,
	menuTriggerMarker,
	type MenuItemSize,
	type MenuItemVariant,
} from "./menu-item.stylex";

export type { MenuItemSize, MenuItemVariant } from "./menu-item.stylex";

type Styled<T> = Omit<T, "className" | "style"> & BaseStyleProps & { className?: string };

const MenuSizeContext = createContext<MenuItemSize>("md");

export type MenuRootProps<Payload = unknown> = Omit<BaseMenu.Root.Props<Payload>, "size"> & {
	size?: MenuItemSize;
};
export type MenuTriggerProps = Styled<BaseMenu.Trigger.Props>;
export type MenuPositionerProps = Styled<BaseMenu.Positioner.Props>;
export type MenuViewportProps = Styled<BaseMenu.Viewport.Props>;
export type MenuPopupProps = Styled<BaseMenu.Popup.Props> & {
	portalProps?: Omit<BaseMenu.Portal.Props, "children">;
	positionerProps?: MenuPositionerProps;
};
export type MenuItemProps = Styled<BaseMenu.Item.Props> & { variant?: MenuItemVariant };
export type MenuTriggerIconProps = Styled<ComponentProps<"svg">>;
export type CollapsibleGroupProps = Styled<BaseCollapsible.Root.Props>;
export type CollapsibleGroupTriggerProps = Omit<
	MenuItemProps,
	"closeOnClick" | "nativeButton" | "render" | "variant"
>;
export type CollapsibleGroupPanelProps = Styled<BaseCollapsible.Panel.Props>;

/** Row styles at the Root's size; every item kind shares them. */
function useRow(variant: MenuItemVariant = "default") {
	const size = useContext(MenuSizeContext);
	return [menuItemStyles.item, menuItemSizeStyles[size], menuItemVariantStyles[variant]] as const;
}

export function Root<Payload = unknown>({
	modal = false,
	size = "md",
	...props
}: MenuRootProps<Payload>) {
	return (
		<MenuSizeContext value={size}>
			<BaseMenu.Root modal={modal} {...props} />
		</MenuSizeContext>
	);
}

export function Trigger(props: MenuTriggerProps) {
	return <BaseMenu.Trigger {...rootProps(props, menuTriggerMarker)} />;
}

export function Popup({
	portalProps,
	positionerProps: { align = "center", alignOffset, sideOffset = 6, ...positioner } = {},
	...props
}: MenuPopupProps) {
	return (
		<BaseMenu.Portal {...portalProps}>
			<BaseMenu.Positioner
				align={align}
				alignOffset={alignOffset ?? (align === "center" ? undefined : -2)}
				sideOffset={sideOffset}
				{...rootProps(positioner, popupPositionerStyles)}
			>
				<BaseMenu.Popup
					{...rootProps(props, parts.panel, parts.popup, popupMotionStyles.anchoredPopup)}
				/>
			</BaseMenu.Positioner>
		</BaseMenu.Portal>
	);
}

export function Viewport(props: MenuViewportProps) {
	return <BaseMenu.Viewport {...viewportProps(props, parts.viewport)} />;
}

export function Item({ variant, ...props }: MenuItemProps) {
	return <BaseMenu.Item {...rootProps(props, useRow(variant))} />;
}

export function LinkItem(props: Styled<BaseMenu.LinkItem.Props>) {
	return <BaseMenu.LinkItem {...rootProps(props, useRow())} />;
}

export function CheckboxItem({ children, ...props }: Styled<BaseMenu.CheckboxItem.Props>) {
	return (
		<BaseMenu.CheckboxItem {...rootProps(props, useRow())}>
			<BaseMenu.CheckboxItemIndicator keepMounted {...stylex.props(menuItemStyles.indicator)}>
				<IconCheck width="1em" height="1lh" />
			</BaseMenu.CheckboxItemIndicator>
			{children}
		</BaseMenu.CheckboxItem>
	);
}

/** A `menuitemcheckbox` drawn as a switch. */
export function SwitchItem({ children, ...props }: Styled<BaseMenu.CheckboxItem.Props>) {
	return (
		<BaseMenu.CheckboxItem {...rootProps(props, useRow())}>
			<BaseMenu.CheckboxItemIndicator
				keepMounted
				{...stylex.props(parts.switchTrack)}
				render={(indicatorProps, { checked }) => (
					<span {...indicatorProps}>
						<span data-checked={checked ? "" : undefined} {...stylex.props(parts.switchThumb)} />
					</span>
				)}
			/>
			{children}
		</BaseMenu.CheckboxItem>
	);
}

export function RadioItem({ children, ...props }: Styled<BaseMenu.RadioItem.Props>) {
	return (
		<BaseMenu.RadioItem {...rootProps(props, useRow())}>
			<BaseMenu.RadioItemIndicator keepMounted {...stylex.props(menuItemStyles.indicator)}>
				<span {...stylex.props(parts.dot)} />
			</BaseMenu.RadioItemIndicator>
			{children}
		</BaseMenu.RadioItem>
	);
}

export function SubmenuTrigger({ children, ...props }: Styled<BaseMenu.SubmenuTrigger.Props>) {
	return (
		<BaseMenu.SubmenuTrigger {...rootProps(props, useRow(), parts.submenuTrigger)}>
			{children}
			<IconChevronRight aria-hidden size="1em" {...stylex.props(parts.endIcon)} />
		</BaseMenu.SubmenuTrigger>
	);
}

export function CollapsibleGroup(props: CollapsibleGroupProps) {
	return <BaseCollapsible.Root {...rootProps(props, parts.collapsibleGroup)} />;
}

export function CollapsibleGroupTrigger({ children, ...props }: CollapsibleGroupTriggerProps) {
	return (
		<BaseMenu.Item
			render={<BaseCollapsible.Trigger />}
			closeOnClick={false}
			nativeButton
			{...rootProps(props, useRow(), parts.collapsibleTrigger, stylex.defaultMarker())}
		>
			{children}
			<Collapsible.Icon {...stylex.props(parts.endIcon)} />
		</BaseMenu.Item>
	);
}

export function CollapsibleGroupPanel({
	keepMounted = true,
	render = ({ hidden: _hidden, ...groupProps }, { open }) => (
		<BaseMenu.Group {...groupProps} aria-hidden={!open || undefined} inert={!open || undefined} />
	),
	...props
}: CollapsibleGroupPanelProps) {
	return (
		<BaseCollapsible.Panel
			keepMounted={keepMounted}
			render={render}
			{...rootProps(props, parts.collapsiblePanel)}
		/>
	);
}

export function GroupLabel(props: Styled<BaseMenu.GroupLabel.Props>) {
	return (
		<BaseMenu.GroupLabel
			{...rootProps(props, textStyles.supporting, fontWeightStyles.medium, parts.groupLabel)}
		/>
	);
}

export function Separator(props: Styled<BaseMenu.Separator.Props>) {
	return <BaseMenu.Separator {...rootProps(props, parts.separator)} />;
}

export function ItemLabel({ children }: { children: ReactNode }) {
	return <span {...stylex.props(menuItemStyles.label)}>{children}</span>;
}

export function ItemIcon({ children }: { children: ReactNode }) {
	return (
		<span aria-hidden {...stylex.props(parts.itemIcon)}>
			{children}
		</span>
	);
}

export function ItemShortcut({ children }: { children: ReactNode }) {
	return (
		<kbd {...stylex.props(textStyles.supporting, fontFamilyStyles.sans, parts.shortcut)}>
			{children}
		</kbd>
	);
}

export function TriggerIcon({ children: _children, ...props }: MenuTriggerIconProps) {
	return (
		<Icon.ChevronDown
			aria-hidden
			width="1em"
			height="1em"
			{...rootProps(props, parts.triggerIcon)}
		/>
	);
}

export const Group = BaseMenu.Group;
export const RadioGroup = BaseMenu.RadioGroup;
export const SubmenuRoot = BaseMenu.SubmenuRoot;

const parts = stylex.create({
	panel: {
		[popupVars.background]: `color-mix(in srgb, ${tokens["--elevated"]} 84%, transparent)`,
		[popupVars.border]: tokens["--border"],
		[popupVars.foreground]: tokens["--fg"],
		borderRadius: tokens["--radius-lg"],
		backdropFilter: "blur(6px)",
		backgroundColor: popupVars.background,
		boxShadow: tokens["--shadow-md"],
		color: popupVars.foreground,
	},
	popup: { padding: tokens["--space-1"], outline: "0", minWidth: "8rem" },
	viewport: { display: "flex", flexDirection: "column" },
	shortcut: { gridColumn: "3", justifySelf: "end", opacity: 0.6 },
	itemIcon: {
		gridColumn: "1",
		alignItems: "center",
		display: "inline-flex",
		justifyContent: "center",
		opacity: 0.72,
		height: "1lh",
		width: "1em",
	},
	triggerIcon: {
		alignItems: "center",
		display: "inline-flex",
		flexShrink: 0,
		justifyContent: "center",
		transform: {
			default: "rotate(0deg)",
			[stylex.when.ancestor("[data-popup-open]", menuTriggerMarker)]: "rotate(180deg)",
		},
		transitionDuration: tokens["--motion-duration-short"],
		transitionProperty: "transform",
		transitionTimingFunction: tokens["--motion-ease-smooth-out"],
	},
	submenuTrigger: {
		backgroundColor: {
			"[data-highlighted]": tokens["--bg-highlight"],
			"[data-popup-open]": tokens["--surface-subtle"],
			"[data-popup-open][data-highlighted]": tokens["--surface-subtle"],
			default: "transparent",
		},
		color: {
			"[data-highlighted]": tokens["--fg"],
			"[data-popup-open]": tokens["--fg-muted"],
			"[data-popup-open][data-highlighted]": tokens["--fg-muted"],
			default: tokens["--fg"],
		},
	},
	endIcon: { gridColumn: "3", color: tokens["--fg-subtle"], justifySelf: "end" },
	collapsibleGroup: { display: "flex", flexDirection: "column", width: "100%" },
	collapsibleTrigger: {
		borderColor: "transparent",
		borderStyle: "solid",
		borderWidth: "0",
		backgroundColor: {
			"[data-highlighted]": tokens["--bg-highlight"],
			"[data-panel-open]": `color-mix(in srgb, ${tokens["--bg-highlight"]} 50%, transparent)`,
			default: "transparent",
		},
		color: {
			"[data-highlighted]": tokens["--fg"],
			"[data-panel-open]": tokens["--fg"],
			default: tokens["--fg-muted"],
		},
		fontFamily: "inherit",
		textAlign: "start",
		width: "100%",
	},
	collapsiblePanel: {
		overflow: "hidden",
		display: "block",
		transitionDuration: tokens["--motion-duration-short"],
		transitionProperty: "height",
		transitionTimingFunction: tokens["--motion-ease-out"],
		visibility: { '[aria-hidden="true"]': "hidden", default: "visible" },
		height: {
			'[aria-hidden="true"]': 0,
			"[data-ending-style]": 0,
			"[data-starting-style]": 0,
			default: "var(--collapsible-panel-height)",
		},
		minWidth: "var(--collapsible-panel-width)",
	},
	dot: {
		borderRadius: tokens["--radius-full"],
		backgroundColor: "currentColor",
		height: tokens["--space-2"],
		width: tokens["--space-2"],
	},
	switchTrack: {
		borderRadius: tokens["--radius-full"],
		gridColumn: "1",
		alignItems: "center",
		backgroundColor: { "[data-checked]": tokens["--bg-primary"], default: tokens["--bg-neutral"] },
		display: "inline-flex",
		justifySelf: "start",
		marginInlineStart: "-0.33rem",
		transitionDuration: tokens["--motion-duration-quick"],
		transitionProperty: "background-color",
		transitionTimingFunction: tokens["--motion-ease-smooth-out"],
		height: `calc(${tokens["--space-4"]} - ${tokens["--space-0-5"]})`,
		width: `calc(${tokens["--space-6"]} - ${tokens["--space-0-5"]})`,
	},
	switchThumb: {
		borderRadius: tokens["--radius-full"],
		marginInline: "0.125rem",
		aspectRatio: 1,
		backgroundColor: tokens["--color-white"],
		transform: { "[data-checked]": `translateX(${tokens["--space-2"]})`, default: "translateX(0)" },
		transitionDuration: "inherit",
		transitionProperty: "transform",
		transitionTimingFunction: "inherit",
		height: "calc(100% - 0.25rem)",
	},
	groupLabel: {
		color: tokens["--fg-subtle"],
		marginBlockEnd: tokens["--space-1"],
		marginBlockStart: tokens["--space-2"],
		paddingInlineStart: tokens["--space-3"],
	},
	separator: {
		marginBlock: tokens["--space-1"],
		backgroundColor: tokens["--border"],
		marginInlineEnd: `calc(-1 * ${tokens["--space-1"]})`,
		marginInlineStart: tokens["--space-3"],
		height: "1px",
	},
});

export const Menu = {
	Root,
	Trigger,
	Popup,
	Viewport,
	Item,
	LinkItem,
	CheckboxItem,
	SwitchItem,
	RadioItem,
	SubmenuRoot,
	SubmenuTrigger,
	Group,
	GroupLabel,
	RadioGroup,
	Separator,
	CollapsibleGroup,
	CollapsibleGroupTrigger,
	CollapsibleGroupPanel,
	ItemLabel,
	ItemIcon,
	TriggerIcon,
	ItemShortcut,
} as const;
