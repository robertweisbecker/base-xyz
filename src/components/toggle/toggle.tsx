import { Toggle as BaseToggle } from "@base-ui/react/toggle";
import { ToggleGroup as BaseToggleGroup } from "@base-ui/react/toggle-group";
import * as stylex from "@stylexjs/stylex";
import type { ReactNode } from "react";
import {
	Button,
	IconButton,
	type ButtonShape,
	type ButtonSize,
	type ButtonVariant,
	type IconButtonProps,
} from "@/components/button/button";
import { mergeStyle, rootProps, type RootStyleProps } from "@/styles/props/base";
import { attrJoin } from "@/utils/attr-join";
import {
	toggleGroupMarker,
	toggleGroupStyles,
	toggleJoinStyles,
	toggleMarker,
} from "./toggle.stylex";

type ToggleBaseProps = Omit<
	BaseToggle.Props,
	"children" | "color" | "height" | "nativeButton" | "render" | "width" | keyof RootStyleProps
> &
	RootStyleProps & {
		/** Visual content that replaces `startSlot` or `icon` while the toggle is pressed. */
		pressedIcon?: ReactNode;
		variant?: ButtonVariant;
		size?: ButtonSize;
	};

/** Text toggle rendered as `Button` — optional `startSlot` before the label children. */
export type ToggleButtonProps = ToggleBaseProps & {
	/** Visible label. */
	children?: ReactNode;
	/** Visual content positioned before the label. */
	startSlot?: ReactNode;
	icon?: never;
	label?: never;
	tooltip?: never;
	shape?: ButtonShape;
};

/** Icon-only toggle rendered as `IconButton` with square control sizing. */
export type ToggleIconButtonProps = ToggleBaseProps & {
	children?: never;
	/** Icon shown in the icon-only configuration. */
	icon: ReactNode;
	/** Visible tooltip text and the fallback accessible name. */
	label: string;
	startSlot?: never;
	shape?: Extract<ButtonShape, "circle" | "square">;
	/** Visible tooltip text. Defaults to `label`; use `false` to disable it. */
	tooltip?: IconButtonProps["tooltip"];
};

export type ToggleProps = ToggleButtonProps | ToggleIconButtonProps;

export type ToggleGroupProps = Omit<BaseToggleGroup.Props, keyof RootStyleProps> &
	RootStyleProps & {
		/**
		 * Collapse group gap and inner radii so adjacent toggles share edges.
		 * Ghost selected toggles restore their radius except on edges shared with another selected toggle.
		 * Other variants stay fully joined when selected.
		 */
		join?: boolean;
	};

export type ToggleVariant = ButtonVariant;
export type ToggleSize = ButtonSize;
export type ToggleShape = ButtonShape;

const toggleStyleProps = stylex.props(toggleMarker, toggleJoinStyles.root);

export function Toggle({
	className,
	style,
	pressedIcon,
	variant = "ghost",
	size = "md",
	shape,
	children,
	startSlot,
	icon,
	label,
	tooltip,
	xstyle,
	m,
	mx,
	my,
	mt,
	mb,
	ms,
	me,
	...props
}: ToggleProps) {
	return (
		<BaseToggle
			{...props}
			render={({ children: _children, ...renderProps }, { pressed }) => {
				const visual = {
					...renderProps,
					className: attrJoin(toggleStyleProps.className, className),
					size,
					style: mergeStyle(toggleStyleProps.style, style),
					xstyle,
					m,
					mx,
					my,
					mt,
					mb,
					ms,
					me,
					variant,
				};
				const showPressed = pressed && pressedIcon !== undefined;
				return label === undefined ? (
					<Button
						{...visual}
						shape={shape ?? "default"}
						startSlot={showPressed ? pressedIcon : startSlot}
					>
						{children}
					</Button>
				) : (
					<IconButton
						closeTooltipOnClick={false}
						{...visual}
						icon={showPressed ? pressedIcon : icon}
						label={label}
						shape={shape === "circle" ? "circle" : "square"}
						tooltip={tooltip}
					/>
				);
			}}
		/>
	);
}

export function ToggleGroup({
	join = false,
	orientation = "horizontal",
	...props
}: ToggleGroupProps) {
	return (
		<BaseToggleGroup
			{...rootProps(props, toggleGroupMarker, toggleGroupStyles.root)}
			orientation={orientation}
			data-join={join ? "" : undefined}
		/>
	);
}
