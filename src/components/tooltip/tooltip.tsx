import { Tooltip as BaseTooltip } from "@base-ui/react/tooltip";
import * as stylex from "@stylexjs/stylex";
import { createContext, useContext, useState, type ReactNode } from "react";
import { viewportProps } from "@/components/popover/popover";
import { popupPositionerStyles } from "@/components/popover/popover.stylex";
import { zIndex } from "@/styles/constants.stylex";
import { rootProps, type BaseStyleProps } from "@/styles/props/base";
import { tooltipStyles } from "./tooltip.stylex";

type Styled<T> = Omit<T, "className" | "style"> & BaseStyleProps & { className?: string };

export type TooltipPositionerProps = Styled<BaseTooltip.Positioner.Props>;
export type TooltipViewportProps = Styled<BaseTooltip.Viewport.Props>;
export type TooltipArrowProps = Styled<Omit<BaseTooltip.Arrow.Props, "children">>;
export type TooltipPopupProps = Styled<BaseTooltip.Popup.Props> & {
	arrowProps?: TooltipArrowProps;
	portalProps?: Omit<BaseTooltip.Portal.Props, "children">;
	positionerProps?: TooltipPositionerProps;
};
export type TooltipGroupProps = {
	arrowProps?: TooltipArrowProps;
	children: ReactNode;
	disabled?: BaseTooltip.Root.Props<ReactNode>["disabled"];
	positionerProps?: TooltipPositionerProps;
	providerProps?: Omit<BaseTooltip.Provider.Props, "children">;
};

type GroupTiming = { delay?: number; closeDelay?: number };
type GroupContextValue = GroupTiming & { handle?: BaseTooltip.Handle<ReactNode> };

/** Timing inherited by every trigger in a Group, plus the shared handle (cleared by nested Roots). */
const GroupContext = createContext<GroupContextValue | null>(null);

/** Returns the shared tooltip group when the current subtree participates in one. */
export function useTooltipGroup() {
	const group = useContext(GroupContext);
	return group?.handle ? group : null;
}

export function Popup({
	arrowProps,
	children,
	portalProps,
	positionerProps: { arrowPadding = 8, sideOffset = 4, ...positioner } = {},
	...props
}: TooltipPopupProps) {
	return (
		<BaseTooltip.Portal {...portalProps}>
			<BaseTooltip.Positioner
				arrowPadding={arrowPadding}
				sideOffset={sideOffset}
				disableAnchorTracking
				{...rootProps(positioner, popupPositionerStyles, parts.positioner)}
			>
				<BaseTooltip.Popup {...rootProps(props, tooltipStyles.popup, parts.popup)}>
					{arrowProps ? <Arrow {...arrowProps} /> : null}
					{children}
				</BaseTooltip.Popup>
			</BaseTooltip.Positioner>
		</BaseTooltip.Portal>
	);
}

export function Viewport(props: TooltipViewportProps) {
	return <BaseTooltip.Viewport {...viewportProps(props)} />;
}

export function Trigger({
	closeDelay,
	delay,
	handle,
	...props
}: Styled<BaseTooltip.Trigger.Props>) {
	const group = useContext(GroupContext);
	return (
		<BaseTooltip.Trigger
			{...rootProps(props)}
			closeDelay={closeDelay ?? group?.closeDelay ?? 400}
			delay={delay ?? group?.delay ?? 250}
			handle={handle ?? group?.handle}
		/>
	);
}

export const Provider = BaseTooltip.Provider;

/** An independent root: keeps the group's timing but not its shared handle. */
export function Root<Payload>(props: BaseTooltip.Root.Props<Payload>) {
	const group = useContext(GroupContext);
	return (
		<GroupContext value={group && { delay: group.delay, closeDelay: group.closeDelay }}>
			<BaseTooltip.Root {...props} />
		</GroupContext>
	);
}

export function Group({
	arrowProps,
	children,
	disabled,
	positionerProps,
	providerProps,
}: TooltipGroupProps) {
	const [handle] = useState(BaseTooltip.createHandle<ReactNode>);
	return (
		<BaseTooltip.Provider {...providerProps}>
			<GroupContext value={{ ...providerProps, handle }}>
				{children}
				<Root disabled={disabled} handle={handle}>
					{({ payload }) => (
						<Popup arrowProps={arrowProps} positionerProps={positionerProps}>
							<Viewport>{payload}</Viewport>
						</Popup>
					)}
				</Root>
			</GroupContext>
		</BaseTooltip.Provider>
	);
}

function Arrow(props: TooltipArrowProps) {
	return (
		<BaseTooltip.Arrow data-slot="arrow" {...rootProps(props, tooltipStyles.arrow)}>
			<svg width="20" height="10" viewBox="0 0 20 10" fill="none">
				<path
					d="M9.66437 2.60207L4.80758 6.97318C4.07308 7.63423 3.11989 8 2.13172 8H0V10H20V8H18.5349C17.5468 8 16.5936 7.63423 15.8591 6.97318L11.0023 2.60207C10.622 2.2598 10.0447 2.25979 9.66437 2.60207Z"
					{...stylex.props(tooltipStyles.arrowFill)}
				/>
				<path
					d="M8.99542 1.85876C9.75604 1.17425 10.9106 1.17422 11.6713 1.85878L16.5281 6.22989C17.0789 6.72568 17.7938 7.00001 18.5349 7.00001L15.89 7L11.0023 2.60207C10.622 2.2598 10.0447 2.2598 9.66436 2.60207L4.77734 7L2.13171 7.00001C2.87284 7.00001 3.58774 6.72568 4.13861 6.22989L8.99542 1.85876Z"
					{...stylex.props(tooltipStyles.arrowOuterStroke)}
				/>
				<path
					d="M10.3333 3.34539L5.47654 7.71648C4.55842 8.54279 3.36693 9 2.13172 9H0V8H2.13172C3.11989 8 4.07308 7.63423 4.80758 6.97318L9.66437 2.60207C10.0447 2.25979 10.622 2.2598 11.0023 2.60207L15.8591 6.97318C16.5936 7.63423 17.5468 8 18.5349 8H20V9H18.5349C17.2998 9 16.1083 8.54278 15.1901 7.71648L10.3333 3.34539Z"
					{...stylex.props(tooltipStyles.arrowInnerStroke)}
				/>
			</svg>
		</BaseTooltip.Arrow>
	);
}

const parts = stylex.create({
	positioner: { zIndex: zIndex.tooltip },
	popup: {
		hyphens: "auto",
		overflowWrap: "anywhere",
		position: "relative",
		wordBreak: "break-word",
	},
});

export const Tooltip = { Provider, Root, Group, Trigger, Popup, Viewport } as const;
