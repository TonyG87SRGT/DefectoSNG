import { test, expect } from "@playwright/test";

test("быстрый переход к норме и компактная форма", async ({ page }) => {
  await page.goto("/#atlas=vik:vik-undercut");
  await page.locator("#jump-to-criteria").click();
  await expect(page.locator("[data-criterion]").first()).toBeInViewport();
  await page.locator('[data-criterion="iso5817-undercut"]').click();
  await expect(page.locator("#criteria-defect")).toHaveValue("iso5817-undercut");
  await expect(page.locator("#criteria-form input").first()).toBeInViewport();
  await page.locator("#criteria-settings summary").first().click();
  await expect(page.locator("#criteria-standard-search")).toBeVisible();
});

test("ошибочная ссылка не подставляет первый критерий", async ({ page }) => {
  for (const id of ["unknown", "", "%ZZ"]) {
    await page.goto("/#criterion=" + id);
    await expect(page.getByText("Критерий не найден")).toBeVisible();
    await expect(page.locator("#criteria-form")).toHaveCount(0);
    await page.getByText("Открыть поиск критериев").click();
    await expect(page.locator("#criteria-standard-search")).toBeVisible();
  }
});

test.describe("локальные данные", () => {
  test.use({ serviceWorkers: "block" });
  test("добавление РК при сбое ВИК сохраняет обе закладки", async ({ page }) => {
    await page.goto("/#atlas=vik:vik-undercut");
    await page.locator("#favorite-button").click();
    await page.route("**/data/vik.json", route => route.abort());
    await page.goto("/index.html#atlas=rk:rk-atlas-undercut");
    await expect(page.locator("#data-load-notice")).toContainText("ВИК");
    await page.locator("#favorite-button").click();
    await page.unroute("**/data/vik.json");
    await page.goto("/#favorites");
    await expect(page.locator("[data-favorite-method]")).toHaveCount(2);
  });
  test("при отказе хранилища звёздочка не меняется", async ({ page }) => {
    await page.goto("/#atlas=vik:vik-undercut");
    await page.evaluate(() => { Storage.prototype.setItem = () => { throw new Error("quota"); }; });
    await page.locator("#favorite-button").click();
    await expect(page.locator("#favorite-status")).toBeVisible();
    await expect(page.locator("#favorite-button")).toHaveAttribute("aria-pressed", "false");
  });
});
