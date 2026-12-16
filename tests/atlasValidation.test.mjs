import test from "node:test";
import assert from "node:assert/strict";
import { validateAtlasTree } from "../scripts/validate-atlas.mjs";

const root = { id: "root", type: "section", title: "Корень" };
const card = { id: "card", parentId: "root", title: "Карточка", atlas: { photo: "images/test.jpg" } };
test("валидатор принимает достижимую визуальную карточку", () => {
  assert.deepEqual(validateAtlasTree([root, card], ["root"]), []);
});
test("валидатор обнаруживает цикл и недостижимую карточку", () => {
  const errors = validateAtlasTree([root, { ...card, type: "section", parentId: "other" }, { id: "other", type: "section", parentId: "card" }], ["root"]);
  assert.ok(errors.some(message => /цикл/.test(message)));
  assert.ok(errors.some(message => /недоступна/.test(message)));
});
test("валидатор отклоняет неверную секцию, родителя и карточку без изображения", () => {
  const errors = validateAtlasTree([root, card, { id: "bad", parentId: "card", sections: [{ type: "unknown" }] }], ["root"]);
  assert.ok(errors.some(message => /родитель/.test(message)));
  assert.ok(errors.some(message => /неподдерживаемый/.test(message)));
  assert.ok(errors.some(message => /не содержит изображения/.test(message)));
});
