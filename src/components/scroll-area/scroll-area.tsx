import { ScrollArea as BaseScrollArea } from "@base-ui/react/scroll-area";
import * as stylex from "@stylexjs/stylex";
import type { ReactNode, Ref } from "react";
import { rootProps, type RootStyleProps } from "@/styles/props/base";
import { tokens } from "@/theme/tokens.stylex";

export type ScrollAreaProps = Omit<BaseScrollArea.Root.Props, "children" | keyof RootStyleProps> &
	RootStyleProps & {
		children: ReactNode;
		label?: string;
		viewportRef?: Ref<HTMLDivElement>;
		/** Removes the viewport edge fade mask. @default false */
		disableFade?: boolean;
		orientation?: "vertical" | "horizontal" | "both";
		/** Controls when the scrollbar is visible. @default "hover" */
		showScrollbar?: "always" | "scroll" | "hover";
		size?: "fill" | "content";
	};

const axes = {
	vertical: ["vertical"],
	horizontal: ["horizontal"],
	both: ["vertical", "horizontal"],
} as const;

export function ScrollArea({
	children,
	label,
	viewportRef,
	disableFade = false,
	orientation = "vertical",
	showScrollbar = "hover",
	size = "fill",
	...props
}: ScrollAreaProps) {
	const viewportSx = stylex.props(parts.viewport, !disableFade && parts.fade);

	return (
		<BaseScrollArea.Root {...rootProps(props, parts.root, sizeVariants[size])}>
			<BaseScrollArea.Viewport
				ref={viewportRef}
				aria-label={label}
				role={label ? "group" : undefined}
				style={(state) => ({
					...viewportSx.style,
					overflowX: orientation !== "vertical" && state.hasOverflowX ? "scroll" : "hidden",
					overflowY: orientation !== "horizontal" && state.hasOverflowY ? "scroll" : "hidden",
				})}
				className={viewportSx.className}
			>
				<BaseScrollArea.Content {...stylex.props(parts.content)}>{children}</BaseScrollArea.Content>
			</BaseScrollArea.Viewport>
			{axes[orientation].map((axis) => (
				<BaseScrollArea.Scrollbar
					key={axis}
					orientation={axis}
					{...stylex.props(
						parts.scrollbar,
						scrollbarVisibilities[showScrollbar],
						scrollbarOrientations[axis],
					)}
				>
					<BaseScrollArea.Thumb {...stylex.props(parts.thumb, thumbOrientationVariants[axis])} />
				</BaseScrollArea.Scrollbar>
			))}
			{orientation === "both" && <BaseScrollArea.Corner {...stylex.props(parts.corner)} />}
		</BaseScrollArea.Root>
	);
}

const parts = stylex.create({
	root: {
		overflow: "hidden",
		position: "relative",
	},
	viewport: {
		minBlockSize: 0,
		scrollbarWidth: "none",
		height: "100%",
		maxHeight: "inherit",
		overscrollBehaviorX: "contain",
		width: "100%",
	},
	content: {
		"--scroll-area-overflow-x-end": "inherit",
		"--scroll-area-overflow-x-start": "inherit",
		"--scroll-area-overflow-y-end": "inherit",
		"--scroll-area-overflow-y-start": "inherit",
		overscrollBehaviorX: "contain",
	},
	fade: {
		maskComposite: "intersect",
		maskImage:
			"linear-gradient(to right, transparent 0, black min(40px, var(--scroll-area-overflow-x-start)), black calc(100% - min(40px, var(--scroll-area-overflow-x-end, 40px))), transparent 100%), linear-gradient(to bottom, transparent 0, black min(40px, var(--scroll-area-overflow-y-start)), black calc(100% - min(40px, var(--scroll-area-overflow-y-end, 40px))), transparent 100%)",
		maskRepeat: "no-repeat",
	},
	scrollbar: {
		borderRadius: tokens["--radius-full"],
		backgroundColor: tokens["--fill-track"],
		display: "flex",
		position: "absolute",
		touchAction: "none",
		userSelect: "none",
	},
	thumb: {
		borderRadius: tokens["--radius-full"],
		backgroundColor: {
			default: tokens["--fill-neutral"],
			":active": tokens["--fg-subtle"],
		},
		transitionDuration: tokens["--motion-duration-short"],
		transitionProperty: "background-color, width",
		transitionTimingFunction: tokens["--motion-ease-out"],
	},
	corner: {
		insetInlineEnd: 0,
		position: "absolute",
		bottom: 0,
		height: "10px",
		width: "10px",
	},
});

const scrollbarVisibilities = stylex.create({
	always: {
		opacity: 1,
		pointerEvents: "auto",
	},
	scroll: {
		opacity: {
			"[data-scrolling]": 1,
			default: 0,
		},
		pointerEvents: {
			"[data-scrolling]": "auto",
			default: "none",
		},
		transitionDuration: {
			"[data-scrolling]": "0ms",
			default: tokens["--motion-duration-short"],
		},
		transitionProperty: "opacity",
		transitionTimingFunction: tokens["--motion-ease-out"],
	},
	hover: {
		opacity: {
			"[data-hovering]": 1,
			"[data-scrolling]": 1,
			default: 0,
		},
		pointerEvents: {
			"[data-hovering]": "auto",
			"[data-scrolling]": "auto",
			default: "none",
		},
		transitionDuration: {
			"[data-scrolling]": "0ms",
			default: tokens["--motion-duration-short"],
		},
		transitionProperty: "opacity",
		transitionTimingFunction: tokens["--motion-ease-out"],
	},
});

const scrollbarOrientations = stylex.create({
	vertical: {
		insetBlock: 0,
		marginBlock: tokens["--space-2"],
		marginInline: "3px",
		insetInlineEnd: 0,
		justifyContent: "center",
	},
	horizontal: {
		insetInline: 0,
		marginBlock: "3px",
		marginInline: tokens["--space-2"],
		alignItems: "center",
		justifyContent: "flex-start",
		bottom: 0,
	},
});

const thumbOrientationVariants = stylex.create({
	vertical: {
		minHeight: "36px",
		width: {
			default: "4px",
			":hover": "6px",
		},
	},
	horizontal: {
		height: {
			default: "4px",
			":hover": "6px",
		},
		minWidth: "36px",
	},
});

const sizeVariants = stylex.create({
	fill: {
		height: "100%",
	},
	content: {
		height: "auto",
	},
});
