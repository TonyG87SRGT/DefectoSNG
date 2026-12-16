import { APP_VERSION } from "./pwaConfig.js";
import { getChildren, getItem } from "./store.js";

export const OFFLINE_CACHE_NAME = `defectosng-offline-v${APP_VERSION}`;

export function getCollectionAssets(method, rootId) {
  const assets = new Set();
  const seen = new Set();
  const collect = value => {
    if (typeof value === "string" && value.startsWith("images/") && !value.split("/").includes("..")) assets.add(value);
    else if (Array.isArray(value)) value.forEach(collect);
    else if (value && typeof value === "object") Object.values(value).forEach(collect);
  };
  const visit = id => {
    if (seen.has(id)) return;
    seen.add(id);
    const item = getItem(method, id);
    if (item) collect(item);
    getChildren(method, id).forEach(child => visit(child.id));
  };
  visit(rootId);
  return [...assets];
}

export async function inspectOfflineAssets(assets) {
  const cache = await caches.open(OFFLINE_CACHE_NAME);
  const responses = await Promise.all(assets.map(asset => cache.match(new URL(asset, document.baseURI).href)));
  let bytes = 0;
  let count = 0;
  for (const response of responses) {
    if (!response?.ok) continue;
    count += 1;
    bytes += (await response.blob()).size;
  }
  return { count, total: assets.length, bytes };
}

const activeDownloads = new Map();
export async function downloadCollection(method, rootId, onProgress = () => {}) {
  const key = `${method}:${rootId}`;
  if (activeDownloads.has(key)) return activeDownloads.get(key);
  const task = (async () => {
    if (!navigator.serviceWorker?.controller) throw new Error("Дождитесь подготовки офлайн-режима и повторите загрузку.");
    const assets = getCollectionAssets(method, rootId);
    if (!assets.length) throw new Error("У коллекции нет доступных изображений.");
    const cache = await caches.open(OFFLINE_CACHE_NAME);
    let completed = 0;
    let cursor = 0;
    const errors = [];
    const worker = async () => {
      while (cursor < assets.length) {
        const asset = assets[cursor++];
        try {
          const url = new URL(asset, document.baseURI).href;
          if (!(await cache.match(url))?.ok) {
            const response = await fetch(url, { cache: "reload" });
            if (!response.ok) throw new Error(`HTTP ${response.status}`);
            await cache.put(url, response);
          }
          completed += 1;
        } catch { errors.push(asset); }
        onProgress({ count: completed, total: assets.length });
      }
    };
    await Promise.all(Array.from({ length: Math.min(3, assets.length) }, worker));
    if (errors.length) throw new Error(`Не сохранено изображений: ${errors.length}. Проверьте сеть и свободное место. Повторная загрузка продолжится с сохранённых файлов.`);
    return inspectOfflineAssets(assets);
  })();
  activeDownloads.set(key, task);
  try { return await task; }
  finally { activeDownloads.delete(key); }
}

export function bindOfflineDownloads(container) {
  container.querySelectorAll("[data-download-collection]").forEach(button => {
    const { offlineMethod: method, downloadCollection: rootId } = button.dataset;
    const status = button.parentElement.querySelector("[data-offline-status]");
    const show = result => {
      if (!button.isConnected) return;
      status.textContent = result.total && result.count === result.total
        ? `Доступно офлайн: ${result.total} изображений · ${(result.bytes / 1024 / 1024).toFixed(1)} МБ. После обновления версии скачайте коллекцию заново.`
        : `Сохранено ${result.count} из ${result.total} изображений.`;
    };
    if (!("caches" in globalThis) || !("serviceWorker" in navigator)) {
      button.disabled = true;
      status.textContent = "Скачивание офлайн недоступно в этом браузере.";
      return;
    }
    inspectOfflineAssets(getCollectionAssets(method, rootId)).then(show).catch(() => {
      status.textContent = "Не удалось прочитать офлайн-хранилище. Проверьте разрешения браузера.";
    });
    button.addEventListener("click", async () => {
      button.disabled = true;
      status.textContent = "Подготовка загрузки…";
      try {
        const result = await downloadCollection(method, rootId, progress => {
          if (button.isConnected) status.textContent = `Скачивание: ${progress.count} из ${progress.total}`;
        });
        show(result);
      } catch (error) { if (button.isConnected) status.textContent = error.message; }
      finally { button.disabled = false; }
    });
  });
}
