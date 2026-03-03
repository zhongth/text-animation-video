import { expect, test } from "@playwright/test";

test("text animation flow works end-to-end", async ({ page }) => {
  await page.goto("/?t=hello&p=flip-in&bg=0b1020&fg=f8fafc");

  const input = page.getByLabel("Animation text");
  await expect(input).toHaveValue("hello");

  await input.fill("Punchy copy");
  await page.getByRole("button", { name: /Gradient Sweep/i }).click();
  await page.getByRole("button", { name: "Color settings" }).click();
  await page.getByLabel("Background color").fill("#112233");
  await page.getByLabel("Text color").fill("#f5f7ff");

  await page.getByRole("button", { name: "Preview animation" }).click();
  await expect(page.getByRole("button", { name: "Preview playing" })).toBeDisabled();

  await expect(page.getByRole("button", { name: "Replay animation" })).toBeVisible();
});
