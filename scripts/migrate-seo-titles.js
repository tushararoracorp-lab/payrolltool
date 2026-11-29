// Batch A: short SEO titles for the Updates notifications.
// Adds one column (notifications.seo_title), shows it through v_notifications_live, and fills 98 short titles.
// Rows are matched on the first 8 characters of dedupe_key (the same value as the hash at the end of each notification
// address), which is identical on dev and production. Ids are NOT used: they differ between the two databases.
// Changes no existing column, URL, slug, headline or explanation. Safe to run twice. One transaction: if any step fails
// (or a key matches two rows) nothing is changed. A key with no match in this database is skipped and listed.
// Run on DEV first, check the pages on the branch preview, then on PRODUCTION.
//
// Usage (PowerShell):
//   $env:PROD_DATABASE_URL = '<connection string>'     (dev or production; the script tells you which)
//   node scripts/migrate-seo-titles.js
const path = require('path');
const readline = require('readline');

// [first 8 characters of notifications.dedupe_key, short title]. Each title is 50 characters or fewer.
const TITLES = [
 [
  "3ff505de",
  "Extra Rs 50,000 NPS deduction, Section 80CCD(1B)"
 ],
 [
  "c59dfa02",
  "Draft Labour Code on Industrial Relations Bill"
 ],
 [
  "b1779f31",
  "ESI wage ceiling removed for disabled persons"
 ],
 [
  "e9409799",
  "Section 87A rebate raised to Rs 5,000 (2016)"
 ],
 [
  "3c4c0848",
  "ESIC capitation fee raised to Rs 500 a year"
 ],
 [
  "9118a10e",
  "Section 87A rebate cut to Rs 2,500 (2017)"
 ],
 [
  "8f9d7345",
  "Self-employed NPS deduction raised to 20%"
 ],
 [
  "cb951821",
  "Code on Wages Bill 2017 introduced, later lapsed"
 ],
 [
  "45efa29f",
  "PFRDA 2017 exit rule: death before superannuation"
 ],
 [
  "803a23be",
  "EPF admin charges cut to 0.50% from 1 June 2018"
 ],
 [
  "4058d221",
  "Form 16 Part B revamped with salary break-up"
 ],
 [
  "671b72ec",
  "ESI rates 3.25% and 0.75%, ceiling Rs 21,000"
 ],
 [
  "7d9da07a",
  "OSH Code Central Rules: draft for comment"
 ],
 [
  "ac6a5358",
  "Interest on PF above Rs 2.5 lakh a year taxable"
 ],
 [
  "66e9f36d",
  "EPFO e-nomination moved fully online via UAN"
 ],
 [
  "09fbbd15",
  "PAN-Aadhaar linking mandatory for TDS (2023)"
 ],
 [
  "fb974335",
  "CBDT relief for PAN-Aadhaar linking cases (2024)"
 ],
 [
  "02b4fa39",
  "Rs 75,000 standard deduction, new regime 2025-26"
 ],
 [
  "dcaf70b2",
  "SPREE 2025: ESI registration, no past liabilities"
 ],
 [
  "db0f89b1",
  "UAN activation by Aadhaar Face Authentication"
 ],
 [
  "d2b34861",
  "ESIC amnesty scheme extended to 31 Dec 2026"
 ],
 [
  "87aa0842",
  "Statutory bonus: Rs 21,000 and Rs 7,000 ceilings"
 ],
 [
  "25478c21",
  "ESI Act repealed 21 Nov 2025; rules continue"
 ],
 [
  "996cc4d4",
  "Wages due within 2 working days of exit"
 ],
 [
  "c73f0f9b",
  "Fixed-term employees: gratuity after one year"
 ],
 [
  "30791922",
  "All four Labour Codes in force from 21 Nov 2025"
 ],
 [
  "f2847fe4",
  "NPS exit eased for non-government subscribers"
 ],
 [
  "835b39cf",
  "Four Central Rules re-published for comment"
 ],
 [
  "61a66674",
  "Income-tax Act 2025 in force: TDS renumbered"
 ],
 [
  "7cbd36a7",
  "Form 138 replaces Form 24Q for TDS returns"
 ],
 [
  "39bbeefd",
  "Form 130 replaces Form 16, due 15 June"
 ],
 [
  "85d7a1fd",
  "Central minimum wage VDA revised, 1 April 2026"
 ],
 [
  "87734e46",
  "Other Beneficiaries Medical Scheme 2026 notified"
 ],
 [
  "88c2baff",
  "Central Rules under four Labour Codes, 8 May 2026"
 ],
 [
  "39f04961",
  "ESIC funeral expenses fixed at Rs 20,000"
 ],
 [
  "fbffbfba",
  "ESIC coverage continues when wages cross ceiling"
 ],
 [
  "1c264c96",
  "EPF wage ceiling Rs 15,000, 29 May to 16 Sep 2026"
 ],
 [
  "26b17aed",
  "AMNESTY 2026: exempted PF trusts, until 28 Dec"
 ],
 [
  "12d58dae",
  "EPF Scheme 2026 commences 29 June 2026"
 ],
 [
  "38d6dbc8",
  "EPF and Pension Schemes 2026: claims in 20 days"
 ],
 [
  "81d102d4",
  "VISHWAS 2026: PF damages one-time settlement"
 ],
 [
  "b42acffc",
  "Employees' Enrolment Campaign 2026, to 31 Oct"
 ],
 [
  "24e03957",
  "EPF wage ceiling raised to Rs 25,000 a month"
 ],
 [
  "5eb39997",
  "Central minimum wages revised, 1 Oct 2026"
 ],
 [
  "715bc185",
  "EPFO: September 2026 ECR due date now 31 October"
 ],
 [
  "8536dd8c",
  "How minimum wage revisions reach payroll"
 ],
 [
  "f1b90c89",
  "Andhra Pradesh professional tax slabs, 2013"
 ],
 [
  "22418d1e",
  "Andhra Pradesh minimum wages from 1 Oct 2026"
 ],
 [
  "76467994",
  "Andhra Pradesh LWF: Rs 30 employee, Rs 70 employer"
 ],
 [
  "2b05963c",
  "Assam professional tax slabs from April 2025"
 ],
 [
  "97b64dc1",
  "Bihar professional tax changes online, Jan 2022"
 ],
 [
  "b311978b",
  "Bihar minimum wages from 1 Oct 2026, S.O. 252"
 ],
 [
  "bedd49f9",
  "Chandigarh minimum wages up Rs 175, 1 April 2026"
 ],
 [
  "ca951971",
  "Chandigarh: no own PT; LWF follows Punjab"
 ],
 [
  "6602d5db",
  "Chhattisgarh LWF: Rs 15 employee, Rs 45 employer"
 ],
 [
  "74e75845",
  "Chhattisgarh draft rules under four Labour Codes"
 ],
 [
  "c76c0e87",
  "Chhattisgarh minimum wages from 1 April 2026"
 ],
 [
  "c5029f9f",
  "Chhattisgarh VDA up Rs 132.48 from 1 Oct 2026"
 ],
 [
  "2e736aec",
  "Delhi LWF: Rs 0.75 employee, Rs 2.25 employer"
 ],
 [
  "7d4f9ddf",
  "Goa VDA Rs 154 a day from 1 Oct 2026"
 ],
 [
  "1b4d79b1",
  "Gujarat LWF doubled to Rs 6 and Rs 12, Dec 2016"
 ],
 [
  "939e20e3",
  "Gujarat PT exempts salaries up to Rs 12,000"
 ],
 [
  "9e8cb6e3",
  "Gujarat minimum wages from 1 Oct 2026"
 ],
 [
  "c514c2b3",
  "Haryana LWF cap Rs 31 a month from Jan 2023"
 ],
 [
  "cbd1cf97",
  "Haryana optional online LWF remittance, July 2024"
 ],
 [
  "8bc7836e",
  "Haryana LWF cap indexed to Rs 35 a month, 2026"
 ],
 [
  "840262d3",
  "Haryana minimum wages from 1 April 2026"
 ],
 [
  "fe6fff62",
  "Jharkhand professional tax online from Sep 2020"
 ],
 [
  "f997910d",
  "Karnataka professional tax exemptions, July 2023"
 ],
 [
  "19cc4b9f",
  "Karnataka LWF threshold cut to 10 employees"
 ],
 [
  "bf0fbd01",
  "Karnataka revises minimum wages, 22 May 2026"
 ],
 [
  "9fa66563",
  "Kerala raises lower PT slabs from 1 Oct 2024"
 ],
 [
  "37fa3396",
  "Madhya Pradesh PT exemption raised to Rs 2,25,000"
 ],
 [
  "ef400e9a",
  "Madhya Pradesh employer LWF raised to Rs 50"
 ],
 [
  "59921c4f",
  "Madhya Pradesh minimum wages from 1 Oct 2026"
 ],
 [
  "ef649b4b",
  "Maharashtra PT return threshold up to Rs 1 lakh"
 ],
 [
  "1e32f99a",
  "Maharashtra PT registration needs PAN and TAN"
 ],
 [
  "7697b964",
  "Maharashtra PT arrears settlement scheme, 2022"
 ],
 [
  "eb6e273d",
  "Maharashtra exempts women up to Rs 25,000 from PT"
 ],
 [
  "f1be08e4",
  "Maharashtra LWF: Rs 25 employee, Rs 75 employer"
 ],
 [
  "6ba940aa",
  "Maharashtra minimum wages, July-Dec 2026"
 ],
 [
  "74f05e06",
  "Manipur professional tax: 2012 schedule in force"
 ],
 [
  "f2038d33",
  "Meghalaya PT rates now set by notification"
 ],
 [
  "5c60bcd2",
  "Mizoram professional tax slabs (2024 schedule)"
 ],
 [
  "694761ac",
  "Odisha draft rules under Social Security Code"
 ],
 [
  "ffda29fb",
  "Odisha repeals professional tax from 1 April 2026"
 ],
 [
  "9f00766a",
  "Odisha minimum wages from 1 Oct 2026"
 ],
 [
  "b660091f",
  "Puducherry half-yearly professional tax (2017)"
 ],
 [
  "31a4f365",
  "Punjab LWF: Rs 5 employee, Rs 20 employer"
 ],
 [
  "8ad1c120",
  "Punjab State Development Tax: lump-sum option"
 ],
 [
  "74ec5eb3",
  "Sikkim professional tax: exempt below Rs 20,000"
 ],
 [
  "cfbd2b32",
  "Tamil Nadu LWF: Rs 10 employee, Rs 20 employer"
 ],
 [
  "46693342",
  "Tamil Nadu LWF doubled to Rs 20 and Rs 40, 2022"
 ],
 [
  "068cf0a0",
  "Telangana professional tax slabs from June 2014"
 ],
 [
  "ad093739",
  "Uttarakhand VDA Rs 634 a month from 1 Oct 2026"
 ],
 [
  "108a7de2",
  "West Bengal electronic LWF payment from Dec 2020"
 ],
 [
  "57fc985b",
  "West Bengal employer LWF raised to Rs 30, 2024"
 ],
 [
  "5ed6592e",
  "West Bengal professional tax schedule, Oct 2026"
 ]
];

const ask = (q) => new Promise((r) => { const rl = readline.createInterface({ input: process.stdin, output: process.stdout }); rl.question(q, (a) => { rl.close(); r(a.trim()); }); });
function dbLabel(url) {
  let host = ''; try { host = new URL(url).hostname; } catch (_) { return 'unknown database'; }
  if (host.includes('spring-poetry')) return `PRODUCTION (${host.split('.')[0]})`;
  if (host.includes('sparkling-salad')) return `DEV (${host.split('.')[0]})`;
  return host.split('.')[0];
}
const lit = (s) => "'" + String(s).replace(/'/g, "''") + "'";

const VIEW_SQL = `CREATE OR REPLACE VIEW v_notifications_live AS
SELECT id, category, COALESCE(state, 'All India'::text) AS state, title, effective_date, flag, words_en, words_hi, official_url, seo_title
FROM notifications
WHERE removed_at IS NULL
ORDER BY COALESCE(effective_date, published_date) DESC NULLS LAST`;

async function main() {
  if (!process.env.PROD_DATABASE_URL) throw new Error("Set $env:PROD_DATABASE_URL = '<connection string>' first.");
  process.env.DATABASE_URL = process.env.PROD_DATABASE_URL;   // this run only
  const label = dbLabel(process.env.PROD_DATABASE_URL);
  const db = require(path.join(process.cwd(), 'src', 'lib', 'updates', 'db'));
  console.log(`Database: ${label}\n`);

  const cols = (await db.query(`SELECT column_name FROM information_schema.columns WHERE table_schema = 'public' AND table_name = 'notifications'`)).map((r) => r.column_name);
  const need = ['id', 'title', 'dedupe_key', 'removed_at', 'effective_date', 'published_date', 'category', 'state', 'flag', 'words_en', 'words_hi', 'official_url'];
  const missing = need.filter((c) => !cols.includes(c));
  if (missing.length) throw new Error('This database does not look like the notifications table (missing: ' + missing.join(', ') + ').');

  const trg = await db.query(`SELECT tgname FROM pg_trigger WHERE tgrelid = 'public.notifications'::regclass AND NOT tgisinternal`);
  if (trg.length) console.log('Triggers on notifications (for information): ' + trg.map((t) => t.tgname).join(', ') + '\n');

  const live = new Map((await db.query(`SELECT left(dedupe_key, 8) AS k, count(*)::int AS n FROM notifications WHERE removed_at IS NULL GROUP BY 1`)).map((r) => [r.k, r.n]));
  const dup = TITLES.filter(([k]) => (live.get(k) || 0) > 1).map(([k]) => k);
  if (dup.length) throw new Error('These keys match more than one notification, so nothing was changed: ' + dup.join(', '));
  const apply = TITLES.filter(([k]) => live.get(k) === 1);
  const skip = TITLES.filter(([k]) => !live.get(k));

  const plan = [];
  if (!cols.includes('seo_title')) plan.push('ALTER TABLE notifications ADD COLUMN seo_title text');
  plan.push(VIEW_SQL);

  console.log('This will run, in one transaction:');
  plan.forEach((s) => console.log('  ' + s.split('\n')[0] + ' ...'));
  console.log(`  ${apply.length} short titles will be set; ${skip.length} have no matching notification in this database and will be skipped.`);
  if (skip.length) console.log('  Skipped keys: ' + skip.map(([k]) => k).join(', '));
  console.log(`  ${live.size} live notifications in total here; those without a short title keep using their headline.\n`);
  if ((await ask(`Type MIGRATE to change the ${label} database: `)) !== 'MIGRATE') { console.log('Not run. Nothing was changed.'); return; }

  await db.tx(async (tx) => {
    for (const s of plan) await tx.query(s);
    for (const [k, t] of apply) {
      const rows = await tx.query(`UPDATE notifications SET seo_title = ${lit(t)} WHERE removed_at IS NULL AND left(dedupe_key, 8) = '${k}' RETURNING id`);
      if (rows.length !== 1) throw new Error(`Key ${k} matched ${rows.length} rows (expected 1). Nothing was changed.`);
    }
  });
  const chk = (await db.query('SELECT count(*)::int AS n, max(length(seo_title))::int AS longest FROM notifications WHERE seo_title IS NOT NULL'))[0];
  console.log(`\nDone. ${chk.n} notifications now have a short title (longest ${chk.longest} characters).`);
}
main().then(() => process.exit(0)).catch((e) => { console.error('Stopped: ' + e.message); process.exit(1); });
