import { cardHtml, jlistsHtml, mwCardHtml } from './render';

const PAGE = 12;
// The page markup. The first 12 notifications are written into the HTML on the server so crawlers see real content.
// Set this to the date you last checked the rates and notices on this page. Update it after each review.
const LAST_CHECKED = '27 December 2026';

export function buildMarkup(data) {
  const rows = data.feed || [];
  const cards = rows.slice(0, PAGE).map(cardHtml).join('');
  const count = `showing ${Math.min(PAGE, rows.length)} of ${rows.length}`;
  const mwCards = (data.mw || []).filter((m) => !/dormant|sub judice|disputed/i.test(String(m.flag || ''))).map(mwCardHtml).join('');
  const ptLists = jlistsHtml('pt', data.pt);
  const lwfLists = jlistsHtml('lwf', data.lwf);
  const moreStyle = rows.length > PAGE ? 'display:block' : 'display:none';
  return `

<section class="intro"><h1>Compliance Updates &amp; Rates</h1>
<p>Statutory notifications that affect Indian payroll - wages, EPF, ESI, PT, LWF, NPS and TDS - explained in plain English and Hindi, with a link to the official source.</p>
<p class="lastchecked">Rates and notices last checked: ${LAST_CHECKED}</p></section>

<div class="upd-wrap">
<div class="tabs">
<button class="tab active" data-panel="feed">Notifications</button>
<button class="tab" data-panel="rates">Minimum Wages</button>
<button class="tab" data-panel="ptp">Professional Tax</button>
<button class="tab" data-panel="lwfp">Labour Welfare Fund</button>
</div>

<div class="panel on" id="feed">
<div class="stats" id="fstats"></div>
<div class="toolbar">
<input id="q" placeholder="Search notifications, references, states&hellip;">
<select id="fcat"><option value="">All categories</option></select>
<select id="fstate"><option value="">All states</option></select>
<select id="fstatus"><option value="">All statuses</option></select>
<select id="fyear"><option value="">All years</option></select>
<span class="count" id="fcount">${count}</span>
</div>
<div class="cardlist" id="cards">${cards}</div>
<button class="more" id="more" style="${moreStyle}">Show more</button>
</div>

<div class="panel" id="rates">
<div class="seo">
<h2>Minimum wage rates by state</h2>
<p>Current notified rates for each state and union territory, by skill category, with the date each revision took effect and a link to the notification.</p>
</div>
<div class="banner" id="mwbanner"></div>
<div class="stats" id="rstats"></div>
<div class="toolbar">
  <div class="seg" id="mwseg"><button class="on" data-v="all">All</button><button data-v="current">Current</button><button data-v="attn">Dormant or disputed</button></div>
  <input id="rq" placeholder="Search a state or union territory&hellip;">
  <span class="count" id="rcount"></span>
</div>
<div class="jgrid" id="rgrid">${mwCards}</div>
</div>

<div class="panel" id="ptp">
<div class="seo">
<h2>Professional Tax by state</h2>
<p>Which states levy Professional Tax, their payment cycle, slab tables and due dates. Open a state for the Act that governs it and the notifications behind its current rates.</p>
</div>
<div class="banner"><b>The constitutional ceiling is Rs. 2,500 per person per year</b> under Article 276(2), whatever a state's slab says. Cycles differ: most states are monthly, Tamil Nadu, Kerala and Puducherry are half-yearly, and Jharkhand is annual. <b>Select a state below</b> for its basis, cycle and due dates.</div>
<div class="jlists" id="ptlists">${ptLists}</div>
</div>

<div class="panel" id="lwfp">
<div class="seo">
<h2>Labour Welfare Fund by state</h2>
<p>Contribution rates for employee and employer, payment frequency and due months for each state that runs a Labour Welfare Fund.</p>
</div>
<div class="banner alert"><b>There is no national convention for the employer-to-employee ratio.</b> Tamil Nadu and Haryana are 1:2. Maharashtra and Chhattisgarh are 1:3. Punjab is 1:4. Madhya Pradesh is 1:5. <b>West Bengal is 1:10</b> - Rs. 3 from the employee, Rs. 30 from the employer. Never derive the employer figure from the employee figure.</div>
<div class="jlists" id="lwflists">${lwfLists}</div>
</div>
</div>

<nav class="statelinks browse" aria-label="Browse by topic"><a href="/updates/minimum-wages">Minimum wages by state</a><a href="/updates/professional-tax">Professional Tax by state</a><a href="/updates/labour-welfare-fund">Labour Welfare Fund by state</a></nav>

`;
}
