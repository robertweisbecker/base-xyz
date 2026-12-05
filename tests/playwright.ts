import { expect, test as base, type Page } from "@playwright/test";

export { expect } from "@playwright/test";
export type { Locator, Page } from "@playwright/test";

export const test = base.extend<{ browserDiagnostics: void }>({
	browserDiagnostics: [
		async ({ page }, use) => {
			const errors: string[] = [];
			page.on("console", (message) => {
				if (message.type() === "error") errors.push(`console: ${message.text()}`);
			});
			page.on("pageerror", (error) => {
				errors.push(`page: ${error.message}`);
			});

			await use();

			expect(errors, "browser diagnostics").toEqual([]);
		},
		{ auto: true },
	],
});

/**
 * Base UI's Tooltip exposes no `tooltip` role and no described-by relationship,
 * so find an open tooltip by its visible text. `data-open` and `data-side` are
 * Base UI's public popup state; the positioner around the popup is presentational.
 */
export function openTooltip(page: Page, text: string) {
	return page
		.locator('[data-open][data-side]:not([role="presentation"])')
		.filter({ hasText: text });
}
