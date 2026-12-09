import { useLayoutEffect, useState } from "react";

export type ScrollFadeAxis = "x" | "y";

export type UseScrollFadeOptions = {
	/** Which axis to gate the fade class on. Defaults to `"y"`. */
	axis?: ScrollFadeAxis;
	/** Remeasure when this identity changes (for example a controlled value without an `input` event). */
	contentKey?: unknown;
};

const SCROLL_FADE_CLASS = {
	x: "xyz-scroll-fade-x",
	y: "xyz-scroll-fade-y",
} satisfies Record<ScrollFadeAxis, string>;

const measureEvents = ["scroll", "input", "focus", "blur"] as const;

/** Subpixel layouts can report 1px of false overflow. */
const OVERFLOW_EPSILON_PX = 1;

/**
 * Gates `xyz-scroll-fade-*` on real overflow so scroll-timeline fill and the
 * static fallback do not leave edge masks when content fits (for example after
 * `field-sizing: content` expands a textarea on focus).
 */
export function useScrollFade<ElementType extends HTMLElement = HTMLElement>({
	axis = "y",
	contentKey,
}: UseScrollFadeOptions = {}) {
	const [element, setElement] = useState<ElementType | null>(null);
	const [overflow, setOverflow] = useState(false);

	useLayoutEffect(() => {
		if (!element) return;
		let frame = 0;
		const measure = () => {
			cancelAnimationFrame(frame);
			frame = requestAnimationFrame(() =>
				setOverflow(
					axis === "x"
						? element.scrollWidth - element.clientWidth > OVERFLOW_EPSILON_PX
						: element.scrollHeight - element.clientHeight > OVERFLOW_EPSILON_PX,
				),
			);
		};
		const observer = new ResizeObserver(measure);
		observer.observe(element);
		for (const type of measureEvents) element.addEventListener(type, measure, { passive: true });
		measure();
		return () => {
			cancelAnimationFrame(frame);
			observer.disconnect();
			for (const type of measureEvents) element.removeEventListener(type, measure);
		};
	}, [axis, contentKey, element]);

	const overflowing = element !== null && overflow;
	return {
		className: overflowing ? SCROLL_FADE_CLASS[axis] : undefined,
		overflowing,
		ref: setElement,
	};
}
