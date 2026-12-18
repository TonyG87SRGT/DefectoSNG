import { test, expect } from "@playwright/test";

test("сборник: от оглавления к шлифу, источнику, ВИК и обратно", async ({ page }) => {
  await page.goto("/#atlas");
  await page.locator('[data-atlas-item="vasin-2008"]').click();
  await expect(page.locator(".visual-card")).toHaveCount(4);
  await page.locator('[data-atlas-item="vasin-3-1"]').click();
  await page.locator('[data-atlas-item="vasin-3-1-1"]').click();
  await expect(page.locator(".visual-gallery img")).toHaveCount(3);
  await page.locator(".visual-gallery img").last().click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.getByRole("button", { name: "Закрыть изображение" }).click();
  await expect(page.locator(".book-source a")).toHaveAttribute("href", "data/vasin-2008.pdf#page=11");
  await expect(page.locator(".book-source")).toContainText("В. М. Югай");
  await expect(page.locator(".related-criteria")).toHaveCount(0);
  await page.locator(".book-links a").click();
  await expect(page).toHaveURL(/#atlas=vik:vik-base-metal-lamination$/);
  await page.locator(".book-links a").click();
  await expect(page.locator(".book-page")).toContainText("3.1.1");
  await page.locator("#search").fill("Васин флокены");
  await page.locator('[data-search-item="vasin-3-1-3"]').click();
  await page.locator("#favorite-button").click();
  await page.locator('[data-action="favorites"]').click();
  await expect(page.locator('[data-favorite-item="vasin-3-1-3"]')).toBeVisible();
});

test("коллекция труб открывает ранее не посещённый пример без сети", async ({ page, context }) => {
  test.setTimeout(90000);
  await page.goto("/#atlas");
  await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller));
  const entry = page.locator(".atlas-collection-entry").filter({ has: page.locator('[data-download-collection="vasin-2008"]') });
  await entry.getByRole("button").click();
  await expect(entry.locator("[data-offline-status]")).toContainText("Доступно офлайн: 77", { timeout: 60000 });
  await context.setOffline(true);
  await page.goto("/#atlas=vasin:vasin-5-3");
  await page.reload();
  await expect(page.locator(".visual-gallery img")).toHaveCount(2);
  await expect.poll(() => page.locator(".visual-gallery img").evaluateAll(images => images.every(img => img.naturalWidth > 0))).toBe(true);
  await context.setOffline(false);
});
