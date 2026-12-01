import { expect, test, type Page } from "../playwright";

const storyPath = "/iframe.html?id=blocks-confirmation-dialog--async-settlement&viewMode=story";

async function openStory(page: Page) {
	await page.clock.install();
	await page.goto(storyPath);
	await expect(page.getByTestId("resolve-trigger")).toBeVisible();
}

async function pauseClock(page: Page) {
	await page.clock.pauseAt((await page.evaluate(() => Date.now())) + 100);
}

async function openDialog(page: Page, testId: string) {
	await page.getByTestId(`${testId}-trigger`).click();
	const title = page.getByTestId(`${testId}-title`);
	// The stop warning hides its parent dialog from the accessibility tree.
	const dialog = page.getByRole("dialog", { includeHidden: true }).filter({ has: title });
	await expect(dialog).toBeVisible();
	await expect(title).toHaveAttribute("id", /\S/);
	await expect(dialog).toHaveAttribute("aria-labelledby", (await title.getAttribute("id")) ?? "");
	return dialog;
}

async function expectAnnouncement(page: Page, testId: string) {
	const marker = page.getByTestId(testId);
	const toast = page.getByRole("dialog").filter({ has: marker });
	const region = page.getByRole("region").filter({ has: toast });
	await expect(toast).toBeVisible();
	await expect(toast).toContainText(/\S/);
	await expect(region).toHaveAccessibleName(/\S/);
}

async function openStopWarning(page: Page, testId: string, via: "escape" | "cancel" = "escape") {
	if (via === "escape") await page.keyboard.press("Escape");
	else await page.getByTestId(`${testId}-cancel`).click();
	const warning = page.getByRole("alertdialog");
	await expect(warning).toBeVisible();
	await expect(warning).toHaveAccessibleName(/\S/);
	await expect(warning).toHaveAccessibleDescription(/\S/);
	return warning;
}

test("resolved confirmation stays pending until it closes and announces success", async ({
	page,
}) => {
	await openStory(page);
	const dialog = await openDialog(page, "resolve");
	await pauseClock(page);

	const confirm = page.getByTestId("resolve-confirm");
	await confirm.click();
	await expect(dialog).toBeVisible();
	await expect(confirm).toHaveAttribute("aria-busy", "true");

	await page.clock.runFor(500);
	await expect(dialog).toHaveAttribute("data-closed", "");
	await expectAnnouncement(page, "confirmation-success-announcement");
});

test("rejected confirmation stays open, restores the action, and announces failure", async ({
	page,
}) => {
	await openStory(page);
	const dialog = await openDialog(page, "reject");
	await pauseClock(page);

	const confirm = page.getByTestId("reject-confirm");
	await confirm.click();
	await expect(dialog).toBeVisible();
	await expect(confirm).toHaveAttribute("aria-busy", "true");

	await page.clock.runFor(500);
	await expect(dialog).toBeVisible();
	await expect(confirm).not.toHaveAttribute("aria-busy", "true");
	await expect(confirm).toBeEnabled();
	await expectAnnouncement(page, "confirmation-failure-announcement");
	await expect(page.getByTestId("confirmation-unexpected-success-announcement")).toHaveCount(0);
	await expect(page.getByTestId("confirmation-error-count")).toHaveAttribute("data-value", "1");
});

test("duplicate confirmation clicks start one operation and announce one success", async ({
	page,
}) => {
	await openStory(page);
	const dialog = await openDialog(page, "resolve");
	await pauseClock(page);

	const confirm = page.getByTestId("resolve-confirm");
	await confirm.dispatchEvent("click");
	await confirm.dispatchEvent("click");
	await expect(confirm).toHaveAttribute("aria-busy", "true");

	await page.clock.runFor(500);
	await expect(dialog).toHaveAttribute("data-closed", "");
	await expectAnnouncement(page, "confirmation-success-announcement");
	await expect(page.getByTestId("confirmation-operation-count")).toHaveAttribute("data-value", "1");
});

test("a synchronously prevented confirmation does not start, close, or announce", async ({
	page,
}) => {
	await openStory(page);
	const dialog = await openDialog(page, "prevent");
	await pauseClock(page);

	const confirm = page.getByTestId("prevent-confirm");
	await confirm.click();
	await expect(dialog).toBeVisible();
	await expect(confirm).not.toHaveAttribute("aria-busy", "true");
	await expect(page.getByTestId("confirmation-operation-count")).toHaveAttribute("data-value", "0");
	await expect(page.locator('[data-testid$="-announcement"]')).toHaveCount(0);
});

test("dismissing a pending confirmation warns and can keep waiting", async ({ page }) => {
	await openStory(page);
	const dialog = await openDialog(page, "reject");
	await pauseClock(page);

	const confirm = page.getByTestId("reject-confirm");
	await confirm.click();
	for (const via of ["escape", "cancel"] as const) {
		const warning = await openStopWarning(page, "reject", via);
		await expect(dialog).not.toHaveAttribute("data-closed");
		if (via === "escape") await page.keyboard.press("Escape");
		else await warning.getByRole("button").first().click();
		await expect(warning).toHaveAttribute("data-closed", "");
		await expect(dialog).not.toHaveAttribute("data-closed");
		await expect(confirm).toHaveAttribute("aria-busy", "true");
		await page.clock.runFor(200);
		await expect(
			page.getByTestId(via === "escape" ? "reject-confirm" : "reject-cancel"),
		).toBeFocused();
	}

	await page.clock.runFor(100);
	await expectAnnouncement(page, "confirmation-failure-announcement");
	await expect(dialog).not.toHaveAttribute("data-closed");
	await expect(confirm).toBeEnabled();

	await page.clock.resume();
	await page.keyboard.press("Escape");
	await expect(dialog).toHaveCount(0);
	await expect(page.getByRole("alertdialog")).toHaveCount(0);
});

test("stopping aborts the operation and ignores its late settlement", async ({ page }) => {
	await openStory(page);
	const dialog = await openDialog(page, "resolve");
	await pauseClock(page);

	const confirm = page.getByTestId("resolve-confirm");
	await confirm.click();
	const warning = await openStopWarning(page, "resolve");
	await warning.getByRole("button").last().click();
	await expect(warning).toHaveAttribute("data-closed", "");
	await expect(dialog).toHaveAttribute("data-closed", "");
	await expect(page.getByTestId("confirmation-abort-count")).toHaveAttribute("data-value", "1");

	// A second operation must survive the first one settling after it was stopped.
	await page.clock.runFor(400);
	await expect(page.getByTestId("resolve-trigger")).toBeFocused();
	await page.getByTestId("resolve-trigger").press("Enter");
	await expect(dialog).not.toHaveAttribute("data-closed");
	await expect(confirm).not.toHaveAttribute("aria-busy", "true");
	await confirm.click();
	await page.clock.runFor(200);
	await expect(dialog).not.toHaveAttribute("data-closed");
	await expect(confirm).toHaveAttribute("aria-busy", "true");
	await expect(page.locator('[data-testid$="-announcement"]')).toHaveCount(0);

	await page.clock.runFor(300);
	await expect(dialog).toHaveAttribute("data-closed", "");
	await expectAnnouncement(page, "confirmation-success-announcement");
});

test("settlement closes the warning, and a controlled dialog can retry", async ({ page }) => {
	await openStory(page);
	const dialog = await openDialog(page, "retry");
	await pauseClock(page);

	const confirm = page.getByTestId("retry-confirm");
	const closeCount = page.getByTestId("confirmation-close-count");
	await confirm.click();
	const warning = await openStopWarning(page, "retry");
	await page.clock.runFor(500);
	await expectAnnouncement(page, "confirmation-failure-announcement");
	await expect(page.locator('[role="alertdialog"]:not([data-closed])')).toHaveCount(0);
	await expect(dialog).not.toHaveAttribute("data-closed");
	await expect(closeCount).toHaveAttribute("data-value", "0");

	await page.clock.runFor(500);
	await confirm.click();
	await openStopWarning(page, "retry");
	await page.clock.runFor(500);
	await page.clock.resume();
	await expect(warning).toHaveCount(0);
	await expect(dialog).toHaveCount(0);
	await expect(closeCount).toHaveAttribute("data-value", "1");
	await expectAnnouncement(page, "confirmation-retry-announcement");
	await expect(page.getByTestId("retry-trigger")).toBeFocused();
});
