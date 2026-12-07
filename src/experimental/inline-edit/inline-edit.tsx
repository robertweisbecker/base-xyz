/* eslint-disable react/only-export-components -- Compound component parts are intentionally grouped into the InlineEdit namespace. */
import { Button as BaseButton } from "@base-ui/react/button";
import { Input as BaseInput } from "@base-ui/react/input";
import { IconCheck, IconX } from "fyicons";
import * as stylex from "@stylexjs/stylex";
import {
	createContext,
	useContext,
	useEffect,
	useLayoutEffect,
	useRef,
	useState,
	type ComponentPropsWithRef,
	type ReactNode,
	type RefObject,
} from "react";
import { Tooltip } from "@/components";
import { IconButton, type IconButtonProps } from "@/components/button/button";
import { fieldStyles } from "@/components/field/field.stylex";
import {
	textColorStyles,
	textTabularStyles,
	textTruncationStyles,
	textWrapStyles,
	typescaleStyles,
} from "@/components/text/text.stylex";
import type {
	TypographyColor,
	TypographyFontFamily,
	TypographyFontWeight,
	TypographySize,
	TypographyWrap,
} from "@/components/text/text.types";
import { useMergedRefs } from "@/hooks/use-merged-refs";
import { rootProps, type BaseStyleProps, type RootStyleProps } from "@/styles/props/base";
import { resolveTypography, type TypographyProps } from "@/styles/props/typography.stylex";
import { focusRing } from "@/styles/recipes/focus";
import { media } from "@/styles/constants.stylex";
import { tokens } from "@/theme/tokens.stylex";

export type InlineEditChangeReason = "edit" | "confirm" | "cancel";

type Typography = {
	color?: TypographyColor;
	fontFamily?: TypographyFontFamily;
	fontWeight?: TypographyFontWeight;
	size?: TypographySize;
	tabular?: boolean;
	textAlign?: TypographyProps["textAlign"];
	truncate?: boolean;
	wrap?: TypographyWrap;
};

export type InlineEditRootProps = Omit<
	ComponentPropsWithRef<"span">,
	"children" | "color" | "onBlur" | "onKeyDown" | keyof RootStyleProps | keyof Typography
> &
	RootStyleProps &
	Typography & {
		children: ReactNode;
		defaultEditing?: boolean;
		disabled?: boolean;
		editing?: boolean;
		confirmOnBlur?: boolean;
		confirmOnEnter?: boolean;
		onConfirm?: () => void | Promise<void>;
		/** Receives the rejection; non-Error values are wrapped in an `Error`. */
		onConfirmError?: (error: Error) => void;
		onEditingChange?: (editing: boolean, details: { reason: InlineEditChangeReason }) => void;
	};

type StyleProps = BaseStyleProps & { className?: string };
type InlineEditValueProps = Omit<
	BaseButton.Props,
	"aria-label" | "children" | "className" | "nativeButton" | "render" | "style" | "type"
> &
	StyleProps & { children: ReactNode; label: string };
type InlineEditInputProps = Omit<BaseInput.Props, "className" | "style"> & StyleProps;
type InlineEditActionsProps = Omit<ComponentPropsWithRef<"span">, "className" | "style"> &
	StyleProps;
type InlineEditButtonProps = Omit<IconButtonProps, "icon" | "loading" | "shape" | "label">;

type InlineEditContextValue = {
	disabled: boolean;
	editing: boolean;
	pending: boolean;
	inputRef: RefObject<HTMLInputElement | null>;
	valueRef: RefObject<HTMLButtonElement | null>;
	cancel: () => void;
	confirm: (restoreFocus?: boolean) => Promise<void>;
	startEditing: () => void;
	truncate: boolean;
	wrap: TypographyWrap | undefined;
};

const InlineEditContext = createContext<InlineEditContextValue | null>(null);

function useInlineEdit() {
	const context = useContext(InlineEditContext);
	if (!context) throw new Error("InlineEdit parts must be rendered within InlineEdit.Root.");
	return context;
}

function InlineEditRoot({
	children,
	color,
	confirmOnBlur = true,
	confirmOnEnter = false,
	defaultEditing = false,
	disabled = false,
	editing: controlledEditing,
	fontFamily,
	fontWeight,
	onConfirm,
	onConfirmError,
	onEditingChange,
	size,
	tabular = false,
	textAlign,
	truncate = false,
	wrap,
	...props
}: InlineEditRootProps) {
	const [uncontrolledEditing, setUncontrolledEditing] = useState(defaultEditing);
	const [pending, setPending] = useState(false);
	// The control mode is fixed for the component lifetime, even if `editing` is added or removed later.
	const [controlled] = useState(controlledEditing !== undefined);
	const editing = controlled ? (controlledEditing ?? false) : uncontrolledEditing;
	const inputRef = useRef<HTMLInputElement>(null);
	const valueRef = useRef<HTMLButtonElement>(null);
	const mounted = useRef(false);
	const pendingRef = useRef(false);
	const restoreFocus = useRef(false);
	const wasEditing = useRef(false);
	// Async confirmation settles against the latest props, not the ones captured when it started.
	const latest = useRef({ disabled, editing, onConfirm, onConfirmError, onEditingChange });
	useLayoutEffect(() => {
		latest.current = { disabled, editing, onConfirm, onConfirmError, onEditingChange };
	});

	useEffect(() => {
		mounted.current = true;
		return () => {
			mounted.current = false;
		};
	}, []);

	useEffect(() => {
		if (editing && !wasEditing.current) {
			restoreFocus.current = true;
			inputRef.current?.focus();
		}
		if (!editing && wasEditing.current && restoreFocus.current) valueRef.current?.focus();
		wasEditing.current = editing;
	}, [editing]);

	const blocked = () => latest.current.disabled || pendingRef.current;
	function request(next: boolean, reason: InlineEditChangeReason, focus: boolean) {
		restoreFocus.current = focus;
		if (latest.current.editing === next) return;
		if (!controlled) setUncontrolledEditing(next);
		latest.current.onEditingChange?.(next, { reason });
	}
	function startEditing() {
		if (!blocked()) request(true, "edit", false);
	}
	function cancel() {
		if (latest.current.editing && !blocked()) request(false, "cancel", true);
	}
	async function confirm(restore = true) {
		if (!latest.current.editing || blocked() || inputRef.current?.reportValidity() === false)
			return;
		pendingRef.current = true;
		setPending(true);
		try {
			await latest.current.onConfirm?.();
			if (mounted.current) request(false, "confirm", restore);
		} catch (error) {
			if (mounted.current) {
				latest.current.onConfirmError?.(error instanceof Error ? error : new Error(String(error)));
				if (mounted.current) queueMicrotask(() => inputRef.current?.focus());
			}
		} finally {
			pendingRef.current = false;
			if (mounted.current) setPending(false);
		}
	}

	return (
		<InlineEditContext
			value={{
				cancel,
				confirm,
				disabled,
				editing,
				inputRef,
				pending,
				startEditing,
				truncate,
				valueRef,
				wrap,
			}}
		>
			<span
				{...rootProps(
					props,
					inlineEditStyles.root,
					editing ? inlineEditStyles.rootEditing : inlineEditStyles.rootIdle,
					editing && focusRing.within,
					color !== undefined && textColorStyles[color],
					size !== undefined && typescaleStyles[size],
					tabular && textTabularStyles.tabular,
					...resolveTypography({ fontFamily, fontWeight, textAlign }),
				)}
				aria-busy={pending || undefined}
				data-disabled={disabled ? "" : undefined}
				data-editing={editing ? "" : undefined}
				data-pending={pending ? "" : undefined}
				onBlur={(event) => {
					if (event.defaultPrevented || !confirmOnBlur || !editing || pending) return;
					const root = event.currentTarget;
					if (event.relatedTarget instanceof Node && root.contains(event.relatedTarget)) return;
					queueMicrotask(() => {
						if (mounted.current && !root.contains(document.activeElement)) void confirm(false);
					});
				}}
				onKeyDown={(event) => {
					if (
						event.defaultPrevented ||
						!editing ||
						disabled ||
						pending ||
						event.repeat ||
						event.nativeEvent.isComposing
					) {
						return;
					}
					if (event.key === "Escape") {
						event.preventDefault();
						cancel();
					} else if (
						confirmOnEnter &&
						event.key === "Enter" &&
						event.target === inputRef.current &&
						!(event.altKey || event.ctrlKey || event.metaKey || event.shiftKey)
					) {
						event.preventDefault();
						void confirm();
					}
				}}
			>
				{children}
			</span>
		</InlineEditContext>
	);
}

function InlineEditValue({ ref, disabled, label, onClick, ...props }: InlineEditValueProps) {
	const context = useInlineEdit();
	const composedRef = useMergedRefs(ref, context.valueRef);
	if (context.editing) return null;
	const isDisabled = context.disabled || disabled;
	return (
		<BaseButton
			ref={composedRef}
			{...rootProps(
				props,
				inlineEditStyles.value,
				!isDisabled && inlineEditStyles.valueEnabled,
				context.wrap !== undefined && textWrapStyles[context.wrap],
				context.truncate && textTruncationStyles.truncate,
				focusRing.offset,
			)}
			disabled={isDisabled}
			aria-label={label}
			nativeButton
			type="button"
			onClick={(event) => {
				onClick?.(event);
				if (!event.defaultPrevented) context.startEditing();
			}}
		/>
	);
}

function InlineEditInput({
	ref,
	disabled,
	readOnly,
	tabIndex,
	onInvalid,
	...props
}: InlineEditInputProps) {
	const context = useInlineEdit();
	return (
		<BaseInput
			ref={useMergedRefs(ref, context.inputRef)}
			{...rootProps(
				props,
				fieldStyles.inputUnstyled,
				inlineEditStyles.input,
				!context.editing && inlineEditStyles.inputIdle,
			)}
			disabled={context.disabled || disabled}
			readOnly={context.pending || readOnly}
			tabIndex={context.editing ? tabIndex : -1}
			aria-hidden={context.editing ? undefined : true}
			aria-busy={context.pending || undefined}
			data-pending={context.pending ? "" : undefined}
			onInvalid={(event) => {
				if (!context.editing) context.startEditing();
				onInvalid?.(event);
			}}
		/>
	);
}

function InlineEditActions(props: InlineEditActionsProps) {
	const context = useInlineEdit();
	if (!context.editing) return null;
	return (
		<Tooltip.Provider>
			<span {...rootProps(props, inlineEditStyles.actions)} />
		</Tooltip.Provider>
	);
}

function InlineEditConfirm({
	onClick,
	size = "xs",
	variant = "ghost",
	...props
}: InlineEditButtonProps) {
	const context = useInlineEdit();
	return (
		<IconButton
			{...props}
			type="button"
			icon={<IconCheck />}
			label="Save"
			loading={context.pending}
			disabled={context.disabled || props.disabled}
			size={size}
			shape="square"
			variant={variant}
			onClick={(event) => {
				onClick?.(event);
				if (!event.defaultPrevented) void context.confirm();
			}}
		/>
	);
}

function InlineEditCancel({
	onClick,
	size = "xs",
	variant = "ghost",
	...props
}: InlineEditButtonProps) {
	const context = useInlineEdit();
	return (
		<IconButton
			{...props}
			type="button"
			icon={<IconX size="1em" aria-hidden />}
			label="Cancel"
			disabled={context.disabled || context.pending || props.disabled}
			size={size}
			shape="square"
			variant={variant}
			onClick={(event) => {
				onClick?.(event);
				if (!event.defaultPrevented) context.cancel();
			}}
		/>
	);
}

export const InlineEdit = {
	Actions: InlineEditActions,
	Cancel: InlineEditCancel,
	Confirm: InlineEditConfirm,
	Input: InlineEditInput,
	Root: InlineEditRoot,
	Value: InlineEditValue,
} as const;

const inlineEditStyles = stylex.create({
	root: {
		font: "inherit",
		boxSizing: "border-box",
		color: "inherit",
		letterSpacing: "inherit",
		textTransform: "inherit",
		verticalAlign: "baseline",
		minWidth: 0,
	},
	rootIdle: {
		display: "inline",
	},
	rootEditing: {
		borderColor: tokens["--border-input"],
		borderRadius: tokens["--radius-sm"],
		borderStyle: "solid",
		borderWidth: "1px",
		marginBlock: `calc((${tokens["--space-0-5"]} + 1px) * -1)`,
		paddingBlock: tokens["--space-0-5"],
		paddingInline: tokens["--space-1-5"],
		alignItems: "center",
		backgroundColor: tokens["--surface"],
		columnGap: tokens["--space-1"],
		display: "inline-flex",
		marginInlineStart: `calc((${tokens["--space-1-5"]} + 1px) * -1)`,
		paddingInlineEnd: `calc(${tokens["--space-0-5"]} + 1px)`,
	},
	value: {
		font: "inherit",
		margin: 0,
		borderColor: "transparent",
		borderRadius: ".25em",
		borderStyle: "solid",
		borderWidth: 0,
		marginBlock: `calc(${tokens["--space-0-5"]} * -1)`,
		marginInline: `calc(${tokens["--space-1"]} * -1)`,
		paddingBlock: tokens["--space-0-5"],
		paddingInline: tokens["--space-1"],
		appearance: "none",
		backgroundColor: "transparent",
		boxSizing: "border-box",
		color: "inherit",
		cursor: {
			"[data-disabled]": "not-allowed",
			default: "text",
		},
		display: "inline",
		fontVariantNumeric: "inherit",
		letterSpacing: "inherit",
		lineHeight: "inherit",
		opacity: {
			"[data-disabled]": 0.5,
			default: 1,
		},
		textAlign: "inherit",
		textTransform: "inherit",
		transform: "none",
		userSelect: "text",
		verticalAlign: "baseline",
		whiteSpace: "inherit",
		minHeight: 0,
	},
	valueEnabled: {
		backgroundColor: {
			default: null,
			":hover": {
				[media.canHover]: tokens["--surface-subtle-hover"],
			},
		},
	},
	input: {
		fieldSizing: "content",
		font: "inherit",
		padding: 0,
		borderWidth: 0,
		appearance: "none",
		backgroundColor: "transparent",
		boxSizing: "border-box",
		color: "inherit",
		flexGrow: 1,
		fontVariantNumeric: "inherit",
		letterSpacing: "inherit",
		lineHeight: "inherit",
		textAlign: "inherit",
		textTransform: "inherit",
		minWidth: "8ch",
	},
	inputIdle: {
		margin: "-1px",
		overflow: "hidden",
		clip: "rect(0 0 0 0)",
		clipPath: "inset(50%)",
		position: "absolute",
		whiteSpace: "nowrap",
		height: "1px",
		width: "1px",
	},
	actions: {
		alignItems: "center",
		columnGap: tokens["--space-0-5"],
		display: "inline-flex",
		flexShrink: 0,
	},
});
