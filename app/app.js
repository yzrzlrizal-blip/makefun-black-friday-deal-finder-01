// Bargain Beacon: the deal finder itself. One list page with search,
// category chips, a store picker, a minimum-discount picker and sorting,
// plus a detail page per deal on hash routes:
//
//   #/            the board, best deals first
//   #/deal/<id>   one deal, with its check time, source and verdict
//
// window.__shotReady is false while a page renders and true once it is on
// screen, so a screenshot script knows when to capture.

import { CATEGORIES, CHECKED_LABEL, STORES, deals } from "./deals.js";
import { discountOf, filterDeals, sortDeals } from "./filters.js";
import { dealCard, dealDetail, emptyState, missingDeal } from "./render.js";

const app = document.getElementById("app");

const state = {
  query: "",
  category: "All",
  store: "All",
  minDiscount: 0,
  sort: "best",
  newLowsOnly: false,
};

function newLows() {
  return deals.filter((d) => d.verdict === "new-low").length;
}

function avgDiscount() {
  const total = deals.reduce((sum, d) => sum + discountOf(d), 0);
  return Math.round(total / deals.length);
}

function controls() {
  const chips = CATEGORIES.map(
    (c) =>
      `<button type="button" class="chip${state.category === c ? " active" : ""}" data-category="${c}">${c}</button>`,
  ).join("");
  const stores = STORES.map(
    (s) => `<option value="${s}"${state.store === s ? " selected" : ""}>${s}</option>`,
  ).join("");
  const sorts = [
    ["best", "Best deals first"],
    ["discount", "Biggest % off"],
    ["saving", "Biggest saving ($)"],
    ["price-low", "Lowest price"],
    ["price-high", "Highest price"],
  ]
    .map(([v, label]) => `<option value="${v}"${state.sort === v ? " selected" : ""}>${label}</option>`)
    .join("");
  const discounts = [0, 20, 30, 40, 50]
    .map(
      (d) =>
        `<option value="${d}"${state.minDiscount === d ? " selected" : ""}>${d === 0 ? "Any discount" : d + "% off or more"}</option>`,
    )
    .join("");
  return `<section class="controls" aria-label="Find a deal">
    <label class="search-label">Search deals
      <input id="search" type="search" placeholder="Try “airpods”, “TV” or “lego”…" value="${state.query.replace(/"/g, "&quot;")}">
    </label>
    <div class="chips" role="group" aria-label="Category">${chips}</div>
    <div class="pickers">
      <label>Store <select id="store">${stores}</select></label>
      <label>Discount <select id="discount">${discounts}</select></label>
      <label>Sort by <select id="sort">${sorts}</select></label>
      <label class="newlows"><input id="newlows" type="checkbox"${state.newLowsOnly ? " checked" : ""}> New lows only</label>
    </div>
  </section>`;
}

function listPage() {
  const shown = sortDeals(
    filterDeals(deals, state.query, state.category, state.store, state.minDiscount, state.newLowsOnly),
    state.sort,
  );
  const stats = `<section class="stats">
    <p><strong>${deals.length} deals</strong> checked ${CHECKED_LABEL}</p>
    <p><strong>${newLows()} new lows</strong> · average discount <strong>${avgDiscount()}%</strong></p>
    <p class="showing">Showing ${shown.length} of ${deals.length} deals</p>
  </section>`;
  const cards = shown.length ? shown.map(dealCard).join("") : emptyState();
  return stats + controls() + `<div class="grid">${cards}</div>`;
}

function render() {
  window.__shotReady = false;
  const match = location.hash.match(/^#\/deal\/([^/?]+)/);
  if (match) {
    const found = deals.find((d) => d.id === decodeURIComponent(match[1]));
    document.title = `${found ? found.title : "Deal not found"} | Bargain Beacon`;
    app.innerHTML = found ? dealDetail(found, deals) : missingDeal();
  } else {
    document.title = "Bargain Beacon — Black Friday Deal Finder";
    app.innerHTML = listPage();
    const search = document.getElementById("search");
    const store = document.getElementById("store");
    const discount = document.getElementById("discount");
    const sort = document.getElementById("sort");
    const newlows = document.getElementById("newlows");
    search.addEventListener("input", () => {
      state.query = search.value;
      refreshGrid();
    });
    newlows.addEventListener("change", () => {
      state.newLowsOnly = newlows.checked;
      render();
    });
    store.addEventListener("change", () => {
      state.store = store.value;
      render();
    });
    discount.addEventListener("change", () => {
      state.minDiscount = Number(discount.value);
      render();
    });
    sort.addEventListener("change", () => {
      state.sort = sort.value;
      render();
    });
    app.querySelectorAll(".chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        state.category = chip.dataset.category;
        render();
      });
    });
  }
  window.scrollTo(0, 0);
  window.__shotReady = true;
}

function refreshGrid() {
  const shown = sortDeals(
    filterDeals(deals, state.query, state.category, state.store, state.minDiscount, state.newLowsOnly),
    state.sort,
  );
  const grid = app.querySelector(".grid");
  const showing = app.querySelector(".showing");
  if (grid) grid.innerHTML = shown.length ? shown.map(dealCard).join("") : emptyState();
  if (showing) showing.textContent = `Showing ${shown.length} of ${deals.length} deals`;
}

window.addEventListener("hashchange", render);
render();
