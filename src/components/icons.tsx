import { IconDiamondFill, IconEllipsis, IconSlash, IconStar, IconStarFill } from "fyicons";
import type { ComponentProps, ReactNode } from "react";

export type IconProps = Omit<ComponentProps<"svg">, "size"> & {
	size?: number | string;
};

/** Square glyph whose `size` sets width and height; caller props win. */
function glyph(
	attributes: ComponentProps<"svg"> & { "data-slot"?: string; "data-glyph"?: string },
	children: ReactNode,
) {
	return function Glyph({ size = 16, ...props }: IconProps) {
		return (
			<svg width={size} height={size} {...attributes} {...props}>
				{children}
			</svg>
		);
	};
}

const decorative = { "aria-hidden": true, focusable: "false", "data-slot": "icon" } as const;
const filled = {
	...decorative,
	viewBox: "0 0 24 24",
	fill: "currentColor",
	strokeWidth: 2,
} as const;
const rounded = { strokeLinecap: "round", strokeLinejoin: "round" } as const;

export const Icon = {
	Caret: glyph(
		{ viewBox: "0 0 16 16", fill: "none" },
		<path d="M8 11L4 7H12L8 11Z" fill="currentColor" />,
	),
	Checkmark: glyph(
		{
			...decorative,
			fill: "none",
			viewBox: "0 0 24 24",
			strokeWidth: 2.5,
			stroke: "currentColor",
			"data-glyph": "indicator",
		},
		<path {...rounded} d="m4.5 12.75 6 6 9-13.5" />,
	),
	ChevronDown: glyph(
		{ viewBox: "0 0 16 16", fill: "currentColor" },
		<path d="M4 6L8 10L12 6" fill="none" stroke="currentColor" strokeWidth={1.5} {...rounded} />,
	),
	Dot: glyph({ ...filled, "data-glyph": "circular" }, <circle cx="12" cy="12" r="6" />),
	Minus: glyph(
		{ ...filled, stroke: "currentColor", "data-glyph": "indicator" },
		<path {...rounded} d="M5 12h14" />,
	),
	More: IconEllipsis,
	Circle: glyph(
		{ ...filled, stroke: "currentColor", "data-glyph": "circular" },
		<circle cx="12" cy="12" r="8" />,
	),
	Square: glyph(
		{ ...filled, stroke: "currentColor" },
		<rect width="16" height="16" x="4" y="4" rx="2" />,
	),
	Triangle: glyph(
		{ ...filled, stroke: "currentColor", "data-glyph": "triangle" },
		<path {...rounded} d="M12 4.5 20.5 19.5h-17Z" />,
	),
	Diamond: IconDiamondFill,
	GithubLogo: glyph(
		{ viewBox: "0 0 16 16", "data-slot": "icon", "data-glyph": "circle" },
		<g>
			<path
				fill="currentColor"
				fillRule="evenodd"
				d="M8 .13c-4.42 0-8 3.6-8 8.07 0 3.57 2.3 6.58 5.47 7.65.4.08.55-.17.55-.39L6 13.96c-2.23.49-2.7-.95-2.7-.95-.35-.94-.88-1.18-.88-1.18-.73-.5.05-.5.05-.5.8.06 1.23.84 1.23.84.72 1.22 1.87.88 2.33.66.07-.52.28-.88.5-1.08-1.77-.19-3.64-.88-3.64-3.98 0-.88.32-1.6.82-2.16-.07-.2-.35-1.03.08-2.14 0 0 .68-.21 2.2.83a7.7 7.7 0 0 1 4 0c1.53-1.04 2.2-.83 2.2-.83.45 1.11.17 1.94.09 2.14.52.56.82 1.28.82 2.16 0 3.1-1.87 3.78-3.66 3.98.3.26.54.74.54 1.5v2.21c0 .22.14.47.54.4A8.1 8.1 0 0 0 16 8.2 8 8 0 0 0 8 .13"
				clipRule="evenodd"
			/>
		</g>,
	),
	Slash: IconSlash,
	Star: IconStar,
	StarFilled: IconStarFill,
} as const;
