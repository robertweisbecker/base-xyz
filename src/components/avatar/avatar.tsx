import { Avatar as BaseAvatar } from "@base-ui/react/avatar";
import * as stylex from "@stylexjs/stylex";
import { IconPersonFill } from "fyicons";
import type { ReactNode } from "react";
import { Tooltip } from "@/components/tooltip/tooltip";
import { breakpointRanges } from "@/styles/constants.stylex";
import { rootProps, type RootStyleProps } from "@/styles/props/base";
import { focusRing } from "@/styles/recipes/focus";
import { tokens } from "@/theme/tokens.stylex";

const avatarSizeTokens = {
	4: tokens["--space-4"],
	5: tokens["--space-5"],
	6: tokens["--space-6"],
	7: tokens["--space-7"],
	8: tokens["--space-8"],
	9: tokens["--space-9"],
	10: tokens["--space-10"],
	12: tokens["--space-12"],
	16: tokens["--space-16"],
} as const;
const breakpointKeys = ["xs", "sm", "md", "lg", "xl", "xxl"] as const;

export type AvatarSize = keyof typeof avatarSizeTokens;
export type AvatarResponsiveSize = Partial<
	Record<"default" | (typeof breakpointKeys)[number], AvatarSize>
>;
export type AvatarShape = keyof typeof shapeVariants;

export type AvatarProps = Omit<BaseAvatar.Root.Props, "children" | keyof RootStyleProps> &
	RootStyleProps & {
		/** Image URL. */
		image?: string;
		/** Alt text when there is no name. */
		imageAlt?: string;
		/** Explicit icon, takes precedence over auto-initials. */
		icon?: ReactNode;
		/** Explicit initials to override icon and auto-initials. */
		initials?: string;
		name?: string;
		size?: AvatarSize | AvatarResponsiveSize;
		shape?: AvatarShape;
	};

const firstLetter = (word = "") => Array.from(word)[0] ?? "";

function deriveInitials(name: string) {
	const words = name ? name.split(" ") : [];
	return `${firstLetter(words[0])}${words.length > 1 ? firstLetter(words.at(-1)) : ""}`.toLocaleUpperCase();
}

/** Initials render as text; an explicit or default icon is decorative. */
function fallbackContent(icon: ReactNode, initials: string) {
	const fallback = icon ?? (initials || <IconPersonFill size="1em" aria-hidden />);
	return typeof fallback === "string" ? (
		fallback
	) : (
		<span aria-hidden {...stylex.props(avatarParts.icon)}>
			{fallback}
		</span>
	);
}

/** Each breakpoint inherits the nearest smaller configured size. */
function sizeStyle(size: AvatarSize | AvatarResponsiveSize) {
	const sizes = typeof size === "number" ? { default: size } : size;
	let current = sizes.default ?? 8;
	const [xs, sm, md, lg, xl, xxl] = breakpointKeys.map((key) => {
		current = sizes[key] ?? current;
		return avatarSizeTokens[current];
	});
	return responsiveSizeStyles.size(avatarSizeTokens[sizes.default ?? 8], xs, sm, md, lg, xl, xxl);
}

export function Avatar({
	"aria-label": ariaLabel,
	icon,
	image,
	imageAlt,
	initials,
	name,
	render,
	role,
	shape = "circle",
	size = 8,
	tabIndex,
	...props
}: AvatarProps) {
	const normalizedName = name?.trim().replace(/\s+/gu, " ") ?? "";
	const hasName = normalizedName.length > 0;

	const element = (
		<BaseAvatar.Root
			aria-label={ariaLabel ?? (normalizedName || undefined)}
			render={render}
			role={role ?? (render == null && (ariaLabel || hasName) ? "img" : undefined)}
			tabIndex={tabIndex ?? (render == null && hasName ? 0 : undefined)}
			{...rootProps(
				props,
				avatarParts.root,
				focusRing.offsetInteractive,
				sizeStyle(size),
				shapeVariants[shape],
			)}
		>
			{image && (
				<BaseAvatar.Image
					alt={(!hasName && imageAlt) || ""}
					src={image}
					{...stylex.props(avatarParts.image)}
				/>
			)}
			<BaseAvatar.Fallback {...stylex.props(avatarParts.fallback)}>
				{fallbackContent(icon, initials?.trim() || deriveInitials(normalizedName))}
			</BaseAvatar.Fallback>
		</BaseAvatar.Root>
	);

	return (
		<Tooltip.Root disabled={!hasName}>
			<Tooltip.Trigger render={element} />
			<Tooltip.Popup>{normalizedName}</Tooltip.Popup>
		</Tooltip.Root>
	);
}

const avatarParts = stylex.create({
	fallback: {
		alignItems: "center",
		display: "flex",
		justifyContent: "center",
		height: "100%",
		width: "100%",
	},
	icon: {
		alignItems: "center",
		display: "inline-flex",
		fontSize: "1em",
		justifyContent: "center",
		lineHeight: 0,
	},
	image: {
		inset: 0,
		objectFit: "cover",
		position: "absolute",
		height: "100%",
		width: "100%",
	},
	root: {
		overflow: "hidden",
		alignItems: "center",
		backgroundImage: `linear-gradient(to bottom, ${tokens["--color-gray-p1"]}, ${tokens["--color-gray-p3"]})`,
		boxSizing: "border-box",
		color: tokens["--fg-neutral-contrast"],
		display: "inline-flex",
		flexShrink: 0,
		fontWeight: tokens["--font-weight-semibold"],
		isolation: "isolate",
		justifyContent: "center",
		outlineColor: tokens["--color-gray-p4"],
		outlineOffset: -1,
		outlineStyle: "solid",
		outlineWidth: 1,
		position: "relative",
		userSelect: "none",
		verticalAlign: "middle",
	},
});

const shapeVariants = stylex.create({
	circle: {
		borderRadius: tokens["--radius-full"],
	},
	rounded: {
		borderRadius: tokens["--radius-xs"],
	},
	square: {
		borderRadius: 0,
	},
});

const responsiveSizeStyles = stylex.create({
	size: (base, xs, sm, md, lg, xl, xxl) => ({
		fontSize: {
			default: `calc(${base} * 0.5)`,
			[breakpointRanges.xs]: `calc(${xs} * 0.5)`,
			[breakpointRanges.sm]: `calc(${sm} * 0.5)`,
			[breakpointRanges.md]: `calc(${md} * 0.5)`,
			[breakpointRanges.lg]: `calc(${lg} * 0.5)`,
			[breakpointRanges.xl]: `calc(${xl} * 0.5)`,
			[breakpointRanges.xxl]: `calc(${xxl} * 0.5)`,
		},
		height: {
			default: base,
			[breakpointRanges.xs]: xs,
			[breakpointRanges.sm]: sm,
			[breakpointRanges.md]: md,
			[breakpointRanges.lg]: lg,
			[breakpointRanges.xl]: xl,
			[breakpointRanges.xxl]: xxl,
		},
		width: {
			default: base,
			[breakpointRanges.xs]: xs,
			[breakpointRanges.sm]: sm,
			[breakpointRanges.md]: md,
			[breakpointRanges.lg]: lg,
			[breakpointRanges.xl]: xl,
			[breakpointRanges.xxl]: xxl,
		},
	}),
});
