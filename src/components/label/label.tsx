import { Field as BaseField } from "@base-ui/react/field";
import type { ComponentProps } from "react";
import type { PartProps } from "@/components/field/field";
import { fieldLabelMarker, fieldStyles } from "@/components/field/field.stylex";
import { rootProps } from "@/styles/props/base";

export type LabelVariant = "field" | "item";
export type LabelProps = PartProps<ComponentProps<typeof BaseField.Label>> & {
	variant?: LabelVariant;
};

const variantStyles = { field: fieldStyles.label, item: fieldStyles.itemLabel } as const;

/** Label for an explicit Field.Root or Field.Item. Use native labels for standalone controls. */
export function Label({ variant = "field", ...props }: LabelProps) {
	return <BaseField.Label {...rootProps(props, fieldLabelMarker, variantStyles[variant])} />;
}
