import { test, expect } from "@playwright/test";

test("desktop navigation links route without reload", async ({ page }) => {
  await page.goto("/");

  await page.getByRole("link", { name: "Marketplace" }).click();
  await expect(
    page.getByRole("heading", { level: 1, name: /services engineered/i }),
  ).toBeVisible();

  await page.getByRole("link", { name: "How We Work" }).click();
  await expect(
    page.getByRole("heading", { level: 1, name: /structured engagements/i }),
  ).toBeVisible();

  await page.getByRole("link", { name: "Security" }).click();
  await expect(
    page.getByRole("heading", { level: 1, name: /confidentiality-first/i }),
  ).toBeVisible();

  await page.getByRole("link", { name: "About" }).click();
  await expect(
    page.getByRole("heading", { level: 1, name: /quiet discipline/i }),
  ).toBeVisible();

  await page.getByRole("link", { name: "Insights" }).click();
  await expect(
    page.getByRole("heading", { level: 1, name: /focused analysis/i }),
  ).toBeVisible();

  await page.getByRole("link", { name: "Legal" }).click();
  await expect(
    page.getByRole("heading", { level: 1, name: /legal and compliance/i }),
  ).toBeVisible();

  await page.getByRole("link", { name: "Contact" }).click();
  await expect(
    page.getByRole("heading", { level: 1, name: /start a scoped conversation/i }),
  ).toBeVisible();
});

test("mobile menu opens and closes", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");

  await page.getByRole("button", { name: /open menu/i }).click();
  await expect(page.getByRole("dialog", { name: /mobile navigation/i })).toBeVisible();

  await page.getByRole("link", { name: "Marketplace" }).click();
  await expect(
    page.getByRole("heading", { level: 1, name: /services engineered/i }),
  ).toBeVisible();
});
