import { Form } from "@base-ui/react/form";
import { IconArrowUp, IconPlus, IconStopFill } from "fyicons";
import * as stylex from "@stylexjs/stylex";
import {
	createContext,
	type ComponentProps,
	type KeyboardEvent,
	type ReactNode,
	type RefObject,
	useContext,
	useRef,
	useState,
	useSyncExternalStore,
} from "react";
import { Button, IconButton, InputGroup, Kbd, Menu } from "@/components";
import type { ButtonProps } from "@/components";
import { useMergedRefs } from "@/hooks/use-merged-refs";
import { useScrollFade } from "@/hooks/use-scroll-fade";
import { mergeStyle, rootProps, type BaseStyleProps } from "@/styles/props/base";
import { attrJoin } from "@/utils/attr-join";
import { styledPart, type PartProps } from "../styled-part";
import { useComposerLayout } from "./use-composer-layout";

import { composerMarker, promptComposerStyles as parts } from "./prompt-composer.stylex";

const PromptComposerContext = createContext<{
	layout: "adaptive" | "stacked";
	canSubmit: boolean;
	disabled: boolean;
	surfaceRef: RefObject<HTMLDivElement | null>;
	value: string;
	updateValue: (value: string) => void;
	submit: () => void;
} | null>(null);

function usePromptComposer(part: string) {
	const context = useContext(PromptComposerContext);
	if (!context) throw new Error(`PromptComposer.${part} must be used inside PromptComposer.Root.`);
	return context;
}

export type PromptComposerRootProps = Omit<
	ComponentProps<typeof Form>,
	"className" | "style" | "onSubmit" | "onFormSubmit"
> &
	BaseStyleProps & {
		className?: string;
		/** Controls share the input row when the draft fits. Defaults to adaptive. */
		layout?: "adaptive" | "stacked";
		value?: string;
		defaultValue?: string;
		onValueChange?: (value: string) => void;
		onSubmit: (value: string) => void;
		disabled?: boolean;
		submitting?: boolean;
		clearOnSubmit?: boolean;
	};

export function Root({
	layout = "adaptive",
	value,
	defaultValue = "",
	onValueChange,
	onSubmit,
	disabled = false,
	submitting = false,
	clearOnSubmit = true,
	...props
}: PromptComposerRootProps) {
	const [uncontrolledValue, setUncontrolledValue] = useState(defaultValue);
	const surfaceRef = useRef<HTMLDivElement | null>(null);
	const currentValue = value ?? uncontrolledValue;
	const canSubmit = currentValue.trim().length > 0 && !disabled && !submitting;

	function updateValue(nextValue: string) {
		if (value === undefined) setUncontrolledValue(nextValue);
		onValueChange?.(nextValue);
	}

	function submit() {
		if (!canSubmit) return;
		onSubmit(currentValue.trim());
		if (clearOnSubmit) updateValue("");
	}

	return (
		<PromptComposerContext.Provider
			value={{ layout, canSubmit, disabled, surfaceRef, value: currentValue, updateValue, submit }}
		>
			<Form onFormSubmit={submit} {...rootProps(props, parts.root)} />
		</PromptComposerContext.Provider>
	);
}

export function Surface({
	ref: forwardedRef,
	variant = "elevated",
	className,
	style,
	xstyle,
	...props
}: ComponentProps<typeof InputGroup.Root>) {
	const { surfaceRef, layout, value } = usePromptComposer("Surface");
	const compact = useComposerLayout(surfaceRef, layout, value);
	const marker = stylex.props(composerMarker);
	const mergedRef = useMergedRefs(forwardedRef, surfaceRef);

	return (
		<InputGroup.Root
			ref={mergedRef}
			size="lg"
			variant={variant}
			{...props}
			data-compact={compact ? "" : undefined}
			className={attrJoin(marker.className, className)}
			style={mergeStyle(marker.style, style)}
			xstyle={[parts.inputGroup, compact && parts.compact, xstyle]}
		/>
	);
}

export function Input({
	"aria-label": ariaLabel = "Message",
	placeholder = "Ask anything…",
	rows = 1,
	minRows,
	maxRows,
	className,
	style,
	xstyle,
	onChange,
	onKeyDown,
	ref,
	...props
}: Omit<ComponentProps<typeof InputGroup.Textarea>, "value" | "defaultValue" | "disabled">) {
	const context = usePromptComposer("Input");
	const resolvedMinRows = minRows ?? rows;
	const desktop = useSyncExternalStore(subscribeDesktop, isDesktop, () => false);
	const scrollFade = useScrollFade({ axis: "y", contentKey: context.value });
	const mergedRef = useMergedRefs(ref, scrollFade.ref);

	function handleKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
		onKeyDown?.(event);
		if (
			!event.defaultPrevented &&
			event.key === "Enter" &&
			!event.shiftKey &&
			!event.nativeEvent.isComposing
		) {
			event.preventDefault();
			context.submit();
		}
	}

	return (
		<InputGroup.Textarea
			aria-label={ariaLabel}
			className={attrJoin(scrollFade.className, className)}
			disabled={context.disabled}
			onChange={(event) => {
				onChange?.(event);
				if (!event.defaultPrevented) context.updateValue(event.currentTarget.value);
			}}
			onKeyDown={handleKeyDown}
			placeholder={placeholder}
			ref={mergedRef}
			rows={rows}
			minRows={resolvedMinRows}
			maxRows={maxRows ?? (desktop ? 12 : 6)}
			style={style}
			value={context.value}
			{...props}
			xstyle={[parts.input, xstyle]}
		/>
	);
}

export const Header = InputGroup.Header;

export function Footer({ xstyle, ...props }: ComponentProps<typeof InputGroup.Footer>) {
	return <InputGroup.Footer {...props} xstyle={[parts.footer, xstyle]} />;
}

export function Options(props: PartProps<"div">) {
	return <div {...rootProps(props, parts.options)} data-composer-options="" />;
}

export function Actions({ xstyle, ...props }: ComponentProps<typeof InputGroup.Actions>) {
	return (
		<InputGroup.Actions {...props} data-composer-actions="" xstyle={[parts.actions, xstyle]} />
	);
}

/** An icon button labeled by `aria-label`, or a text button when it has children. */
function ComposerButton({
	children,
	icon,
	iconShape,
	"aria-label": label,
	shape,
	...props
}: ButtonProps & { icon: ReactNode; iconShape: "circle" | "square"; "aria-label": string }) {
	if (children == null)
		return <IconButton {...props} icon={icon} label={label} shape={iconShape} />;
	return (
		<Button aria-label={label} shape={shape} {...props}>
			{children}
		</Button>
	);
}

export function Submit({
	"aria-label": ariaLabel = "Send message",
	disabled,
	shape = "circle",
	size = "md",
	type = "submit",
	variant,
	...props
}: ButtonProps) {
	const { canSubmit } = usePromptComposer("Submit");
	return (
		<ComposerButton
			aria-label={ariaLabel}
			icon={<IconArrowUp size="1em" aria-hidden />}
			iconShape={shape === "circle" ? "circle" : "square"}
			shape={shape}
			disabled={disabled ?? !canSubmit}
			size={size}
			type={type}
			variant={variant ?? (canSubmit ? "primary" : "neutral")}
			{...props}
		/>
	);
}

export function Stop({
	"aria-label": ariaLabel = "Stop generating",
	shape = "circle",
	size = "md",
	type = "button",
	...props
}: ButtonProps) {
	return (
		<ComposerButton
			aria-label={ariaLabel}
			icon={<IconStopFill size="1em" aria-hidden />}
			iconShape={shape === "square" ? "square" : "circle"}
			shape={shape}
			size={size}
			type={type}
			{...props}
			// The icon form is always primary; text children may choose another variant.
			variant={props.children == null ? "primary" : (props.variant ?? "primary")}
		/>
	);
}

export function AddTrigger({ children, render, ...props }: ComponentProps<typeof Menu.Trigger>) {
	const { disabled } = usePromptComposer("AddTrigger");
	return (
		<Menu.Trigger
			render={
				render ?? (
					<IconButton
						disabled={disabled}
						icon={<IconPlus size="1em" aria-hidden />}
						label="Add files and more"
						tooltip={
							<>
								Add files and more
								<Kbd size="sm" ms={1}>
									@
								</Kbd>
							</>
						}
						shape="circle"
						variant="ghost"
						size="md"
					/>
				)
			}
			{...props}
		>
			{children}
		</Menu.Trigger>
	);
}

export function AddPopup({ positionerProps, xstyle, ...props }: ComponentProps<typeof Menu.Popup>) {
	const { surfaceRef } = usePromptComposer("AddPopup");
	return (
		<Menu.Popup
			positionerProps={{
				align: "start",
				anchor: surfaceRef,
				side: "top",
				...positionerProps,
			}}
			xstyle={[parts.addMenu, xstyle]}
			{...props}
		/>
	);
}

export const AddItemContent = styledPart("span", parts.addMenuCopy);
export const AddItemDescription = styledPart("span", parts.addMenuDescription);

function isDesktop() {
	return window.matchMedia("(min-width: 48rem)").matches;
}

function subscribeDesktop(onChange: () => void) {
	const query = window.matchMedia("(min-width: 48rem)");
	query.addEventListener("change", onChange);
	return () => query.removeEventListener("change", onChange);
}

export const PromptComposer = {
	Root,
	Surface,
	Input,
	Header,
	Footer,
	Options,
	Actions,
	Submit,
	Stop,
	AddTrigger,
	AddPopup,
	AddItemContent,
	AddItemDescription,
} as const;
