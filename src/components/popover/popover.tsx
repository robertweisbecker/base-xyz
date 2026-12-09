import { Popover as BasePopover } from "@base-ui/react/popover";
import * as stylex from "@stylexjs/stylex";
import type { ComponentProps } from "react";
import { CloseButton as CloseButtonControl } from "@/components/button/close-button";
import { fontWeightStyles, textStyles } from "@/components/text/text.stylex";
import { rootProps, type BaseStyleProps, type RootStyleProps } from "@/styles/props/base";
import { tokens } from "@/theme/tokens.stylex";
import { attrJoin } from "@/utils/attr-join";
import { popupMotionStyles, popupPositionerStyles, popupViewportStyles } from "./popover.stylex";
import { popupVars } from "./popover-vars.stylex";

type Styled<T> = Omit<T, "className" | "style"> & BaseStyleProps & { className?: string };

/** Viewport root props shared by every popup: the CSS swap-motion hook plus viewport sizing. */
export function viewportProps<P extends RootStyleProps>(props: P, local?: stylex.StyleXStyles) {
	return rootProps(
		{ ...props, className: attrJoin("xyz-popup-viewport", props.className) },
		local,
		popupViewportStyles,
	);
}

export type PopoverBackdropProps = Styled<BasePopover.Backdrop.Props>;
export type PopoverPositionerProps = Styled<BasePopover.Positioner.Props>;
export type PopoverViewportProps = Styled<BasePopover.Viewport.Props>;
export type PopoverPopupProps = Styled<BasePopover.Popup.Props> & {
	backdropProps?: PopoverBackdropProps;
	portalProps?: Omit<BasePopover.Portal.Props, "children">;
	positionerProps?: PopoverPositionerProps;
	showClose?: boolean;
};
export type PopoverCloseProps = Styled<BasePopover.Close.Props>;
export type PopoverCloseButtonProps = Omit<
	PopoverCloseProps,
	"aria-label" | "children" | "render"
> & {
	"aria-label"?: string;
};

export function Popup({
	backdropProps,
	children,
	portalProps,
	positionerProps: { sideOffset = 8, ...positioner } = {},
	showClose = true,
	...props
}: PopoverPopupProps) {
	return (
		<BasePopover.Portal {...portalProps}>
			{backdropProps ? <BasePopover.Backdrop {...rootProps(backdropProps)} /> : null}
			<BasePopover.Positioner
				sideOffset={sideOffset}
				{...rootProps(positioner, popupPositionerStyles)}
			>
				<BasePopover.Popup
					{...rootProps(props, parts.panel, parts.popup, popupMotionStyles.anchoredPopup)}
				>
					{children}
					{showClose && <CloseButton />}
				</BasePopover.Popup>
			</BasePopover.Positioner>
		</BasePopover.Portal>
	);
}

export function Viewport(props: PopoverViewportProps) {
	return <BasePopover.Viewport {...viewportProps(props, parts.viewport)} />;
}

export function Title(props: Styled<BasePopover.Title.Props>) {
	return (
		<BasePopover.Title
			{...rootProps(props, textStyles.body, fontWeightStyles.medium, parts.title)}
		/>
	);
}

export function Description(props: Styled<BasePopover.Description.Props>) {
	return <BasePopover.Description {...rootProps(props, textStyles.body, parts.description)} />;
}

/** Unstyled close primitive for custom buttons and footer actions. */
export function Close(props: PopoverCloseProps) {
	return <BasePopover.Close {...rootProps(props)} />;
}

/** Neutral circular X button, absolutely positioned in the popup by default. */
export function CloseButton({
	"aria-label": label = "Close",
	xstyle,
	...props
}: PopoverCloseButtonProps) {
	return (
		<Close
			aria-label={label}
			nativeButton
			render={<CloseButtonControl label={label} xstyle={[parts.closeButton, xstyle]} />}
			{...props}
		/>
	);
}

export function Footer(props: Styled<ComponentProps<"div">>) {
	return <div {...rootProps(props, parts.footer)} />;
}

export const Root = BasePopover.Root;
export const Trigger = BasePopover.Trigger;

const parts = stylex.create({
	panel: {
		[popupVars.background]: tokens["--panel"],
		[popupVars.border]: tokens["--border"],
		[popupVars.foreground]: tokens["--fg"],
		borderRadius: tokens["--radius-lg"],
		backgroundColor: popupVars.background,
		boxShadow: tokens["--shadow-md"],
		color: popupVars.foreground,
	},
	popup: {
		gap: tokens["--space-1"],
		outline: "0",
		paddingBlock: tokens["--space-3"],
		paddingInline: tokens["--space-3"],
		display: "flex",
		flexDirection: "column",
		position: "relative",
		maxWidth: "min(calc(100vw - 32px), 20rem)",
	},
	viewport: { gap: tokens["--space-2"], display: "flex", flexDirection: "column" },
	closeButton: {
		position: "absolute",
		zIndex: 1,
		right: tokens["--space-1"],
		top: tokens["--space-1"],
	},
	footer: { display: "flex", justifyContent: "flex-end", paddingBlockStart: tokens["--space-1"] },
	title: { marginTop: -1 },
	description: { margin: 0, color: tokens["--fg-muted"] },
});

export const Popover = {
	Root,
	Trigger,
	Popup,
	Viewport,
	Title,
	Description,
	Close,
	CloseButton,
	Footer,
} as const;
