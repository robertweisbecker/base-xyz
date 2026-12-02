import { IconEye, IconEyeClosed } from "fyicons";
import * as stylex from "@stylexjs/stylex";
import {
	createContext,
	type ComponentProps,
	useCallback,
	useContext,
	useEffect,
	useEffectEvent,
	useMemo,
	useRef,
	useState,
} from "react";
import {
	Field,
	InputGroup,
	Label as FieldLabel,
	Meter as MeterPrimitive,
	Toggle,
} from "@/components";
import type {
	FieldDescriptionProps,
	FieldErrorProps,
	FieldRootProps,
	LabelProps,
	ToggleIconButtonProps,
} from "@/components";
import { useMergedRefs } from "@/hooks/use-merged-refs";
import { iconSwapTransition } from "@/styles/recipes/transitions";
import { tokens } from "@/theme/tokens.stylex";

type PasswordFieldContextValue = {
	/** Current value. Mirrors the DOM when uncontrolled. */
	value: string;
	/** Undefined when controlled. */
	defaultValue: string | undefined;
	visible: boolean;
	syncUncontrolledValue: (value: string) => void;
	setValue: (value: string) => void;
	setVisible: (visible: boolean) => void;
};

const PasswordFieldContext = createContext<PasswordFieldContextValue | null>(null);

export type PasswordFieldRootProps = FieldRootProps & {
	value?: string;
	defaultValue?: string;
	onValueChange?: (value: string) => void;
	visible?: boolean;
	defaultVisible?: boolean;
	onVisibleChange?: (visible: boolean) => void;
};
export type PasswordFieldLabelProps = Omit<LabelProps, "variant">;
export type PasswordFieldControlProps = ComponentProps<typeof InputGroup.Root>;
export type PasswordFieldInputProps = Omit<
	ComponentProps<typeof InputGroup.Input>,
	"defaultValue" | "type" | "value"
>;
export type PasswordFieldActionsProps = ComponentProps<typeof InputGroup.Actions>;
export type PasswordFieldVisibilityToggleProps = Omit<
	ToggleIconButtonProps,
	"icon" | "label" | "pressed" | "onPressedChange"
> & {
	icon?: ToggleIconButtonProps["icon"];
	label?: string;
};
export type PasswordFieldDescriptionProps = FieldDescriptionProps;
export type PasswordFieldErrorProps = FieldErrorProps;
export type PasswordFieldMeterProps = Omit<
	ComponentProps<typeof MeterPrimitive.Root>,
	"children" | "color" | "max" | "min" | "value"
> & {
	requirements: readonly [RegExp, ...RegExp[]];
	label?: string;
	getStrengthLabel?: (score: number, maximum: number) => string;
};

export function Root({
	value,
	defaultValue = "",
	onValueChange,
	visible,
	defaultVisible = false,
	onVisibleChange,
	...props
}: PasswordFieldRootProps) {
	const [uncontrolledValue, setUncontrolledValue] = useState(defaultValue);
	const [uncontrolledVisible, setUncontrolledVisible] = useState(defaultVisible);
	const isValueControlled = value !== undefined;
	const currentValue = isValueControlled ? value : uncontrolledValue;
	const isControlled = visible !== undefined;
	const currentVisible = isControlled ? visible : uncontrolledVisible;

	const setValue = useCallback(
		(nextValue: string) => {
			if (!isValueControlled) {
				setUncontrolledValue(nextValue);
			}
			onValueChange?.(nextValue);
		},
		[isValueControlled, onValueChange],
	);

	const setVisible = useCallback(
		(nextVisible: boolean) => {
			if (!isControlled) {
				setUncontrolledVisible(nextVisible);
			}
			onVisibleChange?.(nextVisible);
		},
		[isControlled, onVisibleChange],
	);

	const contextValue = useMemo(
		() => ({
			value: currentValue,
			defaultValue: isValueControlled ? undefined : defaultValue,
			visible: currentVisible,
			syncUncontrolledValue: setUncontrolledValue,
			setValue,
			setVisible,
		}),
		[currentValue, currentVisible, defaultValue, isValueControlled, setValue, setVisible],
	);

	return (
		<PasswordFieldContext.Provider value={contextValue}>
			<Field.Root {...props} />
		</PasswordFieldContext.Provider>
	);
}

export function Label(props: PasswordFieldLabelProps) {
	return <FieldLabel {...props} />;
}

export function Control({ className, ...props }: PasswordFieldControlProps) {
	return <InputGroup.Root className={className} {...props} />;
}

export function Input({ onChange, ref, ...props }: PasswordFieldInputProps) {
	const { value, defaultValue, visible, syncUncontrolledValue, setValue } =
		usePasswordFieldContext("Input");
	const isUncontrolled = defaultValue !== undefined;
	const inputRef = useRef<HTMLInputElement>(null);
	/** True while the text is a default that `syncValue` assigned, which the browser counts as edited. */
	const isDefaultTextRef = useRef(false);
	const mergedRef = useMergedRefs(ref, inputRef);

	const syncValue = useEffectEvent(() => {
		const input = inputRef.current;
		if (!input) return;
		// The browser applies a changed default only to inputs it considers unedited.
		if (isDefaultTextRef.current && input.value === value) input.value = input.defaultValue;
		if (input.value === value) return;

		const nextValue = input.value;
		// Native resets bypass React's value tracking; without reassigning, React would drop the
		// change event when the next edit produces the same text as before the reset.
		input.value = nextValue;
		isDefaultTextRef.current = nextValue === input.defaultValue;
		syncUncontrolledValue(nextValue);
	});

	useEffect(() => {
		const input = inputRef.current;
		if (defaultValue === undefined || !input) return;

		// A changed default also updates an unedited input.
		syncValue();

		// Reset is cancelable and fires before values change, so read the outcome in the next task.
		const handleReset = (event: Event) => {
			if (event.target === input.form) setTimeout(syncValue);
		};
		// Capture at the root: the form may mount later, be external, or stop propagation.
		const root = input.getRootNode();
		root.addEventListener("reset", handleReset, true);
		return () => root.removeEventListener("reset", handleReset, true);
	}, [defaultValue]);

	return (
		<InputGroup.Input
			ref={mergedRef}
			autoCapitalize="none"
			onChange={(event) => {
				onChange?.(event);
				isDefaultTextRef.current = false;
				const nextValue = event.currentTarget.value;
				// preventDefault skips onValueChange; uncontrolled text stays, so the Meter follows it.
				if (!event.defaultPrevented) setValue(nextValue);
				else if (isUncontrolled) syncUncontrolledValue(nextValue);
			}}
			spellCheck={false}
			type={visible ? "text" : "password"}
			{...(isUncontrolled ? { defaultValue } : { value })}
			{...props}
		/>
	);
}

export const Actions = InputGroup.Actions;

export function VisibilityToggle({
	icon,
	label,
	shape = "square",
	size = "xs",
	variant = "plain",
	...props
}: PasswordFieldVisibilityToggleProps) {
	const { visible, setVisible } = usePasswordFieldContext("VisibilityToggle");

	return (
		<Toggle
			{...props}
			icon={
				icon ?? (
					<span aria-hidden {...stylex.props(iconSwapTransition.slot)}>
						<IconEyeClosed
							size="1em"
							aria-hidden
							{...stylex.props(
								iconSwapTransition.icon,
								visible ? iconSwapTransition.hidden : iconSwapTransition.visible,
							)}
						/>

						<IconEye
							size="1em"
							aria-hidden
							{...stylex.props(
								iconSwapTransition.icon,
								iconSwapTransition.to,
								visible ? iconSwapTransition.visible : iconSwapTransition.hidden,
							)}
						/>
					</span>
				)
			}
			label={label ?? (visible ? "Hide password" : "Show password")}
			pressed={visible}
			onPressedChange={setVisible}
			shape={shape}
			size={size}
			variant={variant}
		/>
	);
}

export const Description = Field.Description;

export function Error({ match = true, ...props }: PasswordFieldErrorProps) {
	return <Field.Error match={match} {...props} />;
}

export function Meter({
	requirements,
	label = "Strength",
	getStrengthLabel = getDefaultStrengthLabel,
	"aria-valuetext": ariaValueText,
	style,
	xstyle,
	...props
}: PasswordFieldMeterProps) {
	const { value } = usePasswordFieldContext("Meter");
	const score = requirements.reduce(
		(total, requirement) => total + Number(testRequirement(requirement, value)),
		0,
	);
	const maximum = requirements.length;
	const strengthLabel = getStrengthLabel(score, maximum);
	const tone =
		score === 0
			? "neutral"
			: score === maximum
				? "strong"
				: score <= maximum / 2
					? "weak"
					: "medium";

	return (
		<MeterPrimitive.Root
			aria-valuetext={ariaValueText ?? strengthLabel}
			color={meterToneColors[tone]}
			max={maximum}
			min={0}
			value={score}
			{...props}
			style={style}
			xstyle={[parts.meter, xstyle]}
		>
			<MeterPrimitive.Track>
				<MeterPrimitive.Indicator />
			</MeterPrimitive.Track>
			<MeterPrimitive.Label>{label}</MeterPrimitive.Label>
			<MeterPrimitive.Value>{() => strengthLabel}</MeterPrimitive.Value>
		</MeterPrimitive.Root>
	);
}

function testRequirement(requirement: RegExp, value: string) {
	return new RegExp(requirement.source, requirement.flags).test(value);
}

function getDefaultStrengthLabel(score: number, maximum: number) {
	if (score === 0) return "";
	if (score === maximum) return "Strong";
	if (score <= maximum / 2) return "Weak";
	return "Medium";
}

function usePasswordFieldContext(part: string) {
	const context = useContext(PasswordFieldContext);
	if (!context) {
		throw new globalThis.Error(`PasswordField.${part} must be used inside PasswordField.Root.`);
	}
	return context;
}

const meterToneColors = {
	neutral: tokens["--fill-neutral"],
	weak: tokens["--fill-error"],
	medium: tokens["--fill-warning"],
	strong: tokens["--fill-success"],
} as const;

const parts = stylex.create({
	meter: {
		marginBlockStart: tokens["--space-2"],
	},
});

export const PasswordField = {
	Root,
	Label,
	Control,
	Input,
	Actions,
	VisibilityToggle,
	Description,
	Error,
	Meter,
} as const;
