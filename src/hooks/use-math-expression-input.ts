import {
	useLayoutEffect,
	useRef,
	useState,
	type ChangeEvent,
	type FocusEvent,
	type KeyboardEvent,
} from "react";
import { evaluateMathExpression } from "@/utils/evaluate-math-expression";

type MathExpressionCommitEvent = FocusEvent<HTMLInputElement> | KeyboardEvent<HTMLInputElement>;

export type UseMathExpressionInputOptions = {
	/** Controlled committed value. `null` means intentionally empty. */
	value?: number | null;
	defaultValue?: number | null;
	min?: number;
	max?: number;
	required?: boolean;
	disabled?: boolean;
	readOnly?: boolean;
	/** Mobile keyboard hint. Defaults to `decimal` for numeric entry; use `text` when operators should stay on the primary keyboard. */
	inputMode?: "decimal" | "numeric" | "text";
	/** Error shown when the draft cannot be evaluated. */
	invalidExpressionMessage?: string;
	/** Error shown when the draft is empty but a value is required. */
	requiredMessage?: string;
	/** Called once per user-initiated commit whose numeric result differs from the current value. */
	onValueCommitted?: (
		value: number | null,
		details: { expression: string; event: MathExpressionCommitEvent },
	) => void;
};

function clampCommitted(value: number | null, min = -Infinity, max = Infinity): number | null {
	return value === null ? null : Math.min(Math.max(value, min), max);
}

function setInputValidity(input: EventTarget | null | undefined, message: string) {
	if (input instanceof HTMLInputElement) input.setCustomValidity(message);
}

/** Strip binary floating point noise (0.1 + 0.2 → 0.3) and normalize -0. Integers keep full precision. */
function stripFloatNoise(value: number): number {
	if (Object.is(value, -0)) return 0;
	if (Number.isInteger(value)) return value;
	const rounded = Number.parseFloat(value.toPrecision(12));
	return rounded === 0 ? 0 : rounded;
}

/**
 * Draft/commit behavior for a text input that accepts math expressions.
 * The raw expression stays visible while editing; blur or Enter evaluates
 * and replaces it with the result. Enter on a dirty draft is prevented so
 * a surrounding form cannot submit a stale value; a second Enter submits.
 */
export function useMathExpressionInput({
	value,
	defaultValue = null,
	min,
	max,
	required = false,
	disabled = false,
	readOnly = false,
	inputMode = "decimal",
	invalidExpressionMessage = "Enter a valid math expression",
	requiredMessage = "Enter a value",
	onValueCommitted,
}: UseMathExpressionInputOptions) {
	const isControlled = value !== undefined;
	const inputRef = useRef<HTMLInputElement | null>(null);
	const [uncontrolledValue, setUncontrolledValue] = useState<number | null>(defaultValue);
	const [draft, setDraft] = useState<string | null>(null);
	const [error, setError] = useState<string | null>(null);

	// ADR 0009: one pure effective value for display, commits, and callbacks.
	// An out-of-range prop or default renders clamped without emitting a change.
	const committedValue = clampCommitted(isControlled ? value : uncontrolledValue, min, max);

	useLayoutEffect(() => {
		inputRef.current?.setCustomValidity(error ?? "");
	}, [error]);

	useLayoutEffect(() => {
		const input = inputRef.current;
		if (!input) return;
		const form = input.form;
		if (!form) return;
		function onReset() {
			clearDraft();
			if (!isControlled) setUncontrolledValue(defaultValue);
		}
		form.addEventListener("reset", onReset);
		return () => form.removeEventListener("reset", onReset);
	}, [defaultValue, isControlled]);

	function clearDraft() {
		setDraft(null);
		setError(null);
	}

	function fail(message: string, event: MathExpressionCommitEvent) {
		setError(message);
		setInputValidity(event.currentTarget, message);
	}

	function settle(next: number | null, expression: string, event: MathExpressionCommitEvent) {
		setInputValidity(event.currentTarget, "");
		clearDraft();
		if (!isControlled) setUncontrolledValue(next);
		if (!Object.is(next, committedValue)) onValueCommitted?.(next, { expression, event });
	}

	function commit(event: MathExpressionCommitEvent) {
		if (draft === null || disabled || readOnly) return;
		const trimmed = draft.trim();
		if (trimmed === "") {
			if (required) fail(requiredMessage, event);
			else settle(null, draft, event);
			return;
		}
		const result = evaluateMathExpression(trimmed);
		if (!result.ok) fail(invalidExpressionMessage, event);
		else settle(clampCommitted(stripFloatNoise(result.value), min, max), draft, event);
	}

	return {
		committedValue,
		error,
		inputProps: {
			ref: inputRef,
			value: draft ?? (committedValue === null ? "" : String(committedValue)),
			inputMode,
			disabled,
			readOnly,
			required,
			"aria-invalid": error !== null ? true : undefined,
			onChange: (event: ChangeEvent<HTMLInputElement>) => {
				setInputValidity(event.currentTarget, "");
				setDraft(event.target.value);
				setError(null);
			},
			onBlur: (event: FocusEvent<HTMLInputElement>) => commit(event),
			onKeyDown: (event: KeyboardEvent<HTMLInputElement>) => {
				if (event.key === "Enter" && draft !== null) {
					// A dirty draft must commit before the form can submit;
					// the next Enter submits the committed value.
					event.preventDefault();
					commit(event);
					return;
				}
				if (event.key === "Escape" && draft !== null) {
					setInputValidity(event.currentTarget, "");
					clearDraft();
				}
			},
		},
	};
}
