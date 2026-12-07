import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import * as stylex from "@stylexjs/stylex";
import type { ComponentProps } from "react";
import { CloseButton as CloseButtonControl } from "@/components/button/close-button";
import { rootProps, type BaseStyleProps } from "@/styles/props/base";
import { tokens } from "@/theme/tokens.stylex";
import {
	modalBackdropStyles,
	modalPopupStyles,
	modalTextStyles,
	modalViewportStyles,
} from "./dialog.stylex";

type Styled<T> = Omit<T, "className" | "style"> & BaseStyleProps & { className?: string };

export type DialogScrollBehavior = "popup" | "inside" | "outside";
export type DialogBackdropProps = Styled<BaseDialog.Backdrop.Props>;
export type DialogViewportProps = Styled<BaseDialog.Viewport.Props>;
export type DialogPopupProps = Styled<BaseDialog.Popup.Props> & {
	backdropProps?: DialogBackdropProps | false;
	portalProps?: Omit<BaseDialog.Portal.Props, "children">;
	scrollBehavior?: DialogScrollBehavior;
	showClose?: boolean;
	viewportProps?: DialogViewportProps;
};
export type DialogCloseProps = Styled<BaseDialog.Close.Props>;
export type DialogCloseButtonProps = Omit<
	DialogCloseProps,
	"aria-label" | "children" | "render"
> & {
	"aria-label"?: string;
};

export function Popup({
	backdropProps = {},
	children,
	portalProps,
	scrollBehavior = "popup",
	showClose = true,
	viewportProps = {},
	...props
}: DialogPopupProps) {
	return (
		<BaseDialog.Portal {...portalProps}>
			{backdropProps === false ? null : (
				<BaseDialog.Backdrop {...rootProps(backdropProps, modalBackdropStyles)} />
			)}
			<BaseDialog.Viewport
				{...rootProps(
					viewportProps,
					modalViewportStyles,
					scrollBehavior === "outside" && parts.outsideScrollViewport,
				)}
			>
				<BaseDialog.Popup
					{...rootProps(props, modalPopupStyles, parts.popup, scrollStyles[scrollBehavior])}
				>
					{children}
					{showClose && <CloseButton />}
				</BaseDialog.Popup>
			</BaseDialog.Viewport>
		</BaseDialog.Portal>
	);
}

export function Title(props: Styled<BaseDialog.Title.Props>) {
	return <BaseDialog.Title {...rootProps(props, modalTextStyles.title)} />;
}

export function Description(props: Styled<BaseDialog.Description.Props>) {
	return <BaseDialog.Description {...rootProps(props, modalTextStyles.description)} />;
}

export function Header(props: Styled<ComponentProps<"div">>) {
	return <div {...rootProps(props, parts.header)} />;
}

export function Body(props: Styled<ComponentProps<"div">>) {
	return <div {...rootProps(props, modalTextStyles.body, parts.body)} />;
}

export function Footer(props: Styled<ComponentProps<"div">>) {
	return <div {...rootProps(props, modalTextStyles.footer, parts.footer)} />;
}

/** Unstyled close primitive for custom buttons and footer actions. */
export function Close(props: DialogCloseProps) {
	return <BaseDialog.Close {...rootProps(props)} />;
}

/** Neutral circular X button, absolutely positioned in the popup by default. */
export function CloseButton({
	"aria-label": label = "Close",
	xstyle,
	...props
}: DialogCloseButtonProps) {
	return (
		<Close
			aria-label={label}
			nativeButton
			render={<CloseButtonControl size="md" label={label} xstyle={[parts.closeButton, xstyle]} />}
			{...props}
		/>
	);
}

export const Root = BaseDialog.Root;
export const Trigger = BaseDialog.Trigger;

const parts = stylex.create({
	popup: { "--_dialog-header-padding-inline-end": tokens["--space-6"], maxWidth: "440px" },
	closeButton: {
		flexShrink: 0,
		insetBlockStart: tokens["--space-3"],
		insetInlineEnd: tokens["--space-3"],
		position: "absolute",
		zIndex: 1,
	},
	outsideScrollViewport: {
		paddingBlock: tokens["--space-8"],
		alignItems: "flex-start",
		overflowY: "auto",
	},
	header: {
		gap: tokens["--space-1"],
		paddingInline: tokens["--space-6"],
		display: "flex",
		flexDirection: "column",
		paddingBlockStart: tokens["--space-6"],
		paddingInlineEnd: "var(--_dialog-header-padding-inline-end)",
	},
	body: { paddingBlock: tokens["--space-4"], paddingInline: tokens["--space-6"] },
	footer: {
		gap: tokens["--space-3"],
		paddingBlockEnd: tokens["--space-4"],
		paddingBlockStart: tokens["--space-4"],
		paddingInlineEnd: tokens["--space-4"],
		paddingInlineStart: tokens["--space-6"],
		borderTopColor: tokens["--border"],
		borderTopStyle: "solid",
		borderTopWidth: "0.5px",
	},
});

const scrollStyles = stylex.create({
	popup: { overflow: "auto", maxHeight: `calc(100dvh - ${tokens["--space-8"]})` },
	inside: { overflow: "hidden", maxHeight: `calc(100dvh - ${tokens["--space-8"]})` },
	outside: { overflow: "visible", maxHeight: "none" },
});

export const Dialog = {
	Root,
	Trigger,
	Popup,
	Title,
	Description,
	Header,
	Body,
	Footer,
	Close,
	CloseButton,
} as const;
