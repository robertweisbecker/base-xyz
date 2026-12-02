import { expect, test } from "../playwright";

const storyPath = "/iframe.html?id=blocks-password-field--examples&viewMode=story";

test("form reset restores an uncontrolled default and leaves a controlled value alone", async ({
	page,
}) => {
	await page.goto(storyPath);
	const uncontrolled = page.getByTestId("uncontrolled-password");
	const uncontrolledInput = uncontrolled.locator("input");
	const meter = uncontrolled.getByRole("meter");
	const controlledInput = page.getByTestId("controlled-password").locator("input");
	await expect(uncontrolledInput).toBeVisible();

	const defaultValue = await uncontrolledInput.inputValue();
	const defaultStrength = (await meter.getAttribute("aria-valuenow")) ?? "";
	expect(defaultValue).not.toBe("");

	const form = await page.evaluateHandle(() => {
		const element = document.createElement("form");
		element.id = "reset-form";
		document.body.append(element);
		return element;
	});
	for (const input of [uncontrolledInput, controlledInput]) {
		await input.evaluate((element) => element.setAttribute("form", "reset-form"));
		await input.fill("");
	}

	await form.evaluate((element) => {
		element.addEventListener("reset", (event) => event.preventDefault(), { once: true });
		element.reset();
	});
	await expect(uncontrolledInput).toHaveValue("");
	await expect(meter).toHaveAttribute("aria-valuenow", "0");

	await form.evaluate((element) => element.reset());
	await expect(uncontrolledInput).toHaveValue(defaultValue);
	await expect(meter).toHaveAttribute("aria-valuenow", defaultStrength);
	await expect(controlledInput).toHaveValue("");

	// Repeating the pre-reset edit is still a change.
	await uncontrolledInput.fill("");
	await expect(meter).toHaveAttribute("aria-valuenow", "0");
});
