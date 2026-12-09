import { useRender } from "@base-ui/react/use-render";
import * as stylex from "@stylexjs/stylex";
import type { StyleXStyles } from "@stylexjs/stylex";
import type { ReactNode } from "react";
import { Tooltip } from "@/components/tooltip/tooltip";
import { VisuallyHidden } from "@/components/visually-hidden/visually-hidden";
import { useTextTruncation } from "@/hooks/use-text-truncation";
import { rootProps, type RootStyleProps } from "@/styles/props/base";
import { focusRing } from "@/styles/recipes/focus";
import { tokens } from "@/theme/tokens.stylex";

export type BadgeVariant = "subtle" | "elevated" | "solid";
export type BadgeHue = "accent" | "error" | "neutral" | "warning" | "success";
export type BadgeSize = keyof typeof sizeVariants;
export type BadgeShape = keyof typeof shapeVariants;

type BadgeSharedProps = Omit<
	useRender.ComponentProps<"span">,
	"children" | "color" | "height" | "render" | "width" | keyof RootStyleProps
> &
	RootStyleProps & {
		hue?: BadgeHue;
		render?: useRender.RenderProp;
		shape?: BadgeShape;
		size?: BadgeSize;
		tooltip?: string | false;
		variant?: BadgeVariant;
	};

export type BadgeProps = BadgeSharedProps &
	(
		| { children: ReactNode; endSlot?: ReactNode; label?: never; startSlot?: ReactNode }
		| { children?: undefined; endSlot?: never; label: string; startSlot: ReactNode }
	);

export function Badge({
	ref,
	children,
	endSlot,
	hue = "neutral",
	label,
	render,
	shape = "default",
	size = "md",
	startSlot,
	tabIndex,
	tooltip,
	variant = "subtle",
	...props
}: BadgeProps) {
	const truncation = useTextTruncation<HTMLSpanElement>({ normalizeWhitespace: true });
	const iconOnly = children == null;
	const autoTooltip = iconOnly ? label : truncation.isTruncated && truncation.fullText;
	const tooltipText = tooltip === false ? "" : (tooltip ?? (autoTooltip || ""));
	const hasTooltip = tooltipText.length > 0;
	const slot = (content: ReactNode, labeledOffset: StyleXStyles) =>
		content != null && (
			<span
				aria-hidden
				{...stylex.props(
					badgeParts.slot,
					iconOnly ? iconOnlySlotSizes[size] : labeledSlotSizes[size],
					variant !== "solid" && slotColors[hue],
					!iconOnly && labeledOffset,
				)}
			>
				{content}
			</span>
		);

	const element = useRender<{}, HTMLElement>({
		defaultTagName: "span",
		render,
		ref,
		props: {
			...rootProps(
				props,
				badgeParts.root,
				focusRing.offset,
				variant === "elevated" && variantAppearance.elevated,
				hueColors[`${hue}-${variant}`],
				sizeVariants[size],
				shapeVariants[shape],
			),
			tabIndex: tabIndex ?? (hasTooltip ? 0 : undefined),
			children: (
				<>
					{slot(startSlot, startSlotOffsets[size])}
					{!iconOnly && (
						<span ref={truncation.ref} {...stylex.props(badgeParts.label)}>
							{children}
						</span>
					)}
					{iconOnly && label && <VisuallyHidden>{label}</VisuallyHidden>}
					{slot(endSlot, endSlotOffsets[size])}
				</>
			),
		},
	});

	return (
		<Tooltip.Root disabled={!hasTooltip}>
			<Tooltip.Trigger
				render={element}
				{...stylex.props(hasTooltip && badgeParts.tooltipTrigger)}
			/>
			<Tooltip.Popup positionerProps={{ side: "inline-start" }}>{tooltipText}</Tooltip.Popup>
		</Tooltip.Root>
	);
}

const badgeParts = stylex.create({
	root: {
		overflow: "hidden",
		alignItems: "center",
		boxSizing: "border-box",
		display: "inline-flex",
		flexShrink: 1,
		fontWeight: tokens["--font-weight-medium"],
		justifyContent: "center",
		textDecorationLine: {
			"[href]": "underline",
			default: "none",
		},
		textUnderlineOffset: "0.16em",
		verticalAlign: "middle",
		whiteSpace: "nowrap",
		maxWidth: "fit-content",
		minWidth: 0,
	},
	slot: {
		placeContent: "center",
		alignItems: "center",
		color: "currentColor",
		display: "grid",
		flexShrink: 0,
		fontSize: "1em",
		lineHeight: 0,
		pointerEvents: "none",
		height: "1em",
		width: "1em",
	},
	label: {
		overflow: "hidden",
		display: "block",
		textOverflow: "ellipsis",
		whiteSpace: "nowrap",
		minWidth: 0,
	},
	tooltipTrigger: {
		cursor: "help",
	},
});

const slotColors = stylex.create({
	accent: {
		color: tokens["--fill-accent"],
	},
	error: {
		color: tokens["--fill-error"],
	},
	neutral: {
		color: tokens["--fill-neutral"],
	},
	warning: {
		color: tokens["--fill-warning"],
	},
	success: {
		color: tokens["--fill-success"],
	},
});

const labeledSlotSizes = stylex.create({
	xs: { fontSize: "0.75rem" },
	sm: { fontSize: "0.875rem" },
	md: { fontSize: "0.875rem" },
});

const iconOnlySlotSizes = stylex.create({
	xs: { fontSize: "0.75rem" },
	sm: { fontSize: "1rem" },
	md: { fontSize: "1rem" },
});

const startSlotOffsets = stylex.create({
	xs: { marginInlineStart: "-0.125em" },
	sm: { marginInlineStart: "-0.2em" },
	md: { marginInlineStart: "-0.25em" },
});

const endSlotOffsets = stylex.create({
	xs: { marginInlineEnd: "-0.2em" },
	sm: { marginInlineEnd: "-0.2em" },
	md: { marginInlineEnd: "-0.25em" },
});

const variantAppearance = stylex.create({
	elevated: {
		backgroundColor: tokens["--surface"],
		boxShadow: tokens["--shadow-xs"],
	},
});

const hueColors = stylex.create({
	"accent-subtle": {
		backgroundColor: tokens["--bg-accent-hover"],
		color: tokens["--fg-accent"],
	},
	"accent-elevated": {
		color: tokens["--fg-accent"],
	},
	"accent-solid": {
		backgroundColor: tokens["--bg-primary"],
		color: tokens["--fg-accent-contrast"],
	},
	"error-subtle": {
		backgroundColor: tokens["--bg-error"],
		color: tokens["--fg-error"],
	},
	"error-elevated": {
		color: tokens["--fg-error"],
	},
	"error-solid": {
		backgroundColor: tokens["--bg-error-primary"],
		color: tokens["--fg-error-contrast"],
	},
	"warning-subtle": {
		backgroundColor: tokens["--bg-warning-subtle"],
		color: tokens["--fg-warning"],
	},
	"warning-elevated": {
		color: tokens["--fg-warning"],
	},
	"warning-solid": {
		backgroundColor: tokens["--bg-warning-primary"],
		color: tokens["--fg-warning-contrast"],
	},
	"success-subtle": {
		backgroundColor: tokens["--bg-success"],
		color: tokens["--fg-success"],
	},
	"success-elevated": {
		color: tokens["--fg-success"],
	},
	"success-solid": {
		backgroundColor: tokens["--bg-success-primary"],
		color: tokens["--fg-success-contrast"],
	},
	"neutral-subtle": {
		backgroundColor: tokens["--color-gray-c3"],
		color: tokens["--fg-muted"],
	},
	"neutral-elevated": {
		color: tokens["--fg"],
	},
	"neutral-solid": {
		backgroundColor: tokens["--bg-neutral"],
		color: tokens["--fg-neutral-contrast"],
	},
});

const sizeVariants = stylex.create({
	xs: {
		borderRadius: tokens["--radius-xs"],
		gap: tokens["--space-0-5"],
		paddingInline: tokens["--space-1"],
		fontSize: "11px",
		letterSpacing: tokens["--letter-spacing-1"],
		lineHeight: tokens["--space-4"],
		height: tokens["--space-4"],
	},
	sm: {
		borderRadius: tokens["--radius-xs"],
		gap: tokens["--space-1"],
		paddingInline: tokens["--space-1"],
		fontSize: "11px",
		letterSpacing: tokens["--letter-spacing-1"],
		lineHeight: tokens["--space-4"],
		height: tokens["--space-4"],
	},
	md: {
		borderRadius: tokens["--radius-sm"],
		gap: tokens["--space-1"],
		paddingInline: tokens["--space-1-5"],
		fontSize: tokens["--font-size-1"],
		letterSpacing: tokens["--letter-spacing-1"],
		lineHeight: tokens["--space-5"],
		height: tokens["--space-5"],
	},
});

const shapeVariants = stylex.create({
	default: {
		cornerShape: "superellipse(1.2)",
	},
	pill: {
		borderRadius: tokens["--radius-full"],
	},
	circle: {
		borderRadius: tokens["--radius-full"],
		paddingInline: 0,
		aspectRatio: 1,
	},
	square: {
		borderRadius: tokens["--radius-xs"],
		paddingInline: 0,
		aspectRatio: 1,
	},
});
