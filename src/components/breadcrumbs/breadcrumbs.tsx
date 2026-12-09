import { IconSlash } from "fyicons";
import * as stylex from "@stylexjs/stylex";
import { type ComponentProps, type ReactNode } from "react";
import { CopyButton } from "@/components/copy-button/copy-button";
import type { LinkColor } from "@/components/link/link";
import { Loader } from "@/components/loader/loader";
import { shimmerTextStyles } from "@/styles/recipes/shimmer-text.stylex";
import { rootProps, type BaseStyleProps, type RootStyleProps } from "@/styles/props/base";
import { tokens } from "@/theme/tokens.stylex";

type PartStyleProps = BaseStyleProps & { className?: string };
type SlotProps = { startSlot?: ReactNode; endSlot?: ReactNode };

export type BreadcrumbsSize = "sm" | "md";

export type BreadcrumbsRootProps = Omit<ComponentProps<"nav">, keyof RootStyleProps> &
	RootStyleProps & {
		size?: BreadcrumbsSize;
		label?: string;
	};

export type BreadcrumbsLinkProps = Omit<ComponentProps<"a">, "className" | "style"> &
	PartStyleProps &
	SlotProps & {
		color?: LinkColor;
	};

export type BreadcrumbsCurrentProps = Omit<ComponentProps<"span">, "className" | "style"> &
	PartStyleProps &
	SlotProps & {
		loading?: boolean;
	};

export type BreadcrumbsSeparatorProps = Omit<ComponentProps<"li">, "className" | "style"> &
	PartStyleProps;

export type BreadcrumbsCopyProps = Omit<
	ComponentProps<"button">,
	"children" | "className" | "onClick" | "style"
> &
	PartStyleProps & {
		label?: string;
		text: string;
	};

export type BreadcrumbsClipboardProps = BreadcrumbsCopyProps;

function Root({ children, label = "Breadcrumbs", size = "sm", ...props }: BreadcrumbsRootProps) {
	return (
		<nav aria-label={label} {...rootProps(props, parts.root, breadcrumbSizes[size])}>
			<ol {...stylex.props(parts.list)}>{children}</ol>
		</nav>
	);
}

function Link({ children, startSlot, endSlot, color = "accent", ...props }: BreadcrumbsLinkProps) {
	return (
		<li {...stylex.props(parts.item)}>
			<a
				data-component="breadcrumb-link"
				data-color={color}
				{...rootProps(props, parts.item, parts.link)}
			>
				<Slot slot={startSlot} />
				<span {...stylex.props(parts.label)}>{children}</span>
				<Slot slot={endSlot} />
			</a>
		</li>
	);
}

function Current({ children, endSlot, loading, startSlot, ...props }: BreadcrumbsCurrentProps) {
	return (
		<li {...stylex.props(parts.item)}>
			<span
				aria-current={loading ? undefined : "page"}
				aria-busy={loading || undefined}
				{...rootProps(props, parts.item, parts.current, loading && parts.loadingCurrent)}
			>
				<Slot slot={startSlot} />
				{loading ? (
					<>
						<Loader aria-hidden />
						<span {...stylex.props(parts.label, shimmerTextStyles.effect)}>Loading…</span>
					</>
				) : (
					<span {...stylex.props(parts.label)}>{children}</span>
				)}
				<Slot slot={endSlot} />
			</span>
		</li>
	);
}

function Separator({ children, ...props }: BreadcrumbsSeparatorProps) {
	return (
		<li aria-hidden {...rootProps(props, parts.separator)}>
			{children ?? <IconSlash size="1.25em" />}
		</li>
	);
}

function Copy({ label = "Copy breadcrumb link", text, ...props }: BreadcrumbsCopyProps) {
	return (
		<li {...stylex.props(parts.item)}>
			<CopyButton
				{...props}
				aria-label={label}
				size="xs"
				tooltip={label}
				value={text}
				variant="ghost"
			/>
		</li>
	);
}

function Slot({ slot }: { slot: ReactNode }) {
	if (slot == null || typeof slot === "boolean") return null;
	return (
		<span aria-hidden {...stylex.props(parts.slot)}>
			{slot}
		</span>
	);
}

const parts = stylex.create({
	root: {
		"--_breadcrumbs-gap": tokens["--space-1"],
		color: tokens["--fg-muted"],
		minWidth: 0,
	},
	list: {
		margin: 0,
		padding: 0,
		gap: tokens["--space-1"],
		listStyle: "none",
		alignItems: "center",
		display: "flex",
		flexWrap: "wrap",
		minWidth: 0,
	},
	item: {
		gap: "var(--_breadcrumbs-gap)",
		alignItems: "center",
		display: "inline-flex",
		minWidth: 0,
	},
	link: {
		color: {
			default: tokens["--fg-muted"],
			":hover": tokens["--fg"],
		},
		isolation: "isolate",
		position: "relative",
		"::before": {
			borderRadius: tokens["--radius-xs"],
			insetBlock: -2,
			insetInline: -4,
			backgroundColor: {
				default: "transparent",
				":hover": "color-mix(in srgb, currentColor 10%, transparent)",
			},
			content: '" "',
			position: "absolute",
			zIndex: 1,
		},
	},
	current: {
		gap: "var(--_breadcrumbs-gap)",
		alignItems: "center",
		color: tokens["--fg"],
		display: "inline-flex",
		minWidth: 0,
	},
	loadingCurrent: {
		color: tokens["--fg-subtle"],
	},
	separator: {
		alignItems: "center",
		color: tokens["--border-input"],
		display: "inline-flex",
		flexShrink: 0,
		justifyContent: "center",
	},
	slot: {
		fill: tokens["--fg-subtle"],
		alignItems: "center",
		color: "currentColor",
		display: "inline-flex",
		flexShrink: 0,
		justifyContent: "center",
		height: "1em",
		width: "1em",
	},
	label: {
		overflow: "hidden",
		textOverflow: "ellipsis",
		whiteSpace: "nowrap",
		minWidth: 0,
	},
});

const breadcrumbSizes = stylex.create({
	sm: {
		"--_breadcrumbs-gap": tokens["--space-0-5"],
		fontSize: tokens["--font-size-1"],
		letterSpacing: tokens["--letter-spacing-1"],
		lineHeight: tokens["--line-height-1"],
	},
	md: {
		"--_breadcrumbs-gap": tokens["--space-1"],
		fontSize: tokens["--font-size-2"],
		letterSpacing: tokens["--letter-spacing-2"],
		lineHeight: tokens["--line-height-2"],
	},
});

export const Breadcrumbs = {
	Root,
	Link,
	Current,
	Separator,
	Copy,
	Clipboard: Copy,
} as const;
