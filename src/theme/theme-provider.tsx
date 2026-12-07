import { useRender } from "@base-ui/react/use-render";
import * as stylex from "@stylexjs/stylex";
import type { StyleXStyles } from "@stylexjs/stylex";
import {
	useContext,
	useLayoutEffect,
	useRef,
	useSyncExternalStore,
	type CSSProperties,
	type Ref,
	type ReactNode,
} from "react";
import { tokens } from "@/theme/tokens.stylex";
import {
	ThemeContext,
	type ResolvedThemeMode,
	type ThemeContextValue,
	type ThemeMode,
	type ThemeName,
} from "./theme-context";
import { themeStyles } from "./themes.stylex";
import { attrJoin } from "@/utils/attr-join";

type ThemeProviderState = {
	mode: ThemeMode;
	theme: ThemeName;
};

export type ThemeProviderProps = Omit<
	useRender.ComponentProps<"div", ThemeProviderState>,
	"children" | "ref" | "style"
> & {
	children?: ReactNode;
	mode?: ThemeMode;
	ref?: Ref<HTMLElement>;
	style?: StyleXStyles;
	theme?: ThemeName;
};

export function ThemeProvider({
	children,
	className,
	mode: modeProp,
	ref,
	render,
	style,
	theme: themeProp,
	...props
}: ThemeProviderProps) {
	const parentTheme = useContext(ThemeContext);
	const systemMode = useSyncExternalStore(subscribeToSystemMode, getSystemMode, getServerMode);
	const theme = themeProp ?? parentTheme?.theme ?? "default";
	const mode = modeProp ?? parentTheme?.mode ?? "system";
	const resolvedMode = mode === "system" ? systemMode : mode;
	const owner = useRef(Symbol("ThemeProvider"));
	const themeSx = [themeStyles[theme], providerStyles.root, providerStyles[resolvedMode]];
	const owned = stylex.props(themeSx);
	const host = stylex.props(themeSx, style);

	// Root providers also theme the document so body-level portals inherit them.
	const isRoot = parentTheme === null;
	useLayoutEffect(() => {
		if (!isRoot) return;
		const registration = {
			className: owned.className,
			mode,
			resolvedMode,
			style: owned.style,
			theme,
		};
		return registerDocumentTheme(owner.current, registration);
	}, [isRoot, mode, owned.className, owned.style, resolvedMode, theme]);

	const element = useRender<ThemeProviderState, HTMLElement>({
		defaultTagName: "div",
		ref,
		render,
		state: { mode, theme },
		props: {
			...props,
			children,
			className: attrJoin(host.className, className) || undefined,
			style: host.style,
			"data-mode": mode,
			"data-theme": theme,
		},
	});

	return (
		<ThemeContext.Provider value={{ mode, resolvedMode, theme }}>{element}</ThemeContext.Provider>
	);
}

const darkQuery = "(prefers-color-scheme: dark)";

function subscribeToSystemMode(onStoreChange: () => void) {
	const query = window.matchMedia(darkQuery);
	query.addEventListener("change", onStoreChange);
	return () => query.removeEventListener("change", onStoreChange);
}

function getSystemMode(): ResolvedThemeMode {
	return window.matchMedia(darkQuery).matches ? "dark" : "light";
}

function getServerMode(): ResolvedThemeMode {
	return "light";
}

type DocumentTheme = ThemeContextValue & {
	className: string | undefined;
	style: CSSProperties | undefined;
};

type OriginalDocumentTheme = {
	classNames: Set<string>;
	mode: string | null;
	styles: Map<string, { priority: string; value: string }>;
	theme: string | null;
};

/** The most recently registered root theme owns the document; the original state returns after the last. */
const registrations = new Map<symbol, DocumentTheme>();
let original: OriginalDocumentTheme | null = null;
let appliedClassNames: string[] = [];
let appliedStyles = new Map<string, string>();

function registerDocumentTheme(owner: symbol, registration: DocumentTheme) {
	registrations.set(owner, registration);
	applyDocumentTheme();
	return () => {
		if (registrations.get(owner) !== registration) return;
		registrations.delete(owner);
		applyDocumentTheme();
	};
}

function applyDocumentTheme() {
	const root = document.documentElement;
	const active = [...registrations.values()].at(-1);
	original ??= {
		classNames: new Set(root.classList),
		mode: root.getAttribute("data-mode"),
		styles: new Map(),
		theme: root.getAttribute("data-theme"),
	};
	const { classNames, styles } = original;
	const nextClassNames = active?.className?.split(/\s+/).filter(Boolean) ?? [];
	const nextStyles = new Map(
		active
			? Object.entries({ ...active.style, colorScheme: active.resolvedMode }).map(
					([property, value]) => [toCssProperty(property), String(value)],
				)
			: [],
	);

	for (const name of appliedClassNames) {
		if (!nextClassNames.includes(name) && !classNames.has(name)) root.classList.remove(name);
	}
	root.classList.add(...nextClassNames);
	for (const property of appliedStyles.keys()) {
		const saved = styles.get(property);
		if (nextStyles.has(property)) continue;
		if (saved?.value) root.style.setProperty(property, saved.value, saved.priority);
		else root.style.removeProperty(property);
	}
	for (const [property, value] of nextStyles) {
		if (!styles.has(property)) {
			const priority = root.style.getPropertyPriority(property);
			styles.set(property, { priority, value: root.style.getPropertyValue(property) });
		}
		root.style.setProperty(property, value);
	}
	appliedClassNames = nextClassNames;
	appliedStyles = nextStyles;

	const theme = active?.theme ?? original.theme;
	const mode = active?.mode ?? original.mode;
	setAttribute(root, "data-theme", theme);
	setAttribute(root, "data-mode", mode);
	if (!active) original = null;
}

function setAttribute(element: HTMLElement, name: string, value: string | null) {
	if (value === null) element.removeAttribute(name);
	else element.setAttribute(name, value);
}

function toCssProperty(property: string) {
	return property.startsWith("--")
		? property
		: property.replace(/[A-Z]/g, (character) => `-${character.toLowerCase()}`);
}

const providerStyles = stylex.create({
	root: {
		color: tokens["--fg"],
		fontFamily: tokens["--font-family-sans"],
	},
	dark: { colorScheme: "dark" },
	light: { colorScheme: "light" },
});
