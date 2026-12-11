
import { expect, test } from "@playwright/test";
import { mockLoggedIn } from "./mock-api";

const screenSizes = [
  { name: "telefon", width: 375, height: 812 },
  { name: "tablet", width: 768, height: 1024 },
];

for (const size of screenSizes) {
  test(`${size.name} görünümünde sayfalar düzgün açılır`, async ({
    page,
  }) => {
    await page.setViewportSize({
      width: size.width,
      height: size.height,
    });

    await mockLoggedIn(page);
    await page.goto("/");

    const navigation = page.getByRole("navigation", {
      name: "Ana menü",
    });

    await expect(navigation).toBeVisible();

    const pages = [
      { path: "/", heading: "Genel Bakış" },
      { path: "/projects", heading: "Projelerim" },
      { path: "/tasks", heading: "Görevlerim" },
      { path: "/profile", heading: "Hesabım" },
    ];

    for (const target of pages) {
      await page.goto(target.path);

      await expect(
        page.getByRole("heading", {
          name: target.heading,
          exact: true,
        }),
      ).toBeVisible();

      await expect(
        page.getByRole("main"),
      ).toBeVisible();

      const overflow = await page.evaluate(() => {
        return (
          document.documentElement.scrollWidth -
          document.documentElement.clientWidth
        );
      });

      expect(
        overflow,
        `${size.name}: ${target.path} yatay taşıyor`,
      ).toBeLessThanOrEqual(1);
    }
  });
}
