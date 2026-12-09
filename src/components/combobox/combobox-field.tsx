import { Combobox as BaseCombobox } from "@base-ui/react/combobox";
import { IconCheck, IconChevronDown, IconCircleXFill, IconPlus, IconX } from "fyicons";
import * as stylex from "@stylexjs/stylex";
import {
	createContext,
	useContext,
	type ComponentProps,
	type ReactNode,
	type RefObject,
} from "react";
import { fieldControlSizes, fieldStyles, fieldTextStyles } from "@/components/field/field.stylex";
import type { FieldSize } from "@/components/field/field.types";
import { Label as FieldLabel, type LabelProps } from "@/components/label/label";
import {
	menuItemSizeStyles,
	menuItemStyles,
	menuItemVariantStyles,
	type MenuItemVariant,
} from "@/components/menu/menu-item.stylex";
import { popupMotionStyles, popupPositionerStyles } from "@/components/popover/popover.stylex";
import { Tooltip } from "@/components/tooltip/tooltip";
import { rootProps, type BaseStyleProps } from "@/styles/props/base";
import { focusRing } from "@/styles/recipes/focus";
import { pressable } from "@/styles/recipes/transitions";
import {
	comboboxActionSizeVariants,
	comboboxGroupSizeVariants,
	comboboxInputSizeVariants,
	comboboxMarker,
	comboboxParts,
	inputGroupVariants,
	inputVariants,
} from "./combobox.stylex";

type Styled<T> = Omit<T, "className" | "style"> & BaseStyleProps & { className?: string };

type RootContextValue = { multiple: boolean; readOnly: boolean; size: FieldSize };
const RootContext = createContext<RootContextValue>({
	multiple: false,
	readOnly: false,
	size: "md",
});
const ChipsContext = createContext(false);

export type ComboboxRootProps<
	Value,
	Multiple extends boolean | undefined = false,
> = BaseCombobox.Root.Props<Value, Multiple> & { size?: FieldSize };
export type ComboboxLabelProps = Omit<LabelProps, "variant">;
export type ComboboxInputGroupVariant = "input" | "chips";
export type ComboboxInputGroupProps = Styled<BaseCombobox.InputGroup.Props> & {
	variant?: ComboboxInputGroupVariant;
};
export type ComboboxInputProps = Styled<BaseCombobox.Input.Props>;
export type ComboboxChipsProps = Styled<BaseCombobox.Chips.Props>;
export type ComboboxChipProps = Styled<BaseCombobox.Chip.Props> & {
	/** Visual content positioned before the chip label. */
	startSlot?: ReactNode;
	/** Optional removal control positioned after the chip label. */
	endSlot?: ReactNode;
};
export type ComboboxChipRemoveProps = Styled<BaseCombobox.ChipRemove.Props>;
export type ComboboxChipOverflowProps = Omit<ComponentProps<typeof Tooltip.Trigger>, "children"> & {
	anchor: RefObject<Element | null>;
	children: ReactNode;
	label: ReactNode;
};
export type ComboboxPositionerProps = Styled<BaseCombobox.Positioner.Props>;
export type ComboboxPopupProps = Styled<BaseCombobox.Popup.Props> & {
	portalProps?: Omit<BaseCombobox.Portal.Props, "children">;
	positionerProps?: ComboboxPositionerProps;
};
export type ComboboxListProps = Styled<BaseCombobox.List.Props>;
export type ComboboxItemVariant = MenuItemVariant;
export type ComboboxItemProps = Omit<Styled<BaseCombobox.Item.Props>, "children"> & {
	children?: ReactNode;
	/** Shows a plus affordance in the shared indicator slot for a creatable item. */
	creatable?: boolean;
	variant?: ComboboxItemVariant;
};
export type ComboboxEmptyProps = Styled<BaseCombobox.Empty.Props>;

export function Root<Value, Multiple extends boolean | undefined = false>({
	multiple,
	readOnly = false,
	size = "md",
	...props
}: ComboboxRootProps<Value, Multiple>) {
	return (
		<RootContext value={{ multiple: multiple === true, readOnly, size }}>
			<BaseCombobox.Root multiple={multiple} readOnly={readOnly} {...props} />
		</RootContext>
	);
}

/** Labels an external Combobox input inside an explicit Field.Root. */
export function Label(props: ComboboxLabelProps) {
	return <FieldLabel {...props} />;
}

export function InputGroup({ children, variant = "input", ...props }: ComboboxInputGroupProps) {
	const { multiple, size } = useContext(RootContext);
	const withChips = variant === "chips";
	return (
		<ChipsContext value={withChips}>
			<BaseCombobox.InputGroup
				{...rootProps(
					props,
					fieldStyles.input,
					fieldTextStyles[size],
					comboboxParts.inputGroup,
					fieldControlSizes[size],
					comboboxGroupSizeVariants[size],
					focusRing.within,
					withChips && inputGroupVariants.withChips,
					multiple && inputGroupVariants.multiple,
					comboboxMarker,
				)}
			>
				{children}
				<div {...stylex.props(comboboxParts.actions)}>
					{multiple ? (
						<Clear>Clear all</Clear>
					) : (
						<BaseCombobox.Value>
							{(value) => (value == null ? <Trigger /> : <Clear />)}
						</BaseCombobox.Value>
					)}
				</div>
			</BaseCombobox.InputGroup>
		</ChipsContext>
	);
}

export function Input(props: ComboboxInputProps) {
	const { readOnly, size } = useContext(RootContext);
	return (
		<BaseCombobox.Input
			{...rootProps(
				props,
				fieldStyles.inputUnstyled,
				fieldStyles.inputDefault,
				fieldTextStyles[size],
				comboboxParts.input,
				comboboxInputSizeVariants[size],
				useContext(ChipsContext) && inputVariants.withChips,
				readOnly && comboboxParts.inputReadOnly,
			)}
		/>
	);
}

/** Action button styles; a visible text label switches from the square icon box to a text link. */
function useActionStyles(textLabel: boolean) {
	const { size } = useContext(RootContext);
	return [
		comboboxParts.action,
		textLabel ? comboboxParts.textAction : comboboxActionSizeVariants[size],
		focusRing.offset,
		pressable.transition,
	] as const;
}

function Clear({ children }: { children?: ReactNode }) {
	return (
		<BaseCombobox.Clear
			aria-label={children == null ? "Clear selection" : undefined}
			{...stylex.props(useActionStyles(children != null))}
		>
			{children ?? <IconCircleXFill aria-hidden size="1.25em" />}
		</BaseCombobox.Clear>
	);
}

function Trigger() {
	return (
		<BaseCombobox.Trigger aria-label="Show options" {...stylex.props(useActionStyles(false))}>
			<IconChevronDown aria-hidden size="1em" />
		</BaseCombobox.Trigger>
	);
}

export const Value = BaseCombobox.Value;

export function Chips({ children, ...props }: ComboboxChipsProps) {
	return (
		<ChipsContext value>
			<BaseCombobox.Chips {...rootProps(props, comboboxParts.chips)}>{children}</BaseCombobox.Chips>
		</ChipsContext>
	);
}

export function Chip({ children, endSlot, startSlot, ...props }: ComboboxChipProps) {
	return (
		<BaseCombobox.Chip {...rootProps(props, comboboxParts.chip, comboboxMarker)}>
			{startSlot != null ? (
				<span aria-hidden {...stylex.props(comboboxParts.chipSlot)}>
					{startSlot}
				</span>
			) : null}
			<span {...stylex.props(comboboxParts.chipLabel)}>{children}</span>
			{endSlot != null ? <span {...stylex.props(comboboxParts.chipSlot)}>{endSlot}</span> : null}
		</BaseCombobox.Chip>
	);
}

export function ChipRemove({
	"aria-label": ariaLabel,
	"aria-labelledby": ariaLabelledBy,
	children,
	...props
}: ComboboxChipRemoveProps) {
	return (
		<BaseCombobox.ChipRemove
			aria-label={
				ariaLabel ?? (children == null && ariaLabelledBy == null ? "Remove selection" : undefined)
			}
			aria-labelledby={ariaLabelledBy}
			{...rootProps(
				props,
				comboboxParts.action,
				comboboxParts.chipRemove,
				focusRing.offset,
				pressable.transition,
			)}
		>
			{children ?? <IconX aria-hidden size={12} />}
		</BaseCombobox.ChipRemove>
	);
}

export function ChipOverflow({
	anchor,
	children,
	label,
	xstyle,
	...props
}: ComboboxChipOverflowProps) {
	return (
		<Tooltip.Root>
			<Tooltip.Trigger xstyle={[comboboxParts.chipOverflow, xstyle]} {...props}>
				{label}
			</Tooltip.Trigger>
			<Tooltip.Popup positionerProps={{ anchor, align: "start", side: "bottom", sideOffset: 0 }}>
				{children}
			</Tooltip.Popup>
		</Tooltip.Root>
	);
}

export function Popup({
	portalProps,
	positionerProps: { align = "center", side = "bottom", sideOffset = 6, ...positioner } = {},
	...props
}: ComboboxPopupProps) {
	return (
		<BaseCombobox.Portal {...portalProps}>
			<BaseCombobox.Positioner
				align={align}
				side={side}
				sideOffset={sideOffset}
				{...rootProps(positioner, popupPositionerStyles)}
			>
				<BaseCombobox.Popup
					{...rootProps(
						props,
						comboboxParts.panelSurface,
						comboboxParts.popup,
						popupMotionStyles.anchoredPopup,
					)}
				/>
			</BaseCombobox.Positioner>
		</BaseCombobox.Portal>
	);
}

export function List(props: ComboboxListProps) {
	return <BaseCombobox.List {...rootProps(props, comboboxParts.list)} />;
}

export function Item({
	children,
	creatable = false,
	variant = "default",
	...props
}: ComboboxItemProps) {
	const { size } = useContext(RootContext);
	return (
		<BaseCombobox.Item
			{...rootProps(
				props,
				menuItemStyles.item,
				menuItemSizeStyles[size],
				menuItemVariantStyles[variant],
				focusRing.inset,
			)}
		>
			{creatable ? (
				<span
					aria-hidden
					{...stylex.props(menuItemStyles.indicator, comboboxParts.creatableIndicator)}
				>
					<IconPlus aria-hidden size={16} />
				</span>
			) : (
				<BaseCombobox.ItemIndicator keepMounted {...stylex.props(menuItemStyles.indicator)}>
					<IconCheck width="1em" height="1em" />
				</BaseCombobox.ItemIndicator>
			)}
			<div {...stylex.props(menuItemStyles.label)}>{children}</div>
		</BaseCombobox.Item>
	);
}

export function Empty(props: ComboboxEmptyProps) {
	return <BaseCombobox.Empty {...rootProps(props, comboboxParts.empty)} />;
}

export const Combobox = {
	Root,
	Label,
	InputGroup,
	Input,
	Value,
	Chips,
	Chip,
	ChipRemove,
	ChipOverflow,
	Popup,
	List,
	Item,
	Empty,
} as const;
