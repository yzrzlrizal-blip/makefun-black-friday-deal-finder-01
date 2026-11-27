// Filtering and sorting for the deal board. Pure functions over the deals
// list, so the list page and the detail page share one set of rules.

export function discountOf(deal) {
  return Math.round((1 - deal.price / deal.was) * 100);
}

export function savedOf(deal) {
  return Math.round((deal.was - deal.price) * 100) / 100;
}

// Verdict strength, best first, for the "best deals first" sort.
const VERDICT_RANK = { "new-low": 0, strong: 1, routine: 2, "check-list": 3 };

export function filterDeals(deals, query, category, store, minDiscount, newLowsOnly) {
  const q = query.trim().toLowerCase();
  return deals.filter((deal) => {
    if (category !== "All" && deal.category !== category) return false;
    if (store !== "All" && deal.store !== store) return false;
    if (discountOf(deal) < minDiscount) return false;
    if (newLowsOnly && deal.verdict !== "new-low") return false;
    if (q) {
      const hay = `${deal.title} ${deal.store} ${deal.category}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
}

export function sortDeals(deals, mode) {
  const list = [...deals];
  if (mode === "discount") {
    list.sort((a, b) => discountOf(b) - discountOf(a) || a.price - b.price);
  } else if (mode === "price-low") {
    list.sort((a, b) => a.price - b.price);
  } else if (mode === "price-high") {
    list.sort((a, b) => b.price - a.price);
  } else if (mode === "saving") {
    list.sort((a, b) => savedOf(b) - savedOf(a));
  } else {
    // "best": verdict first, then discount, then price.
    list.sort(
      (a, b) =>
        VERDICT_RANK[a.verdict] - VERDICT_RANK[b.verdict] ||
        discountOf(b) - discountOf(a) ||
        a.price - b.price,
    );
  }
  return list;
}

export function money(amount) {
  const whole = Number.isInteger(amount);
  return "$" + amount.toFixed(whole ? 0 : 2);
}
