import { matchesSearchTokens, normalizeSearchText, splitSearchQuery, tokenizeSearch } from "./searchCore.js";

const GENERIC_TOKENS = new Set([
  "атлас", "дефект", "дефекты", "индикация", "индикации", "сигнал", "сигналы",
  "сварной", "сварного", "соединение", "соединения", "контроль", "поверхность",
  "внутренний", "внутренние", "одиночный", "одиночные", "учебный", "признак"
]);

function comparableTokens(value) {
  return tokenizeSearch(value)
    .filter(token => token.length >= 4 && !GENERIC_TOKENS.has(token))
    .map(token => token.slice(0, Math.min(token.length, 7)));
}

// Match named defects, not incidental examples from descriptions and notes.
const DEFECT_FAMILIES = [
  ["подрез", /подрез/],
  ["пора", /(?:^|\s)пор(?:$|\s|а|ы|ист)/],
  ["трещина", /трещин/],
  ["непровар", /непровар|неполн\S* проплав|неполн\S* проникнов/],
  ["несплавление", /несплавлен/],
  ["включение", /включен/],
  ["кратер", /кратер/],
  ["прожог", /прожог/],
  ["наплыв", /наплыв/],
  ["смещение кромок", /смещен.*кром|кром.*смещен/],
  ["усиление", /усилени|выпуклост/],
  ["западание", /западан/],
  ["вогнутость корня", /вогнутост.*корн|корн.*вогнутост/],
  ["избыточное проплавление", /избыточн\S* проплав|чрезмерн\S* проплав/],
  ["незаполненная разделка", /незаполн\S* разделк|неполност\S* заполн/],
  ["расслоение", /расслоен/],
  ["брызги", /брызг/],
  ["свищ", /свищ/]
];

function families(value) {
  const text = normalizeSearchText(value);
  return DEFECT_FAMILIES.filter(([, pattern]) => pattern.test(text)).map(([name]) => name);
}

export function getCriterionSearchTerm(item) {
  return families(item?.title || "")[0] || String(item?.title || "").trim();
}

export function findRelatedCriteria(criteriaData, item, methodKey, limit = 8) {
  if (!criteriaData?.criteria || !item) return [];
  if (["uzk", "vibration", "vasin"].includes(methodKey) ||
      ["vik-fractography", "pvk-atlas-nonrelevant", "pvk-atlas-process", "rk-atlas-artifacts"].includes(item.parentId) ||
      /ложн|нерелевант|фон|загрязнен|ошибк|геометрическ|царапин|шероховат|очистк|пенетрант|проявител/.test(normalizeSearchText(item.title))) return [];
  const identity = item.title || "";
  const itemFamilies = families(identity);
  if (!itemFamilies.length) return [];
  const itemTokens = comparableTokens(identity);
  if (!itemTokens.length) return [];
  return criteriaData.criteria.map((criterion, index) => {
    if (criterion.method !== methodKey) return null;
    const text = [criterion.defect, ...(criterion.aliases || [])].join(" ");
    const criterionFamilies = families(text);
    const familyMatches = itemFamilies.filter(name => criterionFamilies.includes(name)).length;
    if (itemFamilies.length && !familyMatches) return null;
    if (itemFamilies.includes("трещина") && !criterionFamilies.includes("трещина")) return null;
    if (item.parentId === "vik-base-metal-defects" && !/основн.*металл/.test(normalizeSearchText(text))) return null;
    const criterionTokens = comparableTokens(text);
    const shared = itemTokens.filter(itemToken => criterionTokens.some(criterionToken =>
      itemToken.startsWith(criterionToken) || criterionToken.startsWith(itemToken)));
    if (!familyMatches && !shared.length) return null;
    const exact = normalizeSearchText(criterion.defect) === normalizeSearchText(item.title);
    return { criterion, index, score: familyMatches * 100 + shared.length * 10 + (exact ? 200 : 0) };
  }).filter(Boolean)
    .sort((a, b) => b.score - a.score || a.index - b.index)
    .slice(0, limit)
    .map(result => result.criterion);
}

export function getCriterionContext(criteriaData, criterion) {
  const standard = criteriaData?.standards?.find(item => item.basisDocuments.includes(criterion?.source?.basisDocument));
  const method = criteriaData?.methods?.find(item => item.id === criterion?.method);
  return { standard, method };
}

export function searchCriteria(data, query, { standardId, method } = {}) {
  const { tokens, methods } = splitSearchQuery(query);
  if (!tokens.length && !methods.length) return [];
  return data.criteria.map((criterion, index) => {
    if (methods.length && !methods.includes(criterion.method)) return null;
    const { standard } = getCriterionContext(data, criterion);
    const names = tokenizeSearch([criterion.defect, ...(criterion.aliases || [])].join(" "));
    const text = [criterion.defect, ...(criterion.aliases || []), criterion.method,
      standard?.title, standard?.shortTitle, ...(standard?.searchAliases || [])].filter(Boolean).join(" ");
    if (!matchesSearchTokens(tokenizeSearch(text), tokens)) return null;
    return { criterion, index, score: (normalizeSearchText(criterion.defect) === normalizeSearchText(query) ? 1000 : 0) +
      (matchesSearchTokens(names, tokens) ? 200 : 0) +
      (standard?.id === standardId ? 50 : 0) + (criterion.method === method ? 10 : 0) };
  }).filter(Boolean).sort((a, b) => b.score - a.score || a.index - b.index).map(result => result.criterion);
}
