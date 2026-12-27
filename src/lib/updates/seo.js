// src/lib/updates/seo.js
// Titles and descriptions for the Updates pages. Every state and notification gets a title built from its own
// data (rate, cycle, effective date), so no two pages share one template. Every title stays under 66 characters
// including " | PayrollTool.in" (Bing reports titles over 70 as too long).

export const BRAND_SUFFIX = ' | PayrollTool.in';
const MAX_TITLE = 66;

export function fitTitle(candidates, suffix = BRAND_SUFFIX, max = MAX_TITLE) {
  const list = candidates.map((c) => String(c || '').trim()).filter(Boolean);
  for (const c of list) if ((c + suffix).length <= max) return c + suffix;
  const room = max - suffix.length - 1;
  const last = list[list.length - 1] || '';
  let cut = last.slice(0, room);
  const sp = cut.lastIndexOf(' ');
  if (sp > room * 0.6) cut = cut.slice(0, sp);
  return cut.replace(/[\s,:;-]+$/, '') + '\u2026' + suffix;
}

const clip = (s, n) => {
  const t = String(s);
  if (t.length <= n) return t;
  const cut = t.slice(0, n - 1);
  const sp = cut.lastIndexOf(' ');
  return (sp > n * 0.6 ? cut.slice(0, sp) : cut).replace(/[\s,;:(-]+$/, '') + '\u2026';
};

// ---------- notifications ----------
export function notificationTitle(n) {
  return fitTitle([n.seoTitle, n.title]);
}

export function breadcrumbName(n) {
  return n.seoTitle || clip(n.title, 60);
}

export function notificationDescription(n) {
  const short = String(n.short || '').trim();
  if (short.length >= 110) return clip(short, 158);
  const base = String(n.seoTitle || n.title || '').replace(/[.:]+$/, '');
  return clip(base + '. What changed, who it affects and the official source.', 158);
}

// ---------- state pages: data-driven ----------
const money = (v) => {
  if (v === null || v === undefined || v === '') return null;
  const num = Number(String(v).replace(/[^0-9.]/g, ''));
  return Number.isFinite(num) && num > 0 ? 'Rs ' + num.toLocaleString('en-IN') : null;
};
const freqWord = (text) => {
  const t = String(text || '').toLowerCase();
  if (/half/.test(t)) return 'Half-Yearly';
  if (/annual|yearly/.test(t)) return 'Annual';
  if (/quarter/.test(t)) return 'Quarterly';
  return 'Monthly';
};

// row: the state's record (PT: cycle; MW: uns, eff; LWF: emp, empr)
export function stateTitle(topicKey, stateName, row = {}) {
  const s = stateName;
  if (topicKey === 'pt') {
    const f = freqWord(row.cycle);
    return fitTitle([`${s} PT: ${f} Payment Slabs`, `${s} PT Slabs: ${f} Payment`, `${s} Professional Tax Slabs`, s]);
  }
  if (topicKey === 'mw') {
    const u = money(row.uns);
    return fitTitle([u ? `${s} Min Wages: Unskilled ${u}` : null, `${s} Minimum Wages Rates`, s]);
  }
  if (topicKey === 'lwf') {
    const e = money(row.emp), r = money(row.empr);
    return fitTitle([e && r ? `${s} LWF: ${e} Employee, ${r} Employer` : null, `${s} LWF Rates`, s]);
  }
  return fitTitle([s]);
}

export function stateDescription(topicKey, stateName, row = {}) {
  const s = stateName;
  // Facts come from the state's own record, so no two states share the same sentence.
  if (topicKey === 'pt') {
    const f = freqWord(row.cycle).toLowerCase();
    const cap = row.cap ? String(row.cap).replace(/\s*\(.*$/, '').trim() : '';
    const rows = row.tables && row.tables[0] && row.tables[0].rows ? row.tables[0].rows : [];
    const topAmt = rows.length ? rows[rows.length - 1].amt : '';
    const top = topAmt && topAmt !== 'Nil' ? ` Top slab ${topAmt}.` : '';
    const ceil = cap ? ` Ceiling ${cap}.` : '';
    return clip(`${s} professional tax: ${f} deduction.${top}${ceil} Due dates and the governing Act.`, 158);
  }
  if (topicKey === 'mw') {
    const u = money(row.uns);
    const rate = u ? ` Unskilled rate ${u} a month.` : '';
    return clip(`${s} minimum wages by skill category.${rate} Revision date and the notification it comes from.`, 158);
  }
  if (topicKey === 'lwf') {
    const e = money(row.emp), r = money(row.empr);
    const amt = e && r ? ` Employee ${e}, employer ${r}.` : '';
    return clip(`${s} Labour Welfare Fund.${amt} Payment frequency, due months and the governing Act.`, 158);
  }
  return clip(s, 158);
}

// Dormant or disputed states: serve no index tag so they do not compete with current pages.
export function isDormantRow(row = {}) {
  return /dormant|sub judice|disputed/i.test(String(row.flag || row.status || ''));
}
