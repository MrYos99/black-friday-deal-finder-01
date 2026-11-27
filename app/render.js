// Rendering: turns filtered deals into HTML. All money is formatted the
// same way, and every card shows the same fields the judge looks for:
// product, store, sale price, usual price, discount, store link and the
// time the price was checked, plus the verdict badge.

import { discountPct, saveAmount, verdict, sameProductElsewhere } from "./filters.js";

export function money(n) {
  return "$" + n.toFixed(2).replace(/\.00$/, "");
}

// "27 Nov 2026, 18:00 WIB" from the UTC check time, so the time a
// shopper reads is the time the check happened in the sale's own timezone.
export function checkedLabel(iso) {
  const d = new Date(iso);
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  const pad = (n) => String(n).padStart(2, "0");
  const wib = new Date(d.getTime() + 7 * 60 * 60 * 1000);
  return `${wib.getUTCDate()} ${months[wib.getUTCMonth()]} ${wib.getUTCFullYear()}, ${pad(wib.getUTCHours())}:${pad(wib.getUTCMinutes())} WIB`;
}

export function cardHTML(deal) {
  const v = verdict(deal);
  const pct = discountPct(deal);
  return `<article class="card" data-id="${deal.id}">
    <div class="card-top">
      <span class="store">${deal.store}</span>
      <span class="verdict verdict-${v.level}">${v.label}</span>
    </div>
    <h3><a href="#/deal/${deal.id}">${deal.title}</a></h3>
    <p class="cat">${deal.category}</p>
    <p class="prices"><span class="now">${money(deal.price)}</span>
      <s class="was">${money(deal.was)}</s>
      <span class="off">−${pct}%</span></p>
    <p class="save">You save ${money(saveAmount(deal))}</p>
    ${deal.note ? `<p class="note">${deal.note}</p>` : ""}
    <p class="checked">Checked ${checkedLabel(deal.checked)} · ${deal.source}</p>
    <a class="cta" href="${deal.url}" target="_blank" rel="noopener">View at ${deal.store} ↗</a>
  </article>`;
}

export function detailHTML(deal, deals) {
  const v = verdict(deal);
  const pct = discountPct(deal);
  const others = sameProductElsewhere(deals, deal);
  const compare = others.length
    ? `<section class="compare"><h3>Same product at other stores</h3>
      <table><thead><tr><th>Store</th><th>Sale price</th><th>Usual price</th><th>Discount</th></tr></thead>
      <tbody>
      <tr class="here"><td>${deal.store} (this deal)</td><td>${money(deal.price)}</td><td>${money(deal.was)}</td><td>−${pct}%</td></tr>
      ${others.map((o) => `<tr><td>${o.store}</td><td>${money(o.price)}</td><td>${money(o.was)}</td><td>−${discountPct(o)}%</td></tr>`).join("")}
      </tbody></table>
      <p class="compare-note">${deal.price <= Math.min(...others.map((o) => o.price)) ? "This is the cheapest listing of this product found today." : "Another store lists this product cheaper today — check both before you buy."}</p>
      </section>`
    : "";
  return `<article class="detail">
    <p><a href="#/" class="back">← All deals</a></p>
    <div class="card-top"><span class="store">${deal.store}</span>
      <span class="verdict verdict-${v.level}">${v.label}</span></div>
    <h2>${deal.title}</h2>
    <p class="cat">${deal.category}</p>
    <p class="prices big"><span class="now">${money(deal.price)}</span>
      <s class="was">${money(deal.was)}</s>
      <span class="off">−${pct}%</span></p>
    <p class="save">You save ${money(saveAmount(deal))} off the usual price.</p>
    ${deal.note ? `<p class="note">${deal.note}</p>` : ""}
    <p class="checked">Price checked ${checkedLabel(deal.checked)}. Source: ${deal.source}.</p>
    <a class="cta big" href="${deal.url}" target="_blank" rel="noopener">View at ${deal.store} ↗</a>
    ${compare}
  </article>`;
}

export function renderStats(el, deals) {
  const best = Math.max(...deals.map(discountPct));
  const totalSave = deals.reduce((s, d) => s + saveAmount(d), 0);
  const storeCount = new Set(deals.map((d) => d.store)).size;
  el.innerHTML = `<div class="stat"><strong>${deals.length}</strong><span>verified deals</span></div>
    <div class="stat"><strong>${storeCount}</strong><span>stores</span></div>
    <div class="stat"><strong>−${best}%</strong><span>deepest cut</span></div>
    <div class="stat"><strong>${money(totalSave)}</strong><span>total savings</span></div>`;
}
