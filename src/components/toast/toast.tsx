import { IconAlertFill, IconCircleCheckFill, IconInfoFill, IconX } from "fyicons";
import { Toast as BaseToast, type ToastManager } from "@base-ui/react/toast";
import * as stylex from "@stylexjs/stylex";
import type { StyleXStyles } from "@stylexjs/stylex";
import type { ComponentProps, ReactNode } from "react";
import { Loader } from "@/components/loader/loader";
import { popupMotionStyles } from "@/components/popover/popover.stylex";
import { popupVars } from "@/components/popover/popover-vars.stylex";
import { textStyles, fontWeightStyles } from "@/components/text/text.stylex";
import { tooltipStyles } from "@/components/tooltip/tooltip.stylex";
import { media, zIndex } from "@/styles/constants.stylex";
import { rootProps, type BaseStyleProps } from "@/styles/props/base";
import { focusRing } from "@/styles/recipes/focus";
import { pressable } from "@/styles/recipes/transitions";
import { tokens } from "@/theme/tokens.stylex";
import { toastMotion } from "./toast-motion.stylex";

type StyledProps<T> = Omit<T, "className" | "style"> & BaseStyleProps & { className?: string };

// Stacked toasts

function Viewport(props: StyledProps<BaseToast.Viewport.Props>) {
	return <BaseToast.Viewport {...rootProps(props, toastParts.viewport)} />;
}

function Root(props: StyledProps<BaseToast.Root.Props>) {
	return <BaseToast.Root {...rootProps(props, toastParts.root)} />;
}

function Content(props: StyledProps<BaseToast.Content.Props>) {
	return <BaseToast.Content {...rootProps(props, toastParts.content)} />;
}

function Title(props: StyledProps<BaseToast.Title.Props>) {
	return <BaseToast.Title {...rootProps(props, toastTextStyles.title)} />;
}

function Description(props: StyledProps<BaseToast.Description.Props>) {
	return <BaseToast.Description {...rootProps(props, toastTextStyles.description)} />;
}

function Action(props: StyledProps<BaseToast.Action.Props>) {
	return <BaseToast.Action {...rootProps(props, toastControlStyles.action)} />;
}

function Close(props: StyledProps<BaseToast.Close.Props>) {
	return (
		<BaseToast.Close
			{...rootProps(
				props,
				toastControlStyles.close,
				toastControlStyles.stackedClose,
				pressable.transition,
			)}
		/>
	);
}

function Text(props: StyledProps<ComponentProps<"div">>) {
	return <div {...rootProps(props, toastParts.text)} />;
}

// Anchored toasts: a separate manager/provider channel, as Base UI recommends.

export const anchoredToastVariants = ["default", "tooltip", "popover", "pill"] as const;
export type AnchoredToastVariant = (typeof anchoredToastVariants)[number];

export const anchoredToastTones = ["neutral", "accent", "success", "error"] as const;
export type AnchoredToastTone = (typeof anchoredToastTones)[number];

export const anchoredToastStatuses = ["idle", "loading", "ongoing", "success", "error"] as const;
export type AnchoredToastStatus = (typeof anchoredToastStatuses)[number];

export type AnchoredToastData = {
	variant?: AnchoredToastVariant;
	tone?: AnchoredToastTone;
	status?: AnchoredToastStatus;
	/** Custom icon content; `false`/`null` suppress the generated status icon and `true` requests it. */
	icon?: ReactNode;
	dismissible?: boolean;
};

type AnchoredToastObject = BaseToast.Root.ToastObject<AnchoredToastData>;

function createAnchoredToastManager<Data extends AnchoredToastData = AnchoredToastData>() {
	return BaseToast.createToastManager<Data>();
}

const anchoredToastManager = createAnchoredToastManager();

function useAnchoredToastManager<Data extends AnchoredToastData = AnchoredToastData>() {
	return BaseToast.useToastManager<Data>();
}

function AnchoredViewport(props: StyledProps<BaseToast.Viewport.Props>) {
	return <BaseToast.Viewport {...rootProps(props, anchoredParts.viewport)} />;
}

// The positioner snaps to Base UI's first resolved coordinates; entry/exit motion belongs to the
// toast root so it grows from the anchor.
function AnchoredPositioner(props: StyledProps<BaseToast.Positioner.Props>) {
	return <BaseToast.Positioner {...rootProps(props, anchoredParts.positioner)} />;
}

const statusTones = {
	idle: "neutral",
	loading: "accent",
	ongoing: "accent",
	success: "success",
	error: "error",
} as const satisfies Record<AnchoredToastStatus, AnchoredToastTone>;

const iconSizes = {
	default: 18,
	popover: 18,
	tooltip: "1em",
	pill: 16,
} as const satisfies Record<AnchoredToastVariant, number | string>;

function statusIcon(status: AnchoredToastStatus, variant: AnchoredToastVariant) {
	const size = iconSizes[variant];
	switch (status) {
		case "success":
			return <IconCircleCheckFill size={size} />;
		case "error":
			return <IconAlertFill size={size} />;
		case "loading":
		case "ongoing":
			return <Loader aria-hidden xstyle={generatedLoaderSizes[variant]} />;
		case "idle":
			return <IconInfoFill size={size} />;
		default: {
			const exhaustive: never = status;
			return exhaustive;
		}
	}
}

type AnchoredToastProps = BaseStyleProps & {
	toast: AnchoredToastObject;
	className?: string;
	positionerClassName?: string;
	positionerStyle?: BaseStyleProps["style"];
	positionerXstyle?: StyleXStyles;
};

function showsGeneratedIcon(
	icon: ReactNode,
	variant: AnchoredToastVariant,
	status: AnchoredToastStatus,
) {
	if (icon !== undefined) return icon === true;
	return variant !== "tooltip" && (status !== "idle" || variant === "pill");
}

function resolvePresentation(toast: AnchoredToastObject) {
	const { variant = "default", status: dataStatus, tone, icon, dismissible } = toast.data ?? {};
	const status = dataStatus ?? (variant === "pill" ? "ongoing" : "idle");
	const customIcon = icon !== undefined && icon !== null && icon !== false && icon !== true;
	const updateKey = toast.updateKey ?? 0;

	return {
		variant,
		status,
		tone: tone ?? statusTones[status],
		tooltip: variant === "tooltip",
		pill: variant === "pill",
		icon: customIcon ? icon : statusIcon(status, variant),
		showIcon: customIcon || showsGeneratedIcon(icon, variant, status),
		dismissible: variant !== "tooltip" && (dismissible ?? variant === "default"),
		sideOffset: toast.positionerProps?.sideOffset ?? (variant === "tooltip" ? 4 : 8),
		pulse:
			updateKey !== 0 &&
			(updateKey % 2 === 0 ? anchoredMotion.renotifyEven : anchoredMotion.renotifyOdd),
	};
}

/** Opinionated renderer for a toast anchored to its trigger; AnchoredProvider composes it for you. */
function AnchoredToast({
	toast,
	positionerClassName,
	positionerStyle,
	positionerXstyle,
	...props
}: AnchoredToastProps) {
	const p = resolvePresentation(toast);

	return (
		<AnchoredPositioner
			toast={toast}
			sideOffset={p.sideOffset}
			className={positionerClassName}
			style={positionerStyle}
			xstyle={positionerXstyle}
		>
			<BaseToast.Root
				toast={toast}
				data-variant={p.variant}
				data-tone={p.tone}
				data-status={p.status}
				{...rootProps(
					props,
					anchoredParts.root,
					popupMotionStyles.anchoredPopup,
					p.tooltip && popupMotionStyles.tooltipPopup,
					!p.tooltip && anchoredMotion.feedbackPopup,
					p.tooltip && tooltipStyles.chrome,
					(p.variant === "default" || p.variant === "popover") && anchoredParts.panelSurface,
					rootVariants[p.variant],
					p.pulse,
					focusRing.inset,
				)}
			>
				<AnchoredToastContent toast={toast} presentation={p} />
			</BaseToast.Root>
		</AnchoredPositioner>
	);
}

function AnchoredToastContent({
	toast,
	presentation: p,
}: {
	toast: AnchoredToastObject;
	presentation: ReturnType<typeof resolvePresentation>;
}) {
	return (
		<BaseToast.Content
			{...stylex.props(
				anchoredParts.content,
				contentVariants[p.variant === "popover" ? "default" : p.variant],
				p.pill && anchoredParts.pillContent,
			)}
		>
			{p.showIcon && (
				<span
					aria-hidden
					{...stylex.props(
						anchoredParts.icon,
						iconToneVariants[p.tone],
						p.tooltip && anchoredParts.tooltipIcon,
						p.pill && anchoredParts.pillIcon,
						p.pill && pillIconToneVariants[p.tone],
					)}
				>
					{p.icon}
				</span>
			)}
			{p.tooltip ? (
				<BaseToast.Title {...stylex.props(anchoredParts.tooltipTitle)}>
					{toast.title ?? toast.description}
				</BaseToast.Title>
			) : (
				<span {...stylex.props(anchoredParts.text, p.pill && anchoredParts.pillText)}>
					{toast.title != null && (
						<BaseToast.Title {...stylex.props(p.pill && anchoredParts.pillTitle)} />
					)}
					{toast.description != null && (
						<BaseToast.Description
							{...stylex.props(
								toastTextStyles.description,
								p.pill && anchoredParts.pillDescription,
							)}
						/>
					)}
				</span>
			)}
			{!p.tooltip && toast.actionProps != null && (
				<BaseToast.Action
					{...stylex.props(toastControlStyles.action, focusRing.offset, pressable.transition)}
				/>
			)}
			{p.dismissible && (
				<BaseToast.Close
					aria-label="Dismiss notification"
					{...stylex.props(
						toastControlStyles.close,
						toastControlStyles.anchoredClose,
						focusRing.offset,
						pressable.transition,
					)}
				>
					<IconX aria-hidden size={14} />
				</BaseToast.Close>
			)}
		</BaseToast.Content>
	);
}

type AnchoredProviderProps = Omit<BaseToast.Provider.Props, "toastManager"> & {
	toastManager?: ToastManager<AnchoredToastData>;
	portalProps?: BaseToast.Portal.Props;
	viewportProps?: StyledProps<BaseToast.Viewport.Props>;
};

/** Complete anchored-toast channel: provider, portal, viewport, and one AnchoredToast per anchored toast. */
function AnchoredProvider({
	children,
	toastManager = anchoredToastManager,
	portalProps,
	viewportProps,
	timeout = 4000,
	limit = 5,
	...props
}: AnchoredProviderProps) {
	return (
		<BaseToast.Provider toastManager={toastManager} timeout={timeout} limit={limit} {...props}>
			{children}
			<AnchoredToastList portalProps={portalProps} viewportProps={viewportProps} />
		</BaseToast.Provider>
	);
}

function AnchoredToastList({
	portalProps,
	viewportProps,
}: Pick<AnchoredProviderProps, "portalProps" | "viewportProps">) {
	const { toasts } = useAnchoredToastManager();

	return (
		<BaseToast.Portal {...portalProps}>
			<AnchoredViewport {...viewportProps}>
				{toasts
					.filter((toast) => toast.positionerProps?.anchor != null)
					.map((toast) => (
						<AnchoredToast key={toast.id} toast={toast} />
					))}
			</AnchoredViewport>
		</BaseToast.Portal>
	);
}

export const Toast = {
	Provider: BaseToast.Provider,
	Portal: BaseToast.Portal,
	Viewport,
	Root,
	Content,
	Title,
	Description,
	Action,
	Close,
	Text,
	useToastManager: BaseToast.useToastManager,
	createToastManager: BaseToast.createToastManager,
	AnchoredProvider,
	AnchoredViewport,
	AnchoredPositioner,
	AnchoredToast,
	createAnchoredToastManager,
	anchoredToastManager,
	useAnchoredToastManager,
	anchoredToastVariants,
	anchoredToastTones,
	anchoredToastStatuses,
} as const;

const toastTextParts = stylex.create({
	title: {
		marginBlockStart: "-.25em",
	},
	description: {
		margin: 0,
		color: tokens["--fg-muted"],
	},
});

const toastTextStyles = {
	title: [textStyles.body, fontWeightStyles.semibold, toastTextParts.title],
	description: [textStyles.supporting, toastTextParts.description],
} as const;

const toastControlParts = stylex.create({
	action: {
		padding: 0,
		borderWidth: 0,
		backgroundColor: "transparent",
		color: tokens["--bg-primary"],
		flexShrink: 0,
	},
	close: {
		padding: 0,
		borderRadius: tokens["--radius-sm"],
		borderWidth: 0,
		alignItems: "center",
		backgroundColor: {
			default: "transparent",
			":hover": {
				[media.canHover]: tokens["--surface-subtle"],
			},
		},
		color: {
			default: tokens["--fg-subtle"],
			":hover": {
				[media.canHover]: tokens["--fg-muted"],
			},
		},
		display: "inline-flex",
		flexShrink: 0,
		justifyContent: "center",
		height: tokens["--size-control-sm"],
		width: tokens["--size-control-sm"],
	},
	stackedClose: {
		marginBlock: "-8px",
		alignSelf: "flex-start",
		marginInlineEnd: "-8px",
	},
	anchoredClose: {
		borderRadius: tokens["--radius-full"],
		marginBlockStart: "-6px",
		marginInlineEnd: "-6px",
	},
});

const toastControlStyles = {
	action: [textStyles.supporting, fontWeightStyles.semibold, toastControlParts.action],
	close: toastControlParts.close,
	stackedClose: toastControlParts.stackedClose,
	anchoredClose: toastControlParts.anchoredClose,
} as const;

const toastParts = stylex.create({
	viewport: {
		marginBlock: "0",
		marginInline: "auto",
		outline: "0",
		pointerEvents: "none",
		position: "fixed",
		zIndex: zIndex.toast,
		bottom: {
			default: tokens["--space-4"],
			"@media (min-width: 500px)": tokens["--space-8"],
		},
		left: "auto",
		right: {
			default: tokens["--space-4"],
			"@media (min-width: 500px)": tokens["--space-8"],
		},
		top: "auto",
		width: {
			default: "calc(100vw - 32px)",
			"@media (min-width: 500px)": "360px",
		},
	},
	root: {
		"--toast-expanded-offset-y":
			"calc((var(--toast-offset-y) * -1) + (var(--toast-index) * var(--toast-gap) * -1) + var(--toast-swipe-movement-y))",
		"--toast-gap": tokens["--space-3"],
		"--toast-peek": tokens["--space-3"],
		"--toast-scale": "calc(max(0, 1 - (var(--toast-index) * 0.1)))",
		"--toast-shrink": "calc(1 - var(--toast-scale))",
		"--toast-stack-height": "var(--toast-frontmost-height, var(--toast-height))",
		borderRadius: tokens["--radius-md"],
		marginBlock: "0",
		marginInline: "auto",
		backgroundColor: tokens["--elevated"],
		boxShadow: tokens["--shadow-md"],
		boxSizing: "border-box",
		color: tokens["--fg"],
		cursor: "default",
		opacity: {
			"[data-ending-style]": 0,
			"[data-limited]": 0,
			default: 1,
		},
		pointerEvents: "auto",
		position: "absolute",
		transform: {
			"[data-ending-style]": "translateY(150%)",
			"[data-ending-style][data-swipe-direction='down']":
				"translateY(calc(var(--toast-swipe-movement-y) + 150%))",
			"[data-ending-style][data-swipe-direction='left']":
				"translateX(calc(var(--toast-swipe-movement-x) - 150%)) translateY(var(--toast-expanded-offset-y))",
			"[data-ending-style][data-swipe-direction='right']":
				"translateX(calc(var(--toast-swipe-movement-x) + 150%)) translateY(var(--toast-expanded-offset-y))",
			"[data-ending-style][data-swipe-direction='up']":
				"translateY(calc(var(--toast-swipe-movement-y) - 150%))",
			"[data-expanded]":
				"translateX(var(--toast-swipe-movement-x)) translateY(var(--toast-expanded-offset-y))",
			"[data-starting-style]": "translateY(150%)",
			default:
				"translateX(var(--toast-swipe-movement-x)) translateY(calc(var(--toast-swipe-movement-y) - (var(--toast-index) * var(--toast-peek)) - (var(--toast-shrink) * var(--toast-stack-height)))) scale(var(--toast-scale))",
		},
		transformOrigin: "bottom center",
		transitionDuration: {
			default: `${toastMotion.stackDuration}, ${toastMotion.stackDuration}, ${toastMotion.heightDuration}`,
		},
		transitionProperty: "transform, opacity, height",
		transitionTimingFunction: `${tokens["--motion-ease-smooth-out"]}, ease, ease`,
		userSelect: "none",
		willChange: "transform, opacity, height",
		zIndex: `calc(${toastMotion.stackItemZIndex} - var(--toast-index))`,
		bottom: 0,
		height: {
			"[data-expanded]": "var(--toast-height)",
			default: "var(--toast-stack-height)",
		},
		left: "auto",
		marginRight: 0,
		right: 0,
		width: "100%",
		"::after": {
			content: '""',
			position: "absolute",
			height: "calc(var(--toast-gap) + 1px)",
			left: 0,
			top: "100%",
			width: "100%",
		},
	},
	content: {
		padding: tokens["--space-3"],
		gap: tokens["--space-3"],
		overflow: "hidden",
		alignItems: "center",
		boxSizing: "border-box",
		display: "flex",
		opacity: {
			"[data-behind]": 0,
			"[data-expanded]": 1,
			default: 1,
		},
		transitionDuration: tokens["--motion-duration-medium"],
		transitionProperty: "opacity",
		transitionTimingFunction: tokens["--motion-ease-smooth-out"],
		height: "100%",
	},
	text: {
		gap: tokens["--space-1"],
		display: "flex",
		flexDirection: "column",
		flexGrow: 1,
		minWidth: 0,
	},
});

const renotifyEven = stylex.keyframes({
	"0%, 100%": { scale: 1 },
	"50%": { scale: 1.04 },
});

const renotifyOdd = stylex.keyframes({
	"0%, 100%": { scale: 1 },
	// Keep this visually equivalent to renotifyEven while preventing StyleX
	// from hashing both keyframes to the same animation name.
	"49.9%": { scale: 1.04 },
});

const anchoredMotion = stylex.create({
	feedbackPopup: {
		[popupVars.duration]: tokens["--motion-duration-medium"],
		[popupVars.easing]: tokens["--motion-ease-out"],
	},
	renotifyEven: {
		animationDuration: toastMotion.renotifyDuration,
		animationName: renotifyEven,
		animationTimingFunction: "ease",
	},
	renotifyOdd: {
		animationDuration: toastMotion.renotifyDuration,
		animationName: renotifyOdd,
		animationTimingFunction: "ease",
	},
});

const anchoredParts = stylex.create({
	panelSurface: {
		[popupVars.background]: tokens["--panel"],
		[popupVars.border]: tokens["--border"],
		[popupVars.foreground]: tokens["--fg"],
		borderRadius: tokens["--radius-lg"],
		backgroundColor: popupVars.background,
		boxShadow: tokens["--shadow-md"],
		color: popupVars.foreground,
	},
	viewport: {
		outline: "0",
		pointerEvents: "none",
	},
	positioner: {
		pointerEvents: "none",
		visibility: {
			"[data-anchor-hidden]": "hidden",
			default: "visible",
		},
		zIndex: `calc(${zIndex.toast} - var(--toast-index))`,
	},
	root: {
		boxSizing: "border-box",
		cursor: "default",
		display: "flex",
		flexDirection: "column",
		fontSize: tokens["--font-size-2"],
		letterSpacing: tokens["--letter-spacing-2"],
		lineHeight: tokens["--line-height-2"],
		pointerEvents: "auto",
		position: "relative",
		transformOrigin: "var(--transform-origin)",
		maxWidth: `min(calc(100vw - 24px), ${tokens["--size-container-xs"]})`,
		width: "max-content",
	},
	content: {
		alignItems: "flex-start",
		boxSizing: "border-box",
		display: "flex",
	},
	text: {
		gap: tokens["--space-1"],
		display: "flex",
		flexDirection: "column",
		flexGrow: 1,
		minWidth: 0,
	},
	tooltipTitle: {
		margin: 0,
		fontSize: "inherit",
		lineHeight: "inherit",
	},
	icon: {
		borderRadius: tokens["--radius-full"],
		alignItems: "center",
		display: "inline-flex",
		flexShrink: 0,
		justifyContent: "center",
		height: "28px",
		width: "28px",
	},
	tooltipIcon: {
		backgroundColor: "transparent",
		color: "inherit",
		fontSize: "inherit",
		height: "1em",
		width: "1em",
	},
	pillIcon: {
		backgroundColor: "transparent",
		marginInlineStart: "-.25em",
		height: "16px",
		width: "16px",
	},
	pillContent: {
		alignItems: "center",
		boxSizing: "border-box",
		display: "flex",
		justifyContent: "space-between",
		height: "100%",
	},
	pillText: {
		margin: 0,
		gap: tokens["--space-2"],
		overflow: "hidden",
		alignItems: "center",
		flexDirection: "row",
	},
	pillTitle: {
		margin: 0,
		overflow: "hidden",
		color: tokens["--fg"],
		flexShrink: 1,
		fontSize: tokens["--font-size-2"],
		fontWeight: tokens["--font-weight-regular"],
		letterSpacing: tokens["--letter-spacing-2"],
		lineHeight: tokens["--line-height-2"],
		textOverflow: "ellipsis",
		whiteSpace: "nowrap",
	},
	pillDescription: {
		color: tokens["--fg-subtle"],
		display: "inline-flex",
		flexShrink: 0,
		fontSize: tokens["--font-size-2"],
		letterSpacing: tokens["--letter-spacing-2"],
		lineHeight: tokens["--line-height-2"],
		whiteSpace: "nowrap",
	},
	generatedLoader: {
		fontSize: "18px",
	},
	generatedTooltipLoader: {
		fontSize: "1em",
	},
	generatedPillLoader: {
		fontSize: "16px",
	},
});

const rootVariants = stylex.create({
	default: {
		minWidth: "128px",
	},
	tooltip: {
		minWidth: 0,
	},
	popover: {
		maxWidth: "min(320px, calc(100vw - 24px))",
	},
	pill: {
		[popupVars.background]: tokens["--surface-subtle"],
		[popupVars.border]: "rgb(255 255 255 / 9%)",
		[popupVars.foreground]: tokens["--fg"],
		borderRadius: tokens["--radius-md"],
		alignItems: "center",
		backgroundColor: popupVars.background,
		boxShadow: tokens["--shadow-md"],
		color: popupVars.foreground,
		outlineColor: popupVars.border,
		outlineOffset: "-1px",
		outlineStyle: "solid",
		outlineWidth: "1px",
		height: tokens["--size-control-md"],
		maxWidth: "min(360px, calc(100vw - 24px))",
		minWidth: 0,
	},
});

const contentVariants = stylex.create({
	default: {
		padding: tokens["--space-3"],
		gap: tokens["--space-3"],
	},
	tooltip: {
		padding: 0,
		gap: tokens["--space-1"],
	},
	pill: {
		gap: tokens["--space-2"],
		paddingBlock: "0",
		paddingInline: tokens["--space-3"],
	},
});

const iconToneVariants = stylex.create({
	neutral: {
		backgroundColor: tokens["--surface-subtle"],
		color: tokens["--fill-neutral"],
	},
	accent: {
		backgroundColor: tokens["--bg-accent"],
		color: tokens["--fill-accent"],
	},
	success: {
		backgroundColor: tokens["--bg-success"],
		color: tokens["--fill-success"],
	},
	error: {
		backgroundColor: tokens["--bg-error"],
		color: tokens["--fill-error"],
	},
});

const pillIconToneVariants = stylex.create({
	neutral: {
		color: tokens["--fill-neutral"],
	},
	accent: {
		color: tokens["--fill-accent"],
	},
	success: {
		color: tokens["--fill-success"],
	},
	error: {
		color: tokens["--fill-error"],
	},
});

const generatedLoaderSizes = {
	default: anchoredParts.generatedLoader,
	popover: anchoredParts.generatedLoader,
	tooltip: anchoredParts.generatedTooltipLoader,
	pill: anchoredParts.generatedPillLoader,
} satisfies Record<AnchoredToastVariant, StyleXStyles>;
