// Search, filter and sort logic for the deal finder. Pure functions over
// the deals array: no DOM access here, so the rules are easy to test and
// easy to read in the dossier outline.

export function discountPct(deal) {
  return Math.round(((deal.was - deal.price) / deal.was) * 100);
}

export function saveAmount(deal) {
  return +(deal.was - deal.price).toFixed(2);
}

// The honest verdict: bands from the discount alone, so the label always
// matches the two prices shown. Nothing here claims a low the prices do
// not support.
export function verdict(deal) {
  const pct = discountPct(deal);
  if (pct >= 50) return { label: "Best price yet", level: "best" };
  if (pct >= 30) return { label: "Strong price", level: "strong" };
  if (pct >= 15) return { label: "Solid saving", level: "solid" };
  return { label: "Routine sale", level: "routine" };
}

export function categories(deals) {
  return [...new Set(deals.map((d) => d.category))].sort();
}

export function stores(deals) {
  return [...new Set(deals.map((d) => d.store))].sort();
}

// One pass over the deals: text search, category, store, minimum
// discount, then the chosen sort. Best discount first is the default,
// because the best deals belong at the top.
export function applyFilters(deals, opts) {
  const q = (opts.query || "").trim().toLowerCase();
  let out = deals.filter((d) => {
    if (opts.category && opts.category !== "all" && d.category !== opts.category) return false;
    if (opts.store && opts.store !== "all" && d.store !== opts.store) return false;
    if (opts.minDiscount && discountPct(d) < Number(opts.minDiscount)) return false;
    if (q) {
      const hay = `${d.title} ${d.store} ${d.category}`.toLowerCase();
      if (!hay.includes(q)) return false;
    }
    return true;
  });
  const sort = opts.sort || "discount";
  out = [...out];
  if (sort === "discount") out.sort((a, b) => discountPct(b) - discountPct(a));
  else if (sort === "saving") out.sort((a, b) => saveAmount(b) - saveAmount(a));
  else if (sort === "price-asc") out.sort((a, b) => a.price - b.price);
  else if (sort === "price-desc") out.sort((a, b) => b.price - a.price);
  return out;
}

// Deals for the same product at another store, for the cross-store
// comparison on the detail view. Same title, different store.
export function sameProductElsewhere(deals, deal) {
  return deals.filter((d) => d.title === deal.title && d.store !== deal.store);
}
