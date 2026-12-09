// React 18 support for the design-sync bundle. A host page may supply React 18,
// which never hands a function component its `ref` prop. There, each component
// is wrapped in forwardRef, which passes it on. On React 19 nothing is wrapped.
import { forwardRef, version } from "react";
import { Fragment, jsx as reactJsx, jsxs as reactJsxs } from "react/jsx-runtime";

const needsWrapper = Number.parseInt(version, 10) < 19;
const wrapped = new WeakMap();

export function withRef(type) {
	if (!needsWrapper || typeof type !== "function" || type.prototype?.isReactComponent) return type;
	let result = wrapped.get(type);
	if (!result) {
		result = forwardRef((props, ref) => type(ref === null ? props : { ...props, ref }));
		result.displayName = type.displayName ?? type.name;
		wrapped.set(type, result);
	}
	return result;
}

/** Wraps a component, or each part of a compound such as Field. */
export function exported(value) {
	if (typeof value === "function") return withRef(value);
	if (!needsWrapper || value.$$typeof) return value;
	return Object.fromEntries(Object.entries(value).map(([key, part]) => [key, withRef(part)]));
}

export const jsx = (type, props, key) => reactJsx(withRef(type), props, key);
export const jsxs = (type, props, key) => reactJsxs(withRef(type), props, key);
export { Fragment };
