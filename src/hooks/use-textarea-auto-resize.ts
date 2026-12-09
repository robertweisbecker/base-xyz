import { useCallback, useLayoutEffect, useRef } from "react";

export type TextareaAutoResizeOptions = {
	enabled: boolean;
	rows: number;
	minRows?: number;
	maxRows?: number;
};

type RowBounds = { enabled: boolean; minRows: number; maxRows: number | undefined };

function normalizeRows(value: number | undefined, fallback: number): number {
	return typeof value === "number" && Number.isFinite(value) && value > 0
		? Math.max(1, Math.round(value))
		: fallback;
}

function pixels(value: string): number {
	const parsed = Number.parseFloat(value);
	return Number.isFinite(parsed) ? parsed : 0;
}

function lineHeightOf({ fontSize, lineHeight }: CSSStyleDeclaration): number {
	if (lineHeight === "normal" || lineHeight === "") return pixels(fontSize) * 1.2;
	return lineHeight.endsWith("px") ? pixels(lineHeight) : pixels(lineHeight) * pixels(fontSize);
}

function resizeTextarea(
	textarea: HTMLTextAreaElement | null,
	{ enabled, minRows, maxRows }: RowBounds,
) {
	if (!enabled || !textarea) return;
	const style = window.getComputedStyle(textarea);
	const border = pixels(style.borderTopWidth) + pixels(style.borderBottomWidth);
	const padding = pixels(style.paddingTop) + pixels(style.paddingBottom);
	const isBorderBox = style.boxSizing === "border-box";
	const lineHeight = lineHeightOf(style);
	const boxSpacing = isBorderBox ? padding + border : 0;

	// Reset before reading scrollHeight so deleting content can shrink the control.
	textarea.style.height = "auto";
	const content = isBorderBox ? textarea.scrollHeight + border : textarea.scrollHeight - padding;
	const height = Math.max(content, lineHeight * minRows + boxSpacing);
	const maxHeight = maxRows === undefined ? Infinity : lineHeight * maxRows + boxSpacing;
	textarea.style.overflowY = height > maxHeight ? "auto" : "hidden";
	textarea.style.height = `${Math.min(height, maxHeight)}px`;
}

/** Grow a textarea while preserving a row-based minimum and optional maximum. */
export function useTextareaAutoResize({
	enabled,
	rows,
	minRows: minRowsProp,
	maxRows: maxRowsProp,
}: TextareaAutoResizeOptions) {
	const minRows = normalizeRows(minRowsProp, normalizeRows(rows, 1));
	const maxRowsValue = normalizeRows(maxRowsProp, 0);
	const maxRows = maxRowsValue > 0 ? Math.max(maxRowsValue, minRows) : undefined;
	const ref = useRef<HTMLTextAreaElement | null>(null);
	const bounds = useRef<RowBounds>({ enabled, minRows, maxRows });
	const resize = useCallback(() => resizeTextarea(ref.current, bounds.current), []);

	// Covers controlled values, typography changes, size changes, and caller styles.
	useLayoutEffect(() => {
		bounds.current = { enabled, minRows, maxRows };
		resize();
	});

	useLayoutEffect(() => {
		const textarea = ref.current;
		if (!enabled || !textarea) return;
		let lastWidth = textarea.clientWidth;
		const observer = new ResizeObserver(() => {
			if (textarea.clientWidth === lastWidth) return;
			lastWidth = textarea.clientWidth;
			resize();
		});
		// Form controls receive their default values after the reset event.
		const handleReset = (event: Event) => {
			if (event.target === textarea.form) requestAnimationFrame(resize);
		};
		observer.observe(textarea);
		textarea.ownerDocument.addEventListener("reset", handleReset, true);
		return () => {
			observer.disconnect();
			textarea.ownerDocument.removeEventListener("reset", handleReset, true);
			textarea.style.height = "";
			textarea.style.overflowY = "";
		};
	}, [enabled, resize]);

	return { minRows, maxRows, ref, resize };
}
