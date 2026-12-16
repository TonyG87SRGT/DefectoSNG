import test from "node:test";
import assert from "node:assert/strict";
import { loadData } from "../js/store.js";
import { downloadCollection, getCollectionAssets, inspectOfflineAssets } from "../js/offline.js";

test("ошибка скачивания не объявляет коллекцию готовой, повтор догружает только недостающий файл", async () => {
  const savedFetch = globalThis.fetch;
  const descriptors = Object.fromEntries(["document", "navigator", "caches"].map(key => [key, Object.getOwnPropertyDescriptor(globalThis, key)]));
  const stored = new Map();
  const cache = { match: async key => stored.get(key)?.clone(), put: async (key, response) => stored.set(key, response.clone()) };
  try {
    Object.defineProperty(globalThis, "document", { configurable: true, value: { baseURI: "https://example.test/" } });
    Object.defineProperty(globalThis, "navigator", { configurable: true, value: { serviceWorker: { controller: {} } } });
    Object.defineProperty(globalThis, "caches", { configurable: true, value: { open: async () => cache } });
    globalThis.fetch = async url => ({ ok: true, json: async () => String(url).endsWith("vik.json") ? [
      { id: "vik-defects", type: "section", title: "Атлас", coverImage: "images/cover.jpg" },
      { id: "one", parentId: "vik-defects", title: "Дефект", atlas: { photo: "images/one.jpg" }, sections: [{ type: "image", src: "images/two.jpg" }] }
    ] : [] });
    await loadData("https://example.test/");
    const assets = getCollectionAssets("vik", "vik-defects");
    assert.equal(assets.length, 3);
    let fail = true;
    const requests = [];
    globalThis.fetch = async url => {
      requests.push(url);
      return new Response("image", { status: fail && url.endsWith("two.jpg") ? 503 : 200 });
    };
    await assert.rejects(downloadCollection("vik", "vik-defects"), /Не сохранено изображений: 1/);
    assert.equal((await inspectOfflineAssets(assets)).count, 2);
    fail = false;
    requests.length = 0;
    const [first, second] = await Promise.all([downloadCollection("vik", "vik-defects"), downloadCollection("vik", "vik-defects")]);
    assert.equal(first.count, 3);
    assert.equal(second.count, 3);
    assert.deepEqual(requests, ["https://example.test/images/two.jpg"]);
  } finally {
    globalThis.fetch = savedFetch;
    for (const [key, descriptor] of Object.entries(descriptors)) {
      if (descriptor) Object.defineProperty(globalThis, key, descriptor);
      else delete globalThis[key];
    }
  }
});
