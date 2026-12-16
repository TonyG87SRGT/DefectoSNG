import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { ATLAS_COLLECTIONS } from "../js/config.js";
import { findRelatedCriteria, getCriterionSearchTerm, searchCriteria } from "../js/criterionLinks.js";
import { getRouteHash, parseRoute } from "../js/router.js";

test("упрощённая навигация содержит только атлас, критерии и избранное", () => {
  const html = readFileSync(new URL("../index.html", import.meta.url), "utf8");
  assert.deepEqual([...html.matchAll(/data-action="([^"]+)"/g)].map(match => match[1]), ["atlas", "criteria", "favorites"]);
  assert.match(html, /Найти дефект или критерий/);
});

test("все восемь визуальных коллекций имеют уникальную точку входа", () => {
  assert.equal(ATLAS_COLLECTIONS.length, 8);
  assert.equal(new Set(ATLAS_COLLECTIONS.map(item => `${item.method}:${item.rootId}`)).size, 8);
});

test("новые и старые ссылки атласа ведут в единый визуальный маршрут", () => {
  const route = { view: "atlasItem", method: "rk", itemId: "rk-atlas-crack" };
  assert.deepEqual(parseRoute(getRouteHash(route)), route);
  assert.deepEqual(parseRoute("#article=vik:vik-cracks"), { view: "atlasItem", method: "vik", itemId: "vik-cracks" });
  assert.deepEqual(parseRoute("#task=criteria"), { view: "criteria", query: "" });
});

test("визуальная карточка получает только критерии своего метода", () => {
  const data = { criteria: [
    { id: "rk-pore", method: "rk", defect: "Поры и включения", aliases: ["газовая пора"] },
    { id: "vik-pore", method: "vik", defect: "Наружная пора", aliases: ["пора"] },
    { id: "vik-crack", method: "vik", defect: "Трещина", aliases: [] }
  ] };
  const item = { title: "Одиночная газовая пора", summary: "Округлое потемнение", tags: ["пора"] };
  assert.deepEqual(findRelatedCriteria(data, item, "rk").map(item => item.id), ["rk-pore"]);
  assert.match(getCriterionSearchTerm(item), /пор/);
});

const realCriteria = JSON.parse(readFileSync(new URL("../data/criteria.json", import.meta.url), "utf8"));
test("метод и случайное упоминание не создают ложную связь", () => {
  assert.deepEqual(findRelatedCriteria(realCriteria, { title: "Абсолютнонесуществующееявление" }, "vik"), []);
  const vik = JSON.parse(readFileSync(new URL("../data/vik.json", import.meta.url), "utf8"));
  const undercut = findRelatedCriteria(realCriteria, vik.find(item => item.id === "vik-undercut"), "vik");
  assert.ok(undercut.length > 0);
  assert.ok(undercut.every(item => /подрез/i.test([item.defect, ...(item.aliases || [])].join(" "))));
  assert.ok(!undercut.some(item => item.id === "rb305-vik-base-local"));
  assert.deepEqual(findRelatedCriteria(realCriteria, { title: "Донный эхо-сигнал", summary: "Возможны трещины" }, "uzk"), []);
  assert.deepEqual(findRelatedCriteria(realCriteria, { title: "Ложная индикация трещины" }, "pvk"), []);
  assert.deepEqual(findRelatedCriteria(realCriteria, { title: "Пористая поверхность", parentId: "pvk-atlas-nonrelevant" }, "pvk"), []);
  assert.deepEqual(findRelatedCriteria(realCriteria, { title: "Усталостный излом", parentId: "vik-fractography" }, "vik"), []);
});

test("Найти все использует название дефекта, а не случайное последнее слово", () => {
  for (const [title, expected] of [["Смещение кромок", "смещение кромок"], ["Брызги металла", "брызги"],
    ["Западание между валиками", "западание"], ["Непровар", "непровар"]]) {
    assert.equal(getCriterionSearchTerm({ title }), expected);
  }
});

test("поиск критериев возвращает все совпадения и ранжирует выбранную НТД", () => {
  const data = { standards: [{ id: "preferred", basisDocuments: ["p"] }, { id: "other", basisDocuments: ["o"] }], methods: [],
    criteria: Array.from({ length: 30 }, (_, index) => ({ id: String(index), defect: "Подрез", method: "vik", source: { basisDocument: index === 29 ? "p" : "o" } })) };
  const result = searchCriteria(data, "подреза", { standardId: "preferred", method: "vik" });
  assert.equal(result.length, 30);
  assert.equal(result[0].id, "29");
  assert.ok(searchCriteria(realCriteria, "УЗК РВС").some(item => item.id === "rb305-uzk-table"));
});

test("ключевые карточки реального атласа связаны с нормативными критериями", () => {
  const criteriaData = JSON.parse(readFileSync(new URL("../data/criteria.json", import.meta.url), "utf8"));
  const cases = [
    ["vik", { title: "Подрез", summary: "Углубление вдоль границы шва", tags: ["подрез"] }],
    ["rk", { title: "Трещина", summary: "Линейная несплошность", tags: ["трещина"] }],
    ["rk", { title: "Непровар в корне шва", summary: "Непровар", tags: ["непровар"] }],
    ["pvk", { title: "Линейная индикация трещины", summary: "Поверхностная трещина", tags: ["трещина"] }]
  ];
  for (const [method, item] of cases) {
    const matches = findRelatedCriteria(criteriaData, item, method);
    assert.ok(matches.length > 0, `${method}: ${item.title}`);
    assert.ok(matches.some(match => /подрез|трещ|непровар/i.test(match.defect)), `${method}: ${item.title}`);
  }
});
