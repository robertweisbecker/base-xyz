import type { BadgeProps } from "@/components/badge/badge";
import type { ButtonProps } from "@/components/button/button";
import type {
	CardContentProps,
	CardDescriptionProps,
	CardFooterProps,
	CardHeaderProps,
	CardRootProps,
	CardTitleProps,
} from "@/components/card/card";
import type { CalloutProps } from "@/components/callout/callout";
import type { CodeBlockProps } from "@/components/code-block/code-block";
import type { ComboboxRootProps } from "@/components/combobox/combobox-field";
import type { DialogCloseProps, DialogPopupProps } from "@/components/dialog/dialog";
import type { EmptyStateProps } from "@/components/empty-state/empty-state";
import type { FieldRootProps, FieldControlProps } from "@/components/field/field";
import type { FieldsetRootProps } from "@/components/fieldset/fieldset";
import type { FormProps } from "@/components/form/form";
import type { CheckboxProps } from "@/components/checkbox/checkbox";
import type { RadioProps } from "@/components/radio/radio";
import type { SwitchProps } from "@/components/switch/switch";
import type { HeadingProps } from "@/components/heading/heading";
import type { BoxProps } from "@/components/layout/layout";
import type {
	NumberFieldRootProps,
	NumberFieldControlProps,
	NumberFieldScrubAreaProps,
} from "@/components/number-field/number-field";
import type { PopoverPopupProps } from "@/components/popover/popover";
import type { MenuItemProps } from "@/components/menu/menu";
import type { SelectPopupProps, SelectRootProps } from "@/components/select/select";
import type { TabsListProps } from "@/components/tabs/tabs";
import {
	Stepper,
	type StepperContentProps,
	type StepperDescriptionProps,
	type StepperHeadingProps,
	type StepperListProps,
	type StepperMarkerProps,
	type StepperPanelProps,
	type StepperRootProps,
	type StepperStepProps,
	type StepperTitleProps,
} from "@/components/stepper/stepper";
import type { TextFieldProps } from "@/components/text-field/text-field";
import type { TextProps } from "@/components/text/text";
import type { TextareaProps } from "@/components/textarea/textarea";
import type { TooltipPopupProps } from "@/components/tooltip/tooltip";
import type { WorkflowProgressTitleProps } from "@/blocks/workflow-progress/workflow-progress";
import type { SpaceStep, SpaceValue } from "@/styles/props/spacing.stylex";

type Expect<Value extends true> = Value;
/** Every listed key exists on every member of `Value`. */
type Has<Value, Keys extends PropertyKey> = [Keys] extends [keyof Value] ? true : false;
/** No listed key exists on any member of `Value`. */
type Lacks<Value, Keys extends PropertyKey> = Value extends unknown
	? [Extract<Keys, keyof Value>] extends [never]
		? true
		: false
	: never;
type Accepts<Value, Candidate> = Candidate extends Value ? true : false;

type BroadLayoutKeys = "width" | "position" | "insetStart" | "alignSelf";
type StyleHatch = "style" | "xstyle";

export type LayoutGatewayContract = Expect<Has<BoxProps, "width" | "p" | "position" | "alignSelf">>;

export type SemanticRootContract = [
	Expect<Has<ButtonProps | BadgeProps, "m" | "ms" | "xstyle">>,
	Expect<Lacks<ButtonProps | BadgeProps, BroadLayoutKeys>>,
];

export type CompositionContract = [
	Expect<Has<CalloutProps | EmptyStateProps | CardRootProps, "m">>,
	Expect<Lacks<CalloutProps | EmptyStateProps | CardRootProps, "p" | "width">>,
	Expect<
		Lacks<
			CardHeaderProps | CardContentProps | CardFooterProps | CardTitleProps | CardDescriptionProps,
			"m"
		>
	>,
];

export type TypographyContract = [
	Expect<Has<TextProps | HeadingProps, "m" | "size" | "fontWeight" | "textAlign">>,
	Expect<Lacks<TextProps | HeadingProps, "fontSize" | "lineHeight" | "position" | "alignSelf">>,
];

export type FormAndControlHostContract = [
	Expect<Has<FormProps | FieldRootProps | FieldsetRootProps, "m" | "xstyle">>,
	Expect<
		Has<
			| CheckboxProps
			| RadioProps
			| SwitchProps
			| TextFieldProps
			| TextareaProps
			| NumberFieldRootProps,
			"m"
		>
	>,
	Expect<Lacks<FieldControlProps | NumberFieldControlProps | NumberFieldScrubAreaProps, "m">>,
];

export type WidgetControllerContract = Expect<
	Lacks<
		SelectRootProps<string> | ComboboxRootProps<string>,
		"m" | "className" | "style" | "xstyle" | "invalid"
	>
>;

export type DelegatedMarginContract = Expect<
	Has<CodeBlockProps, "m" | "id" | "aria-label" | "onCopy">
>;

export type PositionedSurfaceContract = [
	Expect<Lacks<DialogPopupProps | PopoverPopupProps | TooltipPopupProps, "m">>,
	Expect<Has<DialogPopupProps, "className">>,
	Expect<Has<DialogPopupProps | PopoverPopupProps | TooltipPopupProps, StyleHatch>>,
];

export type StyledSurfaceEscapeHatchContract = [
	Expect<Has<DialogCloseProps | MenuItemProps, "className">>,
	Expect<
		Has<
			| DialogCloseProps
			| MenuItemProps
			| SelectPopupProps
			| TabsListProps
			| WorkflowProgressTitleProps,
			StyleHatch
		>
	>,
];

type StepperPartProps =
	| StepperListProps
	| StepperStepProps
	| StepperMarkerProps
	| StepperHeadingProps
	| StepperTitleProps
	| StepperDescriptionProps
	| StepperContentProps
	| StepperPanelProps;

export type StepperContract = [
	Expect<Lacks<typeof Stepper, "Previous" | "Next">>,
	Expect<Has<StepperRootProps, "m" | "ms" | StyleHatch>>,
	Expect<Accepts<StepperRootProps["defaultValue"], null>>,
	Expect<Accepts<StepperRootProps["value"], null>>,
	Expect<Lacks<StepperRootProps, "width" | "position" | "p">>,
	Expect<Has<StepperPartProps, StyleHatch>>,
	Expect<Lacks<StepperPartProps, "m">>,
	Expect<Lacks<StepperListProps, "width">>,
	Expect<Lacks<StepperStepProps, "position">>,
	Expect<Lacks<StepperContentProps, "p">>,
];

export type SpacingValueContract = [
	Expect<Accepts<SpaceStep, 0 | 0.5 | 2.5 | 16>>,
	Expect<Accepts<SpaceValue, -0.5 | -2.5 | -16 | "auto" | "calc(1rem + 1vw)">>,
	Expect<Accepts<SpaceValue, "clamp(0.5rem, 2vw, 2rem)">>,
	Expect<Accepts<BoxProps["p"], "1.25rem">>,
	Expect<Accepts<BoxProps["insetTop"], "var(--floating-offset)">>,
];
