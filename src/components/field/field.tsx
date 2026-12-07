import { Field as BaseField } from "@base-ui/react/field";
import type { ComponentProps } from "react";
import { rootProps, type BaseStyleProps, type RootStyleProps } from "@/styles/props/base";
import { fieldStyles } from "./field.stylex";

export type {
	FieldControlChangeEventDetails,
	FieldControlChangeEventReason,
	FieldRootActions,
	FieldValidityProps,
	FieldValidityState,
} from "@base-ui/react/field";

/** Styling contract of non-root parts: no margins. */
export type PartProps<Props> = Omit<Props, "className" | "style"> &
	BaseStyleProps & { className?: string };

export type FieldRootProps = Omit<ComponentProps<typeof BaseField.Root>, keyof RootStyleProps> &
	RootStyleProps;
export type FieldControlProps = PartProps<ComponentProps<typeof BaseField.Control>>;
export type FieldItemProps = PartProps<ComponentProps<typeof BaseField.Item>>;
export type FieldDescriptionProps = PartProps<ComponentProps<typeof BaseField.Description>>;
export type FieldErrorProps = PartProps<ComponentProps<typeof BaseField.Error>>;

/** Owns one logical field's value, labels, descriptions, and validation. */
export const Field = {
	Root: (props: FieldRootProps) => <BaseField.Root {...rootProps(props, fieldStyles.root)} />,
	/** Unstyled bridge for native/custom controls. Base UI controls already register themselves. */
	Control: (props: FieldControlProps) => <BaseField.Control {...rootProps(props)} />,
	/** Scopes an option's label and description within an explicit Field.Root. */
	Item: (props: FieldItemProps) => <BaseField.Item {...rootProps(props)} />,
	Description: (props: FieldDescriptionProps) => (
		<BaseField.Description {...rootProps(props, fieldStyles.description)} />
	),
	Error: (props: FieldErrorProps) => <BaseField.Error {...rootProps(props, fieldStyles.error)} />,
	Validity: BaseField.Validity,
} as const;
