import { PreviewCard as BaseLinkPreview } from "@base-ui/react/preview-card";
import * as stylex from "@stylexjs/stylex";
import { type ComponentProps } from "react";
import { focusRing } from "@/styles/recipes/focus";
import { rootProps, type BaseStyleProps } from "@/styles/props/base";
import type { MarginProps } from "@/styles/props/spacing.stylex";
import {
	popupMotionStyles,
	popupPositionerStyles,
	popupViewportStyles,
} from "@/components/popover/popover.stylex";
import { popupVars } from "@/components/popover/popover-vars.stylex";
import { tokens } from "@/theme/tokens.stylex";
import { attrJoin } from "@/utils/attr-join";
import { Text } from "@/components/text/text";

type StyledProps<T> = Omit<T, "className" | "style" | "xstyle"> &
	BaseStyleProps & { className?: string };

export type LinkPreviewBackdropProps = StyledProps<BaseLinkPreview.Backdrop.Props>;
export type LinkPreviewPositionerProps = StyledProps<BaseLinkPreview.Positioner.Props>;
export type LinkPreviewViewportProps = StyledProps<BaseLinkPreview.Viewport.Props>;
export type LinkPreviewPopupProps = StyledProps<BaseLinkPreview.Popup.Props> & {
	backdropProps?: LinkPreviewBackdropProps;
	portalProps?: Omit<BaseLinkPreview.Portal.Props, "children">;
	positionerProps?: LinkPreviewPositionerProps;
};

export function Trigger({ delay = 100, ...props }: StyledProps<BaseLinkPreview.Trigger.Props>) {
	return (
		<BaseLinkPreview.Trigger
			delay={delay}
			{...rootProps(props, linkPreviewParts.trigger, focusRing.offset)}
		/>
	);
}

export function Popup({
	backdropProps,
	portalProps,
	positionerProps,
	...props
}: LinkPreviewPopupProps) {
	const backdrop = backdropProps && rootProps(backdropProps);

	return (
		<BaseLinkPreview.Portal {...portalProps}>
			{backdrop ? (
				<BaseLinkPreview.Backdrop {...backdrop} className={backdrop.className || undefined} />
			) : null}
			<BaseLinkPreview.Positioner
				sideOffset={8}
				{...rootProps(
					{ ...positionerProps, alignOffset: positionerProps?.alignOffset ?? -12 },
					popupPositionerStyles,
				)}
			>
				<BaseLinkPreview.Popup
					{...rootProps(props, linkPreviewParts.popup, popupMotionStyles.anchoredPopup)}
				/>
			</BaseLinkPreview.Positioner>
		</BaseLinkPreview.Portal>
	);
}

export function Viewport({ className, ...props }: LinkPreviewViewportProps) {
	return (
		<BaseLinkPreview.Viewport
			{...rootProps(
				{ ...props, className: attrJoin("xyz-popup-viewport", className) },
				popupViewportStyles,
			)}
		/>
	);
}

export function Content(props: StyledProps<ComponentProps<"div">>) {
	return <div {...rootProps(props, linkPreviewParts.content)} />;
}

export function Title(props: StyledProps<ComponentProps<"h3">>) {
	return <h3 {...rootProps(props, linkPreviewParts.title)} />;
}

export function Description({
	color = "muted",
	size = "1",
	...props
}: Omit<ComponentProps<typeof Text>, keyof MarginProps>) {
	return <Text {...props} size={size} color={color} />;
}

export const Root = BaseLinkPreview.Root;

const linkPreviewParts = stylex.create({
	trigger: {
		borderRadius: tokens["--radius-xxs"],
		textDecoration: "underline",
		textUnderlineOffset: "3px",
	},
	popup: {
		[popupVars.background]: tokens["--elevated"],
		[popupVars.border]: tokens["--border"],
		[popupVars.foreground]: tokens["--fg"],
		borderRadius: tokens["--radius-lg"],
		overflow: "hidden",
		backgroundColor: popupVars.background,
		boxShadow: tokens["--shadow-md"],
		color: popupVars.foreground,
		maxWidth: "min(calc(100vw - 32px), 18rem)",
	},
	content: {
		padding: tokens["--space-3"],
		gap: tokens["--space-1"],
		display: "flex",
		flexDirection: "column",
		fontSize: tokens["--font-size-2"],
		letterSpacing: tokens["--letter-spacing-2"],
		lineHeight: tokens["--line-height-2"],
	},
	title: {
		margin: 0,
		fontWeight: tokens["--font-weight-semibold"],
		letterSpacing: tokens["--letter-spacing-2"],
		lineHeight: tokens["--line-height-2"],
	},
});

export const LinkPreview = {
	Root,
	Trigger,
	Popup,
	Viewport,
	Content,
	Title,
	Description,
} as const;
