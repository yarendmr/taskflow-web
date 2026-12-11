
import { expect, test } from "@playwright/test";
import { mockApi, mockLoggedIn } from "./mock-api";

test("Kullanıcı giriş yapabilir ve dashboard açılır", async ({
  page,
}) => {
  await mockApi(page);
  await page.goto("/login");

  await page.getByLabel("E-posta adresi").fill(
    "demo@example.com",
  );

  await page.getByLabel("Şifre", { exact: true }).fill(
    "TestPassword123",
  );

  await page.getByRole("button", {
    name: "Giriş yap",
  }).click();

  await expect(
    page.getByRole("heading", {
      name: "Genel Bakış",
    }),
  ).toBeVisible();

  await expect(
    page.getByRole("navigation", {
      name: "Ana menü",
    }),
  ).toBeVisible();
});

test("Proje oluşturma, düzenleme ve silme", async ({
  page,
}) => {
  await mockLoggedIn(page);
  await page.goto("/projects");

  await page.getByRole("button", {
    name: /Yeni Proje/,
  }).click();

  await page.getByLabel("Proje adı").fill(
    "Playwright Projesi",
  );

  await page.getByLabel("Açıklama").fill(
    "Otomatik test açıklaması",
  );

  await page.getByRole("button", {
    name: "Projeyi Oluştur",
  }).click();

  const project = page
    .locator(".project-management-card")
    .filter({ hasText: "Playwright Projesi" });

  await expect(project).toBeVisible();

  await project.getByRole("button", {
    name: "Düzenle",
  }).click();

  await page.getByLabel("Proje adı").fill(
    "Güncellenen Playwright Projesi",
  );

  await page.getByRole("button", {
    name: "Değişiklikleri Kaydet",
  }).click();

  const updatedProject = page
    .locator(".project-management-card")
    .filter({
      hasText: "Güncellenen Playwright Projesi",
    });

  await expect(updatedProject).toBeVisible();

  page.once("dialog", (dialog) => dialog.accept());

  await updatedProject.getByRole("button", {
    name: "Sil",
  }).click();

  await expect(updatedProject).toHaveCount(0);
});

test("Görev oluşturma, tamamlama ve silme", async ({
  page,
}) => {
  await mockLoggedIn(page);
  await page.goto("/tasks");

  await page.getByRole("button", {
    name: /Yeni Görev/,
  }).click();

  await page.getByLabel("Görev adı").fill(
    "Playwright Görevi",
  );

  await page.getByLabel("Öncelik", {
    exact: true,
  }).selectOption("high");

  await page.getByRole("button", {
    name: "Görevi Oluştur",
  }).click();

  const task = page
    .locator(".task-manager-card")
    .filter({ hasText: "Playwright Görevi" });

  await expect(task).toBeVisible();

  await task.getByRole("button", {
    name: "Tamamla",
  }).click();

  await expect(
    task.locator(".task-manager-status"),
  ).toHaveText("Tamamlandı");

  await expect(
    task.getByRole("button", {
      name: "Yeniden Aç",
    }),
  ).toBeVisible();

  page.once("dialog", (dialog) => dialog.accept());

  await task.getByRole("button", {
    name: "Sil",
  }).click();

  await expect(task).toHaveCount(0);
});
