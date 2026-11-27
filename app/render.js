// Rendering for Bargain Beacon: the deal cards on the list page and the
// full page for one deal. Everything shown comes from deals.js; nothing is
// fetched from the network at run time.

import { CHECKED_LABEL, VERDICTS } from "./deals.js";
import { discountOf, money, savedOf } from "./filters.js";

function escapeHtml(text) {
  return text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function verdictBadge(deal) {
  const v = VERDICTS[deal.verdict];
  return `<span class="verdict verdict-${deal.verdict}">${v.label}</span>`;
}

export function dealCard(deal) {
  const pct = discountOf(deal);
  const per = deal.per ? `<span class="per">/${deal.per}</span>` : "";
  const term = deal.term ? `<p class="term">${escapeHtml(deal.term)}</p>` : "";
  return `<article class="card" data-id="${deal.id}">
    <div class="card-top">
      <span class="store">${escapeHtml(deal.store)}</span>
      <span class="category">${escapeHtml(deal.category)}</span>
    </div>
    <h2><a href="#/deal/${deal.id}">${escapeHtml(deal.title)}</a></h2>
    <p class="prices">
      <span class="price">${money(deal.price)}${per}</span>
      <span class="was">${money(deal.was)}${per}</span>
      <span class="pct">−${pct}%</span>
    </p>
    <p class="save">You save ${money(savedOf(deal))}</p>
    ${term}
    <p class="verdict-line">${verdictBadge(deal)} <span class="verdict-note">${escapeHtml(VERDICTS[deal.verdict].note)}</span></p>
    <p class="evidence">${escapeHtml(deal.evidence)}</p>
    <p class="checked">Price checked ${CHECKED_LABEL} · Source: ${escapeHtml(deal.source)}</p>
    <p class="actions"><a class="buy" href="${deal.url}" target="_blank" rel="noopener">View at ${escapeHtml(deal.store)} →</a>
    <a class="details" href="#/deal/${deal.id}">Details</a></p>
  </article>`;
}

export function dealDetail(deal, siblings) {
  const pct = discountOf(deal);
  const per = deal.per ? ` per ${deal.per}` : "";
  const term = deal.term ? `<p><strong>Terms:</strong> ${escapeHtml(deal.term)}</p>` : "";
  const same = siblings.filter((d) => d.id !== deal.id && d.category === deal.category).slice(0, 3);
  const sameList = same.length
    ? `<section class="same"><h2>More ${escapeHtml(deal.category)} deals</h2><ul>${same
        .map(
          (d) =>
            `<li><a href="#/deal/${d.id}">${escapeHtml(d.title)}</a> — ${money(d.price)} at ${escapeHtml(d.store)} (−${discountOf(d)}%)</li>`,
        )
        .join("")}</ul></section>`
    : "";
  return `<article class="detail">
    <p class="back"><a href="#/">← All deals</a></p>
    <div class="card-top">
      <span class="store">${escapeHtml(deal.store)}</span>
      <span class="category">${escapeHtml(deal.category)}</span>
    </div>
    <h1>${escapeHtml(deal.title)}</h1>
    <p class="prices big">
      <span class="price">${money(deal.price)}${per}</span>
      <span class="was">${money(deal.was)}${per}</span>
      <span class="pct">−${pct}%</span>
    </p>
    <p class="save">You save ${money(savedOf(deal))} (${pct}% off the usual price)</p>
    ${term}
    <p class="verdict-line">${verdictBadge(deal)} <span class="verdict-note">${escapeHtml(VERDICTS[deal.verdict].note)}</span></p>
    <p class="evidence"><strong>Is it really a deal?</strong> ${escapeHtml(deal.evidence)}</p>
    <dl class="facts">
      <dt>Store</dt><dd>${escapeHtml(deal.store)}</dd>
      <dt>Usual price</dt><dd>${money(deal.was)}${per}</dd>
      <dt>Sale price</dt><dd>${money(deal.price)}${per}</dd>
      <dt>Price checked</dt><dd>${CHECKED_LABEL}</dd>
      <dt>Where it was read</dt><dd>${escapeHtml(deal.source)}</dd>
    </dl>
    <p class="actions"><a class="buy" href="${deal.url}" target="_blank" rel="noopener">View at ${escapeHtml(deal.store)} →</a></p>
    ${sameList}
  </article>`;
}

export function emptyState() {
  return `<p class="empty">No deals match that search. Try a different word, store or discount.</p>`;
}

export function missingDeal() {
  return `<p class="empty">That deal is not on the board. <a href="#/">Back to all deals</a></p>`;
}
