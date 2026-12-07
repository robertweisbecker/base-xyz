import { IconX } from "fyicons";
import * as stylex from "@stylexjs/stylex";
import {
	createContext,
	type ComponentProps,
	type ReactElement,
	type ReactNode,
	useContext,
	useEffect,
	useRef,
	useState,
} from "react";
import { AlertDialog, Box, Button, Dialog, ScrollArea, Toast } from "@/components";
import type { BoxProps, ButtonProps } from "@/components";
import { rootProps, type BaseStyleProps } from "@/styles/props/base";
import { tokens } from "@/theme/tokens.stylex";

export type ConfirmationDialogSize = "sm" | "md" | "lg";

export type ConfirmationDialogSuccessToast = {
	title: ReactNode;
	description?: ReactNode;
};

type DialogRootProps = Omit<
	ComponentProps<typeof Dialog.Root>,
	"children" | "disablePointerDismissal" | "modal"
>;

export type ConfirmationDialogProps = DialogRootProps & {
	/** The control that opens the dialog. Omit it when the dialog is controlled by `open`. */
	trigger?: ReactElement;
	children: ReactNode;
	size?: ConfirmationDialogSize;
	/**
	 * The operation to settle before the dialog closes and success is announced.
	 * `signal` aborts when the user chooses to stop it; pass it on so the work actually stops.
	 */
	onConfirm?: (signal: AbortSignal) => void | Promise<void>;
	/** Observes a rejected operation after failure feedback is shown; non-`Error` rejections are wrapped. */
	onConfirmError?: (error: Error) => void;
	/** Content announced after confirmation. Pass `false` to suppress feedback. */
	successToast?: ConfirmationDialogSuccessToast | false;
	/** Content announced when confirmation fails. Pass `false` to suppress feedback. */
	failureToast?: ConfirmationDialogSuccessToast | false;
};

type DialogActions = NonNullable<NonNullable<DialogRootProps["actionsRef"]>["current"]>;

const ConfirmationDialogContext = createContext<{
	confirm: () => Promise<void>;
	pending: boolean;
} | null>(null);

export function Root({
	trigger,
	children,
	size = "md",
	onConfirm,
	onConfirmError,
	successToast = {
		title: "Changes confirmed",
		description: "Your changes were saved successfully.",
	},
	failureToast = { title: "Couldn’t complete action", description: "Try again." },
	actionsRef,
	onOpenChange,
	onOpenChangeComplete,
	...props
}: ConfirmationDialogProps) {
	const [toasts] = useState(Toast.createToastManager);
	const ownActionsRef = useRef<DialogActions | null>(null);
	const actions = actionsRef ?? ownActionsRef;
	// The running operation; cleared when it settles, is stopped, or Root unmounts.
	const operation = useRef<AbortController | null>(null);
	const [pending, setPending] = useState(false);
	const [warningOpen, setWarningOpen] = useState(false);

	useEffect(
		() => () => {
			operation.current = null;
		},
		[],
	);

	function clear() {
		operation.current = null;
		setPending(false);
		setWarningOpen(false);
	}

	async function confirm() {
		if (operation.current) return;
		const controller = new AbortController();
		operation.current = controller;
		setPending(true);
		let error: Error | null = null;
		try {
			await onConfirm?.(controller.signal);
		} catch (cause) {
			error = cause instanceof Error ? cause : new Error(String(cause), { cause });
		}
		if (operation.current !== controller) return;
		clear();
		const toast = error ? failureToast : successToast;
		if (toast) toasts.add(toast);
		if (error) onConfirmError?.(error);
		else actions.current?.close();
	}

	function stop() {
		// The operation may settle while the warning is animating out.
		if (!operation.current) return;
		operation.current.abort();
		clear();
		actions.current?.close();
	}

	return (
		<Toast.Provider timeout={5000} toastManager={toasts}>
			<ConfirmationDialogContext.Provider value={{ confirm, pending }}>
				<Dialog.Root
					{...props}
					onOpenChange={(open, details) => {
						// Owner-initiated imperative closes bypass the warning.
						if (!open && operation.current && details.reason !== "imperative-action") {
							details.cancel();
							setWarningOpen(true);
							return;
						}
						onOpenChange?.(open, details);
					}}
					onOpenChangeComplete={(open) => {
						// An owner can close the dialog while the warning is showing.
						if (!open) setWarningOpen(false);
						onOpenChangeComplete?.(open);
					}}
					actionsRef={actions}
					modal
					disablePointerDismissal
				>
					{trigger ? <Dialog.Trigger render={trigger} /> : null}
					<Dialog.Popup
						scrollBehavior="inside"
						{...stylex.props(styles.popup, sizes[size])}
						showClose={false}
					>
						{children}
					</Dialog.Popup>
					<AlertDialog.Root open={warningOpen} onOpenChange={setWarningOpen}>
						<AlertDialog.Popup>
							<AlertDialog.Header>
								<AlertDialog.Title>Stop this operation?</AlertDialog.Title>
								<AlertDialog.Description>
									It’s still in progress. Any changes it already made may not be undone.
								</AlertDialog.Description>
							</AlertDialog.Header>
							<AlertDialog.Footer>
								<AlertDialog.Close render={<Button variant="neutral" />}>
									Keep waiting
								</AlertDialog.Close>
								<Button variant="error" onClick={stop}>
									Stop operation
								</Button>
							</AlertDialog.Footer>
						</AlertDialog.Popup>
					</AlertDialog.Root>
				</Dialog.Root>
			</ConfirmationDialogContext.Provider>
			<Toast.Portal>
				<Toast.Viewport>
					<ToastList />
				</Toast.Viewport>
			</Toast.Portal>
		</Toast.Provider>
	);
}

function ToastList() {
	return Toast.useToastManager().toasts.map((toast) => (
		<Toast.Root key={toast.id} toast={toast} swipeDirection={["up", "down", "left", "right"]}>
			<Toast.Content>
				<Toast.Text>
					<Toast.Title />
					<Toast.Description />
				</Toast.Text>
				<Toast.Close aria-label="Dismiss notification">
					<IconX aria-hidden size={16} />
				</Toast.Close>
			</Toast.Content>
		</Toast.Root>
	));
}

export function Header({ xstyle, ...props }: ComponentProps<typeof Dialog.Header>) {
	return <Dialog.Header xstyle={[styles.header, xstyle]} {...props} />;
}

export function Visual({ size = 10, ...props }: BoxProps & { size?: number }) {
	const extent = `calc(${size} * ${tokens["--space-1"]})`;
	return (
		<Box
			align="center"
			alignSelf="start"
			bg="surfaceSubtle"
			color="default"
			display="flex"
			height={extent}
			justify="center"
			mb={4}
			radius="sm"
			width={extent}
			{...props}
		/>
	);
}

export const Title = Dialog.Title;
export const Description = Dialog.Description;

export function Body({
	children,
	label = "Confirmation details",
	xstyle,
	...props
}: BaseStyleProps & { children: ReactNode; label?: string; className?: string }) {
	return (
		<ScrollArea
			label={label}
			size="content"
			{...props}
			xstyle={[styles.body, styles.bodyMaxHeight, xstyle]}
		>
			<div {...stylex.props(styles.bodyContent)}>{children}</div>
		</ScrollArea>
	);
}

export function Footer({ xstyle, ...props }: ComponentProps<typeof Dialog.Footer>) {
	return <Dialog.Footer xstyle={[styles.footer, xstyle]} {...props} />;
}

export function Actions(props: ComponentProps<"div"> & BaseStyleProps) {
	return <div {...rootProps(props, styles.actions)} />;
}

export function Cancel({ children, variant = "neutral", ...props }: ButtonProps) {
	return <Dialog.Close render={<Button variant={variant} {...props} />}>{children}</Dialog.Close>;
}

export function Confirm({ onClick, variant = "primary", ...props }: ButtonProps) {
	const context = useContext(ConfirmationDialogContext);
	return (
		<Button
			variant={variant}
			{...props}
			loading={context?.pending || props.loading}
			onClick={(event) => {
				onClick?.(event);
				if (!event.defaultPrevented) void context?.confirm();
			}}
		/>
	);
}

const styles = stylex.create({
	popup: { maxHeight: `calc(100dvh - ${tokens["--space-8"]})` },
	header: {
		alignItems: "stretch",
		flexShrink: 0,
		paddingBlockStart: tokens["--space-5"],
		textAlign: "start",
	},
	body: {
		flexBasis: "auto",
		flexGrow: "1",
		flexShrink: "1",
		minHeight: 0,
	},
	bodyMaxHeight: { maxHeight: "min(50dvh, 28rem)" },
	bodyContent: { padding: tokens["--space-5"] },
	footer: { flexShrink: 0, justifyContent: "space-between" },
	actions: {
		gap: tokens["--space-2"],
		alignItems: "center",
		display: "flex",
		flexBasis: "auto",
		flexGrow: "0",
		flexShrink: "0",
		marginInlineStart: "auto",
	},
});

const sizes = stylex.create({
	sm: { maxWidth: "22rem" },
	md: { maxWidth: "30rem" },
	lg: { maxWidth: "40rem" },
});

export const ConfirmationDialog = {
	Root,
	Header,
	Visual,
	Title,
	Description,
	Body,
	Footer,
	Actions,
	Cancel,
	Confirm,
} as const;
