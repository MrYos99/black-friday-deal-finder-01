// Boot: wires the controls, the hash routes and the first render.
// Routes: #/ is the deal list, #/deal/<id> is one deal's page.

import { deals, CHECKED_AT } from "./data.js";
import { applyFilters, categories, stores } from "./filters.js";
import { cardHTML, detailHTML, renderStats, checkedLabel } from "./render.js";

const grid = document.getElementById("grid");
const detail = document.getElementById("detail");
const count = document.getElementById("count");
const search = document.getElementById("search");
const categorySel = document.getElementById("category");
const storeSel = document.getElementById("store");
const discountSel = document.getElementById("discount");
const sortSel = document.getElementById("sort");

function fillSelect(sel, values, label) {
  sel.innerHTML = `<option value="all">${label}</option>` +
    values.map((v) => `<option value="${v}">${v}</option>`).join("");
}

fillSelect(categorySel, categories(deals), "All categories");
fillSelect(storeSel, stores(deals), "All stores");
renderStats(document.getElementById("stats"), deals);
document.getElementById("checked-line").textContent =
  `All ${deals.length} prices checked ${checkedLabel(CHECKED_AT)} against the sources named on each deal. Prices can change — check the store page before you buy.`;

// Shareable filtered views: ?q=…&category=…&store=…&discount=…&sort=…
// deep-links the list, while the hash still carries the deal detail route.
function readUrlState() {
  const params = new URLSearchParams(location.search);
  const q = params.get("q");
  if (q) search.value = q;
  for (const [key, el] of [["category", categorySel], ["store", storeSel], ["discount", discountSel], ["sort", sortSel]]) {
    const v = params.get(key);
    if (v && [...el.options].some((o) => o.value === v)) el.value = v;
  }
}

function writeUrlState() {
  const params = new URLSearchParams();
  const o = currentOpts();
  if (o.query) params.set("q", o.query);
  if (o.category !== "all") params.set("category", o.category);
  if (o.store !== "all") params.set("store", o.store);
  if (o.minDiscount) params.set("discount", o.minDiscount);
  if (o.sort !== "discount") params.set("sort", o.sort);
  const qs = params.toString();
  history.replaceState(null, "", location.pathname + (qs ? "?" + qs : "") + location.hash);
}

function currentOpts() {
  return {
    query: search.value,
    category: categorySel.value,
    store: storeSel.value,
    minDiscount: discountSel.value,
    sort: sortSel.value,
  };
}

function renderList() {
  const list = applyFilters(deals, currentOpts());
  detail.hidden = true;
  grid.hidden = false;
  grid.innerHTML = list.length
    ? list.map(cardHTML).join("")
    : `<p class="empty">No deals match that search. Try a different word, category or store.</p>`;
  count.textContent = list.length === deals.length
    ? `Showing all ${list.length} deals`
    : `Showing ${list.length} of ${deals.length} deals`;
}

function renderRoute() {
  const hash = location.hash || "#/";
  const m = hash.match(/^#\/deal\/([\w-]+)$/);
  if (m) {
    const deal = deals.find((d) => d.id === m[1]);
    if (deal) {
      grid.hidden = true;
      detail.hidden = false;
      detail.innerHTML = detailHTML(deal, deals);
      count.textContent = deal.title;
      window.scrollTo(0, 0);
      return;
    }
  }
  renderList();
}

[search, categorySel, storeSel, discountSel, sortSel].forEach((el) =>
  el.addEventListener("input", () => { writeUrlState(); renderList(); }));
window.addEventListener("hashchange", renderRoute);
readUrlState();
renderRoute();
