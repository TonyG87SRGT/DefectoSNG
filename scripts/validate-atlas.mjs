import { SUPPORTED_SECTION_TYPES } from "../js/renderers.js";

export function validateAtlasTree(items, rootIds) {
  const errors = [];
  if (!Array.isArray(items)) return ["корневое значение должно быть массивом"];
  const valid = items.filter(item => item && typeof item === "object" && !Array.isArray(item));
  const byId = new Map(valid.map(item => [item.id, item]));
  const roots = new Set(rootIds);
  for (const item of valid) {
    const at = item.id || "без id";
    if (item.parentId && byId.get(item.parentId)?.type !== "section") errors.push(`${at}: родитель должен быть существующим разделом`);
    const seen = new Set();
    let cursor = item;
    while (cursor && !seen.has(cursor.id)) {
      seen.add(cursor.id);
      if (!cursor.parentId) break;
      cursor = byId.get(cursor.parentId);
    }
    if (cursor?.parentId && seen.has(cursor.parentId)) errors.push(`${at}: цикл parentId`);
    if (!cursor || !roots.has(cursor.id)) errors.push(`${at}: карточка недоступна из визуальных коллекций`);
    if (item.sections != null && !Array.isArray(item.sections)) errors.push(`${at}: sections должен быть массивом`);
    for (const [index, section] of (Array.isArray(item.sections) ? item.sections : []).entries()) {
      if (!section || !SUPPORTED_SECTION_TYPES.includes(section.type)) {
        errors.push(`${at}.sections[${index}]: неподдерживаемый тип секции`);
        continue;
      }
      if (["list", "steps", "facts", "comparison", "methods", "links", "documents", "related"].includes(section.type) && !Array.isArray(section.items)) errors.push(`${at}.sections[${index}]: требуется массив items`);
      if (section.type === "table" && (!Array.isArray(section.rows) || !Array.isArray(section.headers))) errors.push(`${at}.sections[${index}]: таблица требует headers и rows`);
    }
    const leaf = !valid.some(child => child.parentId === item.id);
    if (leaf && item.type !== "section" && !item.hidden && item.status !== "draft") {
      const image = item.atlas?.photo || item.atlas?.scheme || (item.mediaSlots || []).some(slot => slot.src) ||
        (Array.isArray(item.sections) && item.sections.some(section => section?.type === "image" && section.src));
      if (!image) errors.push(`${at}: визуальная карточка не содержит изображения`);
    }
  }
  return errors;
}
