import { Fieldset as BaseFieldset } from "@base-ui/react/fieldset";
import * as stylex from "@stylexjs/stylex";
import type { ComponentProps } from "react";
import type { PartProps } from "@/components/field/field";
import { fieldStyles } from "@/components/field/field.stylex";
import { rootProps, type RootStyleProps } from "@/styles/props/base";

export type FieldsetRootProps = Omit<
	ComponentProps<typeof BaseFieldset.Root>,
	keyof RootStyleProps
> &
	RootStyleProps;
export type FieldsetLegendProps = PartProps<ComponentProps<typeof BaseFieldset.Legend>>;

/** Groups related controls; each logical field still owns its own Field.Root. */
export const Fieldset = {
	Root: (props: FieldsetRootProps) => <BaseFieldset.Root {...rootProps(props, styles.root)} />,
	Legend: (props: FieldsetLegendProps) => (
		<BaseFieldset.Legend {...rootProps(props, fieldStyles.groupLabel, styles.legend)} />
	),
} as const;

const styles = stylex.create({
	root: { margin: 0, padding: 0, borderWidth: 0, minWidth: 0 },
	legend: { padding: 0 },
});
