import { loadCriteriaData, renderCriteriaFinder } from "./criteria.js";
import { content, navButtons, searchInput, setActiveNav } from "./dom.js";
import { renderFavorites, updateFavoriteBadge } from "./favorites.js";
import { setupImageViewer } from "./imageViewer.js";
import { registerPwa } from "./pwa.js";
import { navigate, parseRoute, replaceRoute, startRouter } from "./router.js";
import { buildSearchIndex, renderSearch } from "./search.js";
import { getChildren, getFailedMethods, getItem, isAtlasItem, loadData } from "./store.js";
import { METHODS } from "./config.js";
import { renderAtlasGroup, renderAtlasHome, renderDefect, renderHome, renderNotFound } from "./views.js";

let criteriaData = null;
let routeRevision = 0;

function focusView(route) {
  if (route.view === "home" || route.view === "search") return;
  requestAnimationFrame(() => {
    const heading = content.querySelector("h2[tabindex='-1']");
    if (heading && !content.contains(document.activeElement)) heading.focus();
  });
}

function renderRoute(route) {
  const revision = ++routeRevision;
  searchInput.value = route.view === "search" ? route.query || "" : "";
  if (route.view === "home") { setActiveNav(""); renderHome(criteriaData); }
  else if (route.view === "atlas") { setActiveNav("atlas"); renderAtlasHome(); }
  else if (route.view === "criteria") { setActiveNav("criteria"); renderCriteriaFinder({ criterionId: route.criterionId, query: route.query, isCurrent: () => revision === routeRevision }); }
  else if (route.view === "favorites") { setActiveNav("favorites"); renderFavorites(); }
  else if (route.view === "search") { setActiveNav(""); renderSearch(route.query || ""); }
  else if (route.view === "atlasItem") {
    setActiveNav("atlas");
    const item = getItem(route.method, route.itemId);
    if (!item || !isAtlasItem(route.method, route.itemId)) renderNotFound("Визуальная карточка не найдена");
    else if (getChildren(route.method, route.itemId).length) renderAtlasGroup(route.method, item);
    else renderDefect(route.method, item, criteriaData);
  } else renderNotFound();
  focusView(route);
}

function setupNavigation() {
  document.getElementById("brand-home")?.addEventListener("click", () => navigate({ view: "home" }));
  searchInput.addEventListener("input", event => replaceRoute({ view: "search", query: event.target.value }));
  navButtons.forEach(button => button.addEventListener("click", () => {
    if (button.dataset.action === "atlas") navigate({ view: "atlas" });
    if (button.dataset.action === "criteria") navigate({ view: "criteria", query: "" });
    if (button.dataset.action === "favorites") navigate({ view: "favorites" });
  }));
}

async function bootstrap() {
  registerPwa();
  setupImageViewer();
  setupNavigation();
  await refreshData();
  startRouter(renderRoute);
}

let refreshInProgress = false;
async function refreshData() {
  if (refreshInProgress) return;
  refreshInProgress = true;
  const notice = document.getElementById("data-load-notice") || document.createElement("aside");
  notice.id = "data-load-notice";
  notice.className = "data-load-notice";
  notice.setAttribute("role", "status");
  notice.textContent = "Загрузка данных…";
  content.before(notice);
  const [, criteria] = await Promise.allSettled([loadData(), loadCriteriaData()]);
  if (criteria.status === "fulfilled") criteriaData = criteria.value;
  const failed = getFailedMethods().map(method => METHODS[method].short);
  if (criteria.status === "rejected") failed.push("нормативные критерии");
  buildSearchIndex(criteriaData);
  updateFavoriteBadge();
  notice.replaceChildren();
  notice.hidden = !failed.length;
  if (failed.length) {
    const message = document.createElement("p");
    message.textContent = `Не удалось обновить: ${failed.join(", ")}. Остальные разделы доступны; ранее загруженные данные сохранены.`;
    const retry = document.createElement("button");
    retry.type = "button";
    retry.textContent = "Повторить загрузку";
    retry.addEventListener("click", async () => { await refreshData(); renderRoute(parseRoute()); });
    notice.append(message, retry);
  }
  refreshInProgress = false;
}

bootstrap();
