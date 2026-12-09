import { type Ref, type RefCallback, useCallback } from "react";

/** Stable ref callback that assigns both refs and runs their React 19 cleanups together. */
export function useMergedRefs<T>(
	firstRef: Ref<T> | undefined,
	secondRef: Ref<T> | undefined,
): RefCallback<T> {
	return useCallback(
		(value: T | null) => {
			const cleanups = [setRef(firstRef, value), setRef(secondRef, value)];
			return () => {
				for (const cleanup of cleanups) cleanup?.();
			};
		},
		[firstRef, secondRef],
	);
}

function setRef<T>(ref: Ref<T> | undefined, value: T | null) {
	if (typeof ref === "function") {
		const cleanup = ref(value);
		return typeof cleanup === "function" ? cleanup : () => ref(null);
	}
	if (ref) {
		ref.current = value;
		return () => {
			ref.current = null;
		};
	}
}
