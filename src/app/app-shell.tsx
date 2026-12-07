import { Link as RouterLink, Outlet, useNavigate, useSearch } from "@tanstack/react-router";
import { IconAtomSpiral, IconMoon, IconSun } from "fyicons";

import * as stylex from "@stylexjs/stylex";
import { useEffect, useState } from "react";
import { IconButton, Navbar, Select, Separator } from "@/components";
import { textStyles } from "@/components/text/text.stylex";
import { media } from "@/styles/constants.stylex";
import { focusRing } from "@/styles/recipes/focus";
import {
	ThemeProvider,
	useTheme,
	type ResolvedThemeMode,
	type ThemeMode,
	type ThemeName,
} from "@/theme";
import { tokens } from "@/theme/tokens.stylex";

const themeIconSize = 16;
const themeModeStorageKey = "base-stylex-theme";
const themeBrandStorageKey = "base-stylex-theme-brand";

const themeBrandItems: { label: string; value: ThemeName }[] = [
	{ label: "Base", value: "default" },
	{ label: "MP", value: "mp" },
];

export function AppShell() {
	const navigate = useNavigate();
	const search = useSearch({ from: "__root__" });
	const [preferences, setPreferences] = useState(() => ({
		mode: search.mode ?? getStoredThemeMode(),
		sourceMode: search.mode,
		sourceTheme: search.theme,
		theme: search.theme ?? getStoredThemeBrand(),
	}));
	let currentPreferences = preferences;

	// Retain new URL preferences before children commit, without a state-setting effect.
	if (preferences.sourceMode !== search.mode || preferences.sourceTheme !== search.theme) {
		currentPreferences = {
			mode: search.mode ?? preferences.mode,
			sourceMode: search.mode,
			sourceTheme: search.theme,
			theme: search.theme ?? preferences.theme,
		};
		setPreferences(currentPreferences);
	}

	const mode = search.mode ?? currentPreferences.mode;
	const theme = search.theme ?? currentPreferences.theme;

	useEffect(() => {
		localStorage.setItem(themeModeStorageKey, mode);
		localStorage.setItem(themeBrandStorageKey, theme);
	}, [mode, theme]);

	function updatePreference(nextPreference: { mode?: ThemeMode; theme?: ThemeName }) {
		setPreferences((current) => ({ ...current, ...nextPreference }));
		if (nextPreference.mode) localStorage.setItem(themeModeStorageKey, nextPreference.mode);
		if (nextPreference.theme) localStorage.setItem(themeBrandStorageKey, nextPreference.theme);
		void navigate({
			replace: true,
			resetScroll: false,
			to: ".",
			search: (previous) => {
				const nextMode = nextPreference.mode ?? previous.mode ?? getStoredThemeMode();
				const nextTheme = nextPreference.theme ?? previous.theme ?? getStoredThemeBrand();

				return {
					...previous,
					mode: nextMode === "system" ? undefined : nextMode,
					theme: nextTheme === "default" ? undefined : nextTheme,
				};
			},
		});
	}

	return (
		<ThemeProvider mode={mode} theme={theme} render={<div id="top" />} style={styles.app}>
			<AppHeader onChange={updatePreference} theme={theme} />
			<Outlet />
		</ThemeProvider>
	);
}

function AppHeader({
	onChange,
	theme,
}: {
	onChange: (preference: { mode?: ThemeMode; theme?: ThemeName }) => void;
	theme: ThemeName;
}) {
	const { resolvedMode } = useTheme();
	const nextMode: ResolvedThemeMode = resolvedMode === "light" ? "dark" : "light";

	return (
		<Navbar
			position="sticky"
			start={
				<RouterLink
					to="/"
					search={true}
					{...stylex.props(textStyles.supporting, styles.brand, focusRing.offset)}
				>
					<span {...stylex.props(styles.brandMark)}>
						<IconAtomSpiral aria-hidden size={16} />
					</span>
					<span>BaseX</span>
				</RouterLink>
			}
			end={
				<>
					<nav
						aria-label="Demo pages"
						data-testid="app-navigation"
						{...stylex.props(styles.navigation)}
					>
						{(
							[
								["/", "Gallery"],
								["/experiments", "Experiments"],
							] as const
						).map(([to, label]) => (
							<RouterLink
								key={to}
								to={to}
								activeOptions={{ exact: to === "/" }}
								search={true}
								{...stylex.props(textStyles.supporting, styles.headerNavLink, focusRing.offset)}
							>
								{label}
							</RouterLink>
						))}
					</nav>
					<Separator orientation="vertical" />
					<Select.Root<ThemeName>
						size="sm"
						value={theme}
						items={themeBrandItems}
						onValueChange={(value) => {
							if (value) onChange({ theme: value });
						}}
					>
						<Select.Trigger aria-label="Theme" data-testid="theme-trigger" variant="inline" />
						<Select.Popup>
							<Select.List>
								{themeBrandItems.map((item) => (
									<Select.Item
										data-testid={`theme-option-${item.value}`}
										key={item.value}
										value={item.value}
									>
										{item.label}
									</Select.Item>
								))}
							</Select.List>
						</Select.Popup>
					</Select.Root>
					<IconButton
						data-testid="theme-mode-toggle"
						icon={
							<span {...stylex.props(styles.themeIcon)}>
								{resolvedMode === "light" ? (
									<IconMoon aria-hidden size={themeIconSize} />
								) : (
									<IconSun aria-hidden size={themeIconSize} />
								)}
							</span>
						}
						label={`Switch to ${nextMode} mode`}
						variant="ghost"
						shape="circle"
						size="sm"
						onClick={() => onChange({ mode: nextMode })}
					/>
				</>
			}
		/>
	);
}

function getStoredThemeMode(): ThemeMode {
	const storedMode = localStorage.getItem(themeModeStorageKey);
	return storedMode === "light" || storedMode === "dark" ? storedMode : "system";
}

function getStoredThemeBrand(): ThemeName {
	return localStorage.getItem(themeBrandStorageKey) === "mp" ? "mp" : "default";
}

const styles = stylex.create({
	app: { backgroundColor: tokens["--canvas"], color: tokens["--fg"], minHeight: "100svh" },
	brand: {
		gap: tokens["--space-2"],
		textDecoration: "none",
		alignItems: "center",
		color: tokens["--fg"],
		display: "inline-flex",
	},
	brandMark: {
		borderRadius: tokens["--radius-xs"],
		outline: `1px solid ${tokens["--canvas"]}`,
		alignItems: "center",
		aspectRatio: 1,
		backgroundColor: tokens["--border"],
		color: tokens["--fg-muted"],
		display: "inline-flex",
		justifyContent: "center",
		height: "20px",
	},
	navigation: { gap: tokens["--space-3"], alignItems: "center", display: "flex" },
	headerNavLink: {
		textDecoration: "none",
		color: {
			"[aria-current='page']": tokens["--fg"],
			default: tokens["--fg-muted"],
			":hover": {
				default: null,
				[media.canHover]: tokens["--fg"],
			},
		},
		fontSize: tokens["--font-size-1"],
	},
	themeIcon: {
		alignItems: "center",
		display: "inline-flex",
		justifyContent: "center",
		lineHeight: 0,
		height: `${themeIconSize}px`,
		width: `${themeIconSize}px`,
	},
});
