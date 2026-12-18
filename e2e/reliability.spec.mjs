import { test, expect } from "@playwright/test";

test("подрез не предлагает риски, донный сигнал не получает нормы дефектов", async ({ page }) => {
  await page.goto("/#atlas=vik:vik-undercut");
  const links = page.locator("[data-criterion]");
  await expect(links.first()).toBeVisible();
  expect(await links.allTextContents()).toEqual(expect.arrayContaining([expect.stringMatching(/Подрез/)]));
  await expect(page.locator('[data-criterion="rb305-vik-base-local"]')).toHaveCount(0);
  await page.goto("/#atlas=uzk:uzk-echo-backwall");
  await expect(page.getByRole("heading", { name: "Донный эхо-сигнал", exact: true })).toBeVisible();
  await expect(page.locator("[data-criterion]")).toHaveCount(0);
});

test("ошибка нормативных данных оставляет рабочий атлас и исправляется повтором", async ({ browser }) => {
  const context = await browser.newContext({ serviceWorkers: "block" });
  const page = await context.newPage();
  await page.route("**/data/criteria.json", route => route.fulfill({ status: 503, body: "unavailable" }));
  await page.goto("/#atlas");
  await expect(page.locator(".atlas-collection-card")).toHaveCount(9);
  await expect(page.locator("#data-load-notice")).toContainText("нормативные критерии");
  await page.unroute("**/data/criteria.json");
  await page.getByRole("button", { name: "Повторить загрузку", exact: true }).click();
  await expect(page.locator("#data-load-notice")).toBeHidden();
  await page.getByRole("button", { name: "Критерии", exact: true }).click();
  await expect(page.locator("#criteria-defect")).toBeVisible();
  await context.close();
});

test("ошибка одного атласа показана пользователю и восстанавливается без перезапуска", async ({ browser }) => {
  const context = await browser.newContext({ serviceWorkers: "block" });
  const page = await context.newPage();
  await page.route("**/data/pvk.json", route => route.fulfill({ status: 503, body: "unavailable" }));
  await page.goto("/#atlas");
  await expect(page.locator(".atlas-collection-card")).toHaveCount(8);
  await expect(page.locator("#data-load-notice")).toContainText("ПВК");
  await page.getByRole("button", { name: "Критерии", exact: true }).click();
  await expect(page.locator("#criteria-defect")).toBeVisible();
  await page.unroute("**/data/pvk.json");
  await page.getByRole("button", { name: "Повторить загрузку", exact: true }).click();
  await expect(page.locator("#data-load-notice")).toBeHidden();
  await page.getByRole("button", { name: "Атлас", exact: true }).click();
  await expect(page.locator(".atlas-collection-card")).toHaveCount(9);
  await context.close();
});

test("коллекция из более 80 изображений скачивается и открывается без сети", async ({ page, context }) => {
  test.setTimeout(90000);
  await page.goto("/#atlas");
  await page.waitForFunction(() => Boolean(navigator.serviceWorker.controller));
  const entry = page.locator(".atlas-collection-entry").filter({ has: page.locator('[data-download-collection="pvk-indications-atlas"]') });
  await entry.getByRole("button").click();
  await expect(entry.locator("[data-offline-status]")).toContainText("Доступно офлайн", { timeout: 60000 });
  const count = await page.evaluate(async () => {
    const name = (await caches.keys()).find(name => name.startsWith("defectosng-offline-v"));
    return (await (await caches.open(name)).keys()).length;
  });
  expect(count).toBeGreaterThan(80);
  // Remove disposable browsing cache: the explicitly downloaded collection must survive.
  await page.evaluate(async () => {
    for (const name of await caches.keys()) if (name.startsWith("defectosng-runtime-v")) await caches.delete(name);
  });
  await context.setOffline(true);
  await page.goto("/#atlas=pvk:pvk-indication-linear-crack");
  await expect(page.locator(".visual-gallery img")).not.toHaveCount(0);
  await expect.poll(() => page.locator(".visual-gallery img").evaluateAll(images => images.every(image => image.complete && image.naturalWidth > 0))).toBe(true);
  await page.reload();
  await expect.poll(() => page.locator(".visual-gallery img").evaluateAll(images => images.length > 0 && images.every(image => image.complete && image.naturalWidth > 0))).toBe(true);
  await context.setOffline(false);
});
