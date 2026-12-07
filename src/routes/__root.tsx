import { createRootRoute } from "@tanstack/react-router";
import { AppShell } from "@/app/app-shell";
import type { ThemeMode, ThemeName } from "@/theme";

export const Route = createRootRoute({
	component: AppShell,
	// Keep unrelated params; drop theme params that are not valid values.
	validateSearch: ({ mode, theme, ...search }) => {
		const validated: typeof search & { mode?: ThemeMode; theme?: ThemeName } = search;
		if (mode === "dark" || mode === "light" || mode === "system") validated.mode = mode;
		if (theme === "default" || theme === "mp") validated.theme = theme;
		return validated;
	},
});
