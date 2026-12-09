import { type RefCallback, useCallback, useState } from "react";

export type UseTextTruncationOptions = {
	/** Lines allowed by the consumer's truncation styles. Zero disables measurement. */
	maxLines?: number;
	/** Collapse whitespace in `fullText`, which is useful for tooltip copy. */
	normalizeWhitespace?: boolean;
};

type TruncationMeasurement = { fullText: string; isTruncated: boolean };

const emptyMeasurement: TruncationMeasurement = { fullText: "", isTruncated: false };

function measure(element: HTMLElement, maxLines: number, normalizeWhitespace: boolean) {
	const text = element.textContent ?? "";
	const range = document.createRange();
	range.selectNodeContents(element);
	return {
		fullText: normalizeWhitespace ? text.replace(/\s+/g, " ").trim() : text,
		isTruncated:
			maxLines === 1
				? element.scrollWidth > element.clientWidth
				: range.getBoundingClientRect().height > element.clientHeight,
	};
}

/**
 * Reports whether rendered text is clipped while leaving truncation UI to its consumer.
 * Re-measures when the element resizes, its contents change, or fonts finish loading.
 */
export function useTextTruncation<ElementType extends HTMLElement = HTMLElement>({
	maxLines = 1,
	normalizeWhitespace = false,
}: UseTextTruncationOptions = {}): TruncationMeasurement & { ref: RefCallback<ElementType> } {
	const [measurement, setMeasurement] = useState(emptyMeasurement);

	const ref = useCallback<RefCallback<ElementType>>(
		(element) => {
			if (!element || maxLines <= 0) {
				setMeasurement(emptyMeasurement);
				return;
			}
			const update = () => {
				const next = measure(element, maxLines, normalizeWhitespace);
				setMeasurement((current) =>
					current.fullText === next.fullText && current.isTruncated === next.isTruncated
						? current
						: next,
				);
			};
			const resizeObserver = new ResizeObserver(update);
			const mutationObserver = new MutationObserver(update);
			resizeObserver.observe(element);
			mutationObserver.observe(element, { characterData: true, childList: true, subtree: true });
			document.fonts.addEventListener("loadingdone", update);
			update();
			return () => {
				resizeObserver.disconnect();
				mutationObserver.disconnect();
				document.fonts.removeEventListener("loadingdone", update);
			};
		},
		[maxLines, normalizeWhitespace],
	);

	return { ...measurement, ref };
}
