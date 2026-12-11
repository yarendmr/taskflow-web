
import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

import { mockApi, mockLoggedIn } from "./mock-api";

const wcagTags = [
  "wcag2a",
  "wcag2aa",
  "wcag21a",
  "wcag21aa",
];

test("Giriş sayfasının erişilebilirlik kontrolü", async ({
  page,
}) => {
  await mockApi(page);
  await page.goto("/login");

  await expect(
    page.getByRole("heading", {
      name: "Tekrar hoş geldin",
    }),
  ).toBeVisible();

  await expect(page.locator("html")).toHaveAttribute(
    "lang",
    "tr",
  );

  const results = await new AxeBuilder({ page })
    .withTags(wcagTags)
    .analyze();

  expect(results.violations).toEqual([]);
});

test("Projeler sayfasının erişilebilirlik kontrolü", async ({
  page,
}) => {
  await mockLoggedIn(page);
  await page.goto("/projects");

  await expect(
    page.getByRole("heading", {
      name: "Projelerim",
      exact: true,
    }),
  ).toBeVisible();

  await expect(
    page.getByText("Başlangıç Projesi"),
  ).toBeVisible();

  const results = await new AxeBuilder({ page })
    .withTags(wcagTags)
    .analyze();

  expect(results.violations).toEqual([]);
});

test("Giriş formu klavyeyle kullanılabilir", async ({
  page,
}) => {
  await mockApi(page);
  await page.goto("/login");

  const emailInput = page.getByLabel("E-posta adresi");

  await emailInput.focus();
  await expect(emailInput).toBeFocused();

  await page.keyboard.press("Tab");

  await expect(
    page.getByLabel("Şifre", { exact: true }),
  ).toBeFocused();
});
