import { test, expect, type Page } from "@playwright/test";

const completeOnboardingIfNeeded = async (page: Page) => {
  if (page.url().includes("/portal/onboarding")) {
    await expect(
      page.getByRole("heading", { level: 1, name: /confirm profile/i }),
    ).toBeVisible();
    await page.getByRole("button", { name: /continue/i }).click();
    const engagementSelect = page.getByRole("combobox", {
      name: /primary engagement/i,
    });
    if (await engagementSelect.isVisible()) {
      await engagementSelect.selectOption({ index: 0 });
    }
    await page.getByRole("button", { name: /continue/i }).click();
    await page
      .getByLabel(/portal contains confidential project data/i)
      .check();
    await page.getByRole("button", { name: /complete onboarding/i }).click();
    await expect(page).toHaveURL(/\/portal/);
  }
};

test("desktop navigation routes without reload", async ({ page }) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", { level: 1, name: /systems thinking/i }),
  ).toBeVisible();

  const nav = page.getByRole("navigation", { name: "Primary" });

  await nav.getByRole("link", { name: "Marketplace" }).click();
  await expect(
    page.getByRole("heading", { level: 1, name: /mission problem/i }),
  ).toBeVisible();

  await nav.getByRole("link", { name: "How We Work" }).click();
  await expect(
    page.getByRole("heading", { level: 1, name: /structured engagements/i }),
  ).toBeVisible();

  await nav.getByRole("link", { name: "Security" }).click();
  await expect(
    page.getByRole("heading", { level: 1, name: /confidentiality-first/i }),
  ).toBeVisible();

  await nav.getByRole("link", { name: "About" }).click();
  await expect(
    page.getByRole("heading", { level: 1, name: /quiet discipline/i }),
  ).toBeVisible();

  await nav.getByRole("link", { name: "Insights" }).click();
  await expect(
    page.getByRole("heading", { level: 1, name: /focused analysis/i }),
  ).toBeVisible();

  await nav.getByRole("link", { name: "Contact" }).click();
  await expect(
    page.getByRole("heading", { level: 1, name: /scoped engagement request/i }),
  ).toBeVisible();

  await page.getByRole("link", { name: /lucien home/i }).click();
  await expect(
    page.getByRole("heading", { level: 1, name: /systems thinking/i }),
  ).toBeVisible();
});

test("mobile menu closes after navigation", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");

  await page.getByRole("button", { name: /open menu/i }).click();
  const dialog = page.getByRole("dialog", { name: /mobile navigation/i });
  await expect(dialog).toBeVisible();

  await dialog.getByRole("link", { name: "Marketplace" }).click();
  await expect(
    page.getByRole("heading", { level: 1, name: /mission problem/i }),
  ).toBeVisible();
  const overlay = page.locator('[data-overlay="mobile-menu-backdrop"]');
  await expect(overlay).toBeHidden({ timeout: 2000 });
  await expect(dialog).toBeHidden({ timeout: 2000 });

  const aiFilter = page.getByRole("button", { name: "AI", exact: true });
  await aiFilter.click({ timeout: 2000 });
  await expect(aiFilter).toHaveAttribute("aria-pressed", "true");
});

test("marketplace card opens service detail page", async ({ page }) => {
  await page.goto("/marketplace");

  const firstCard = page.locator("[data-service-link]").first();
  await expect(firstCard).toBeVisible();

  await Promise.all([
    page.waitForResponse(
      (response) =>
        response.url().includes("/marketplace/") && response.status() === 200,
    ),
    firstCard.click(),
  ]);

  await expect(page).toHaveURL(/\/marketplace\/.+/);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});

test("portal requires authentication", async ({ page }) => {
  await page.goto("/portal");
  await expect(page).toHaveURL(/\/login/);
});

test("request scope submits and confirms", async ({ page }) => {
  await page.goto("/request-scope");
  await page.getByLabel("Organization name").fill("Civic Systems");
  await page.getByLabel("Your role").fill("Program Lead");
  await page.getByLabel("Problem area").selectOption({ index: 1 });
  await page.getByLabel("Timeframe").selectOption({ index: 1 });
  await page.getByLabel("Work email").fill("morgan@example.com");
  await page.getByLabel("Short critical note (optional, 140 chars)").fill(
    "Procurement window in 6 weeks.",
  );
  await page.getByLabel(
    "I confirm this inquiry is lawful and does not request restricted instructions.",
  ).check();

  await page.getByRole("button", { name: /request scope/i }).click();
  await expect(page).toHaveURL(/\/request-scope\/confirm/);
  await expect(
    page.getByRole("heading", { level: 1, name: /request received/i }),
  ).toBeVisible();
});

test("admin converts inquiry to engagement", async ({ page }) => {
  await page.goto("/login");
  await page.getByRole("button", { name: "admin@lucien.ai", exact: true }).click();
  await page.waitForURL(/\/portal/);
  await page.goto("/portal/inquiries");
  const firstInquiry = page.locator('a[href^="/portal/inquiries/"]').first();
  await firstInquiry.click();
  const convertButton = page.getByRole("button", { name: /convert inquiry/i });
  if (await convertButton.isVisible()) {
    await convertButton.click();
    await expect(page).toHaveURL(/\/portal\/engagements\//);
  }
  await page.goto("/portal/engagements");
  await expect(
    page.locator('a[href^="/portal/engagements/"]').first(),
  ).toBeVisible();
});

test("client views engagements list", async ({ page }) => {
  await page.goto("/login");
  await page.getByRole("button", { name: "user@civic.example", exact: true }).click();
  await page.waitForURL(/\/portal/);
  await completeOnboardingIfNeeded(page);
  await page.goto("/portal/engagements");
  await completeOnboardingIfNeeded(page);
  await expect(
    page.getByRole("heading", { level: 1, name: /active engagements/i }),
  ).toBeVisible();
  await expect(
    page.locator('a[href^="/portal/engagements/"]').first(),
  ).toBeVisible();
});

test("client onboarding flow completes once", async ({ page }) => {
  await page.goto("/login");
  await page.getByRole("button", { name: "user@civic.example", exact: true }).click();
  await page.waitForURL(/\/portal/);
  await completeOnboardingIfNeeded(page);
  await page.goto("/portal");
  await expect(
    page.getByRole("heading", { level: 1, name: /client overview/i }),
  ).toBeVisible();
});
