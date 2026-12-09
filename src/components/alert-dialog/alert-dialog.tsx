import { AlertDialog as BaseAlertDialog } from "@base-ui/react/alert-dialog";
import * as stylex from "@stylexjs/stylex";
import type { ComponentProps } from "react";
import {
	alertBackdropStyles,
	alertViewportStyles,
	modalPopupStyles,
	modalTextStyles,
} from "@/components/dialog/dialog.stylex";
import { rootProps, type BaseStyleProps } from "@/styles/props/base";
import { tokens } from "@/theme/tokens.stylex";

type Styled<T> = Omit<T, "className" | "style"> & BaseStyleProps & { className?: string };

export type AlertDialogBackdropProps = Styled<BaseAlertDialog.Backdrop.Props>;
export type AlertDialogViewportProps = Styled<BaseAlertDialog.Viewport.Props>;
export type AlertDialogPopupProps = Styled<BaseAlertDialog.Popup.Props> & {
	backdropProps?: AlertDialogBackdropProps | false;
	portalProps?: Omit<BaseAlertDialog.Portal.Props, "children">;
	viewportProps?: AlertDialogViewportProps;
};

export function Popup({
	backdropProps = {},
	portalProps,
	viewportProps = {},
	...props
}: AlertDialogPopupProps) {
	return (
		<BaseAlertDialog.Portal {...portalProps}>
			{backdropProps === false ? null : (
				<BaseAlertDialog.Backdrop {...rootProps(backdropProps, alertBackdropStyles)} />
			)}
			<BaseAlertDialog.Viewport {...rootProps(viewportProps, alertViewportStyles)}>
				<BaseAlertDialog.Popup {...rootProps(props, modalPopupStyles, parts.popup)} />
			</BaseAlertDialog.Viewport>
		</BaseAlertDialog.Portal>
	);
}

export function Title(props: Styled<BaseAlertDialog.Title.Props>) {
	return <BaseAlertDialog.Title {...rootProps(props, modalTextStyles.title, parts.title)} />;
}

export function Description(props: Styled<BaseAlertDialog.Description.Props>) {
	return <BaseAlertDialog.Description {...rootProps(props, modalTextStyles.description)} />;
}

export function Header(props: Styled<ComponentProps<"div">>) {
	return <div {...rootProps(props, parts.header)} />;
}

export function Footer(props: Styled<ComponentProps<"div">>) {
	return <div {...rootProps(props, modalTextStyles.footer, parts.footer)} />;
}

export const Root = BaseAlertDialog.Root;
export const Trigger = BaseAlertDialog.Trigger;
export const Close = BaseAlertDialog.Close;

const parts = stylex.create({
	popup: { maxWidth: "22rem" },
	header: {
		padding: tokens["--space-6"],
		gap: tokens["--space-2"],
		display: "flex",
		flexDirection: "column",
	},
	title: {
		fontSize: tokens["--font-size-3"],
		letterSpacing: tokens["--letter-spacing-3"],
		lineHeight: tokens["--line-height-3"],
	},
	footer: {
		gap: tokens["--space-2"],
		paddingInline: tokens["--space-4"],
		paddingBlockEnd: tokens["--space-4"],
	},
});

export const AlertDialog = {
	Root,
	Trigger,
	Close,
	Popup,
	Title,
	Description,
	Header,
	Footer,
} as const;
