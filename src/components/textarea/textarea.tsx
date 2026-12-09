import * as stylex from "@stylexjs/stylex";
import type { ComponentProps } from "react";
import { Field } from "@/components/field/field";
import { fieldInputStyles } from "@/components/field/field.stylex";
import type { FieldSize } from "@/components/field/field.types";
import { useMergedRefs } from "@/hooks/use-merged-refs";
import { useTextareaAutoResize } from "@/hooks/use-textarea-auto-resize";
import { rootProps, type RootStyleProps } from "@/styles/props/base";
import { focusRing } from "@/styles/recipes/focus";

type AutoResizeProps = {
	/** Enables content-based resizing with this minimum row count; defaults to `rows`. */
	minRows?: number;
	/** Enables content-based resizing with this maximum row count; content beyond this scrolls. */
	maxRows?: number;
};

export type TextareaProps = Omit<
	ComponentProps<"textarea">,
	"color" | "height" | "width" | keyof RootStyleProps
> &
	RootStyleProps &
	AutoResizeProps & { size?: FieldSize };

/** Field-registered textarea with optional row-bounded auto-resize; shared with InputGroup.Textarea. */
export function FieldTextarea({
	ref,
	disabled,
	id,
	name,
	value,
	defaultValue,
	autoFocus,
	readOnly,
	required,
	"aria-describedby": ariaDescribedBy,
	"aria-invalid": ariaInvalid,
	rows,
	minRows,
	maxRows,
	onChange,
	...props
}: Omit<ComponentProps<"textarea">, "rows"> & AutoResizeProps & { rows: number }) {
	const enabled = minRows !== undefined || maxRows !== undefined;
	const autoResize = useTextareaAutoResize({ enabled, rows, minRows, maxRows });
	const mergedRef = useMergedRefs(ref, autoResize.ref);
	return (
		<Field.Control
			aria-describedby={ariaDescribedBy}
			aria-invalid={ariaInvalid}
			autoFocus={autoFocus}
			defaultValue={defaultValue}
			disabled={disabled}
			id={id}
			name={name}
			readOnly={readOnly}
			required={required}
			value={value}
			render={
				<textarea
					ref={mergedRef}
					rows={enabled ? autoResize.minRows : rows}
					onChange={(event) => {
						onChange?.(event);
						// React restores the accepted controlled value after this event.
						queueMicrotask(autoResize.resize);
					}}
					{...props}
				/>
			}
		/>
	);
}

export function Textarea({ rows = 4, size = "md", ...props }: TextareaProps) {
	const autoResize = props.minRows !== undefined || props.maxRows !== undefined;
	return (
		<FieldTextarea
			rows={rows}
			{...rootProps(
				props,
				fieldInputStyles[size],
				styles.control,
				autoResize && styles.autoResize,
				focusRing.inset,
			)}
		/>
	);
}

const styles = stylex.create({
	control: {
		fontFamily: "inherit",
		resize: "vertical",
		height: "auto",
	},
	autoResize: {
		resize: "none",
	},
});
