import { expect, openTooltip, test } from "../playwright";

const sharedGroupPath = "/iframe.html?id=components-tooltip--shared-group&viewMode=story";
const childPopoversPath =
	"/iframe.html?id=components-navigation-sidebar--child-popovers&viewMode=story";
const endSidebarPath =
	"/iframe.html?id=components-navigation-sidebar--playground&viewMode=story&args=defaultCollapsed:true;side:end";

test("shares one tooltip across grouped icon buttons", async ({ page }) => {
	await page.goto(sharedGroupPath);

	const notifications = page.getByRole("button", { name: "Notifications" });
	const information = page.getByRole("button", { name: "Information" });

	await notifications.focus();
	await expect(openTooltip(page, "Review notifications")).toBeVisible();
	await expect(notifications).toHaveAccessibleName("Notifications");

	await information.focus();
	await expect(openTooltip(page, "Read product information")).toHaveText(
		"Read product information",
	);
	await expect(page.getByText("Review notifications")).toHaveCount(0);
	await expect(information).toHaveAccessibleName("Information");

	await information.click();
	await expect(page.getByText("Read product information")).toBeHidden();
});

test("keeps independent tooltip content inside a shared group", async ({ page }) => {
	await page.goto(sharedGroupPath);

	const avatar = page.getByRole("img", { name: "Alex Morgan" });
	const avatarTooltip = openTooltip(page, "Alex Morgan");
	const groupTooltip = openTooltip(page, "Review notifications");

	await avatar.focus();
	await expect(avatarTooltip).toHaveText("Alex Morgan");
	await expect(avatar).toHaveAccessibleName("Alex Morgan");

	await page.getByRole("button", { name: "Notifications" }).focus();
	await expect(groupTooltip).toHaveText("Review notifications");
	await expect(avatarTooltip).toHaveCount(0);

	await avatar.hover();
	await expect(avatarTooltip).toHaveText("Alex Morgan");
	await expect(groupTooltip).toHaveCount(0);
});

test("inherits group hover timing in an independent root", async ({ page }) => {
	await page.clock.install();
	await page.goto(`${sharedGroupPath}&args=_delay:1000;_closeDelay:1200`);

	const avatar = page.getByRole("img", { name: "Alex Morgan" });
	const popup = openTooltip(page, "Alex Morgan");
	await expect(avatar).toBeVisible();
	await page.clock.pauseAt(await page.evaluate(() => Date.now() + 1_000));

	await avatar.hover();
	await page.clock.runFor(500);
	await expect(popup).toHaveCount(0);
	await page.clock.runFor(500);
	await expect(popup).toHaveText("Alex Morgan");

	await page.mouse.move(0, 0);
	await page.clock.runFor(600);
	await expect(popup).toHaveText("Alex Morgan");
	await page.clock.runFor(600);
	await expect(popup).toHaveCount(0);
});

test("honors a disabled independent root inside a shared group", async ({ page }) => {
	await page.clock.install();
	await page.goto(sharedGroupPath);

	const trigger = page.getByRole("button", { name: "Disabled tooltip" });
	await trigger.focus();
	await trigger.hover();
	await page.clock.fastForward(1_000);

	await expect(page.getByText("This tooltip is disabled")).toHaveCount(0);
});

test("keeps collapsed child navigation on its popover interaction", async ({ page }) => {
	await page.clock.install();
	await page.goto(childPopoversPath);

	const navigation = page.getByRole("navigation", { name: "Collapsed primary" });
	const deploy = navigation.getByRole("button", { name: "Deploy" });

	await deploy.focus();
	await page.clock.fastForward(1_000);
	await expect(page.locator("[data-popup-open]")).toHaveCount(0);

	await deploy.click();
	await expect(page.getByRole("link", { name: "Deployments" })).toBeVisible();
});

test("positions collapsed end-side navigation tooltips toward the content", async ({ page }) => {
	await page.goto(endSidebarPath);

	const navigation = page.getByRole("navigation", { name: "Primary" });
	await navigation.getByRole("link", { name: "Overview" }).focus();

	await expect(openTooltip(page, "Overview")).toHaveAttribute("data-side", "left");
});

test("removes shared tooltip motion when reduced motion is requested", async ({ page }) => {
	await page.emulateMedia({ reducedMotion: "reduce" });
	await page.goto(sharedGroupPath);
	await page.getByRole("button", { name: "Notifications" }).focus();

	const popup = openTooltip(page, "Review notifications");
	await expect(popup).toBeVisible();
	await expect
		.poll(async () =>
			Number.parseFloat(
				await popup.evaluate((element) => getComputedStyle(element).transitionDuration),
			),
		)
		.toBeLessThanOrEqual(0.00001);
});
