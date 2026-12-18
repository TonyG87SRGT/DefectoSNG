import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { findRelatedCriteria } from "../js/criterionLinks.js";
import { APP_PATHS } from "../js/pwaConfig.js";

const read = name => JSON.parse(readFileSync(new URL("../data/" + name + ".json", import.meta.url), "utf8"));
const cards = read("vasin").filter(entry => entry.chapter);
const vik = read("vik");
const criteria = read("criteria");

test("Васин и соавторы: соответствие оглавлению и страницам, ссылки на ВИК", () => {
  const contents = { "3.1": 13, "3.2": 13, "4": 5, "5": 7 };
  assert.deepEqual(cards.map(entry => entry.chapter), ["3.1", "3.2", "4", "5"].flatMap(prefix =>
    Array.from({ length: contents[prefix] }, (_, i) => prefix + "." + (i + 1))));
  for (const card of cards) {
    const [start, end = start] = card.pages.split("–").map(Number);
    for (const slot of card.mediaSlots) {
      const page = Number(slot.src.match(/\/p(\d+)-/)[1]);
      assert.ok(page >= start && page <= end && APP_PATHS.includes(slot.src), slot.src);
      assert.ok(slot.caption.endsWith("с. " + page));
    }
    if (card.vikId) assert.ok(vik.some(entry => entry.id === card.vikId), card.title);
    assert.deepEqual(findRelatedCriteria(criteria, card, "vasin"), []);
  }
  assert.equal(cards.filter(card => card.excerpt).length, 7);
  assert.equal(new Set(cards.flatMap(card => card.mediaSlots.map(slot => slot.src))).size, 77);
});
