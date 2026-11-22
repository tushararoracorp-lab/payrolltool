// src/lib/updates/seo.js (new file)
// Keeps every <title> on the Updates pages under Bing's 70-character limit (66 with headroom)
// and builds a useful meta description for notifications. No URL, slug or H1 is affected.

export const BRAND_SUFFIX = ' | PayrollTool.in'; // 16 characters
const MAX_TITLE = 66;

// Pass candidates from best to shortest. The first one that fits with the suffix wins.
// If none fits, the last one is cut at a word boundary and ends with an ellipsis.
export function fitTitle(candidates, suffix = BRAND_SUFFIX, max = MAX_TITLE) {
  const list = candidates.map((c) => String(c || '').trim()).filter(Boolean);
  for (const c of list) if ((c + suffix).length <= max) return c + suffix;
  const room = max - suffix.length - 1; // one character for the ellipsis
  const last = list[list.length - 1] || '';
  let cut = last.slice(0, room);
  const sp = cut.lastIndexOf(' ');
  if (sp > room * 0.6) cut = cut.slice(0, sp);
  return cut.replace(/[\s,:;-]+$/, '') + '\u2026' + suffix;
}

const clip = (s, n) => (String(s).length > n ? String(s).slice(0, n - 1).trimEnd() + '\u2026' : String(s));

// Notifications: the short seo_title (from the database) if there is one, otherwise the headline.
export function notificationTitle(n) {
  return fitTitle([n.seoTitle, n.title]);
}

// The old description was the one-line summary, often under 60 characters, which Google replaces with page text.
export function notificationDescription(n) {
  const short = String(n.short || '').trim();
  if (short.length >= 110) return clip(short, 158);
  const base = String(n.seoTitle || n.title || '').replace(/[.:]+$/, '');
  return clip(base + '. What changed, who it affects and the official source.', 158);
}

// State pages. topicKey is 'pt', 'mw' or 'lwf' (the same keys as TOPICS in pageData.js).
const STATE_TITLES = {
  pt: (s) => [s + ' Professional Tax: Slabs and Due Dates', s + ' Professional Tax Slabs', s + ' Professional Tax'],
  mw: (s) => [s + ' Minimum Wages: Current Rates and VDA', s + ' Minimum Wages: Current Rates', s + ' Minimum Wages'],
  lwf: (s) => [s + ' Labour Welfare Fund: Rates and Due Dates', s + ' Labour Welfare Fund Rates', s + ' LWF Rates'],
};

export function stateTitle(topicKey, stateName) {
  const make = STATE_TITLES[topicKey];
  return fitTitle(make ? make(stateName) : [stateName]);
}
