// Batch A: short SEO titles for the Updates notifications.
// Adds one column (notifications.seo_title), shows it through v_notifications_live, and fills 99 short titles.
// Changes no existing column, URL, slug, headline or explanation. Safe to run twice. Runs in ONE transaction:
// if any single step fails (or an id matches 0 or 2 rows) nothing is changed.
// Run on DEV first, check the pages on the branch preview, then on PRODUCTION.
//
// Usage (PowerShell):
//   $env:PROD_DATABASE_URL = '<connection string>'     (dev or production; the script tells you which)
//   node scripts/migrate-seo-titles.js
const path = require('path');
const readline = require('readline');

// [first 8 characters of notifications.id, short title]. Each title is 50 characters or fewer.
const TITLES = [
 [
  "aa5e7970",
  "Extra Rs 50,000 NPS deduction, Section 80CCD(1B)"
 ],
 [
  "92f7f9f0",
  "Draft Labour Code on Industrial Relations Bill"
 ],
 [
  "fd01fc6a",
  "ESI wage ceiling removed for disabled persons"
 ],
 [
  "734dea24",
  "Section 87A rebate raised to Rs 5,000 (2016)"
 ],
 [
  "8826d1df",
  "ESIC capitation fee raised to Rs 500 a year"
 ],
 [
  "acdbb201",
  "Section 87A rebate cut to Rs 2,500 (2017)"
 ],
 [
  "52f21753",
  "Self-employed NPS deduction raised to 20%"
 ],
 [
  "e54294f8",
  "Code on Wages Bill 2017 introduced, later lapsed"
 ],
 [
  "8550a0a4",
  "PFRDA 2017 exit rule: death before superannuation"
 ],
 [
  "72b6770d",
  "EPF admin charges cut to 0.50% from 1 June 2018"
 ],
 [
  "90fceee3",
  "Form 16 Part B revamped with salary break-up"
 ],
 [
  "59c07575",
  "ESI rates 3.25% and 0.75%, ceiling Rs 21,000"
 ],
 [
  "99ffd3aa",
  "OSH Code Central Rules: draft for comment"
 ],
 [
  "25a04b70",
  "Interest on PF above Rs 2.5 lakh a year taxable"
 ],
 [
  "96524bbe",
  "EPFO e-nomination moved fully online via UAN"
 ],
 [
  "ee9c3d9a",
  "PAN-Aadhaar linking mandatory for TDS (2023)"
 ],
 [
  "6b5d6888",
  "CBDT relief for PAN-Aadhaar linking cases (2024)"
 ],
 [
  "1feb1a3d",
  "Rs 75,000 standard deduction, new regime 2025-26"
 ],
 [
  "d78adf13",
  "SPREE 2025: ESI registration, no past liabilities"
 ],
 [
  "abf36318",
  "UAN activation by Aadhaar Face Authentication"
 ],
 [
  "c9c7fa4e",
  "ESIC amnesty scheme extended to 31 Dec 2026"
 ],
 [
  "444dbd39",
  "Statutory bonus: Rs 21,000 and Rs 7,000 ceilings"
 ],
 [
  "33de7c95",
  "ESI Act repealed 21 Nov 2025; rules continue"
 ],
 [
  "22a13ebd",
  "Wages due within 2 working days of exit"
 ],
 [
  "5376d736",
  "Fixed-term employees: gratuity after one year"
 ],
 [
  "953d4b5c",
  "All four Labour Codes in force from 21 Nov 2025"
 ],
 [
  "11c5fe42",
  "NPS exit eased for non-government subscribers"
 ],
 [
  "1a854ab9",
  "Four Central Rules re-published for comment"
 ],
 [
  "9454ed69",
  "Income-tax Act 2025 in force: TDS renumbered"
 ],
 [
  "b5a5dfc0",
  "Form 138 replaces Form 24Q for TDS returns"
 ],
 [
  "a2ea5152",
  "Form 130 replaces Form 16, due 15 June"
 ],
 [
  "2db39f44",
  "Central minimum wage VDA revised, 1 April 2026"
 ],
 [
  "6d7f24d3",
  "Other Beneficiaries Medical Scheme 2026 notified"
 ],
 [
  "7e8e8718",
  "Central Rules under four Labour Codes, 8 May 2026"
 ],
 [
  "d2ab4fdf",
  "ESIC funeral expenses fixed at Rs 20,000"
 ],
 [
  "1e451723",
  "ESIC coverage continues when wages cross ceiling"
 ],
 [
  "05efc9f0",
  "EPF wage ceiling Rs 15,000, 29 May to 16 Sep 2026"
 ],
 [
  "9bd57e2b",
  "AMNESTY 2026: exempted PF trusts, until 28 Dec"
 ],
 [
  "77a711e4",
  "EPF Scheme 2026 commences 29 June 2026"
 ],
 [
  "2a870058",
  "EPF and Pension Schemes 2026: claims in 20 days"
 ],
 [
  "aca17e92",
  "VISHWAS 2026: PF damages one-time settlement"
 ],
 [
  "a048b309",
  "Employees' Enrolment Campaign 2026, to 31 Oct"
 ],
 [
  "4f6ac8e9",
  "EPF wage ceiling raised to Rs 25,000 a month"
 ],
 [
  "c1cb5335",
  "Central minimum wages revised, 1 Oct 2026"
 ],
 [
  "9f019a9c",
  "EPFO: September 2026 ECR due date now 31 October"
 ],
 [
  "e3f352b6",
  "How minimum wage revisions reach payroll"
 ],
 [
  "4b8f3857",
  "Andhra Pradesh professional tax slabs, 2013"
 ],
 [
  "8f75133d",
  "Andhra Pradesh minimum wages from 1 Oct 2026"
 ],
 [
  "457d4977",
  "Andhra Pradesh LWF: Rs 30 employee, Rs 70 employer"
 ],
 [
  "f8c7b8eb",
  "Assam professional tax slabs from April 2025"
 ],
 [
  "438de62b",
  "Bihar professional tax changes online, Jan 2022"
 ],
 [
  "1b2b99c5",
  "Bihar minimum wages from 1 Oct 2026, S.O. 252"
 ],
 [
  "efc1ca8d",
  "Chandigarh minimum wages up Rs 175, 1 April 2026"
 ],
 [
  "61fc44f0",
  "Chandigarh: no own PT; LWF follows Punjab"
 ],
 [
  "f7e1a702",
  "Chhattisgarh LWF: Rs 15 employee, Rs 45 employer"
 ],
 [
  "23330261",
  "Chhattisgarh draft rules under four Labour Codes"
 ],
 [
  "11482cf6",
  "Chhattisgarh minimum wages from 1 April 2026"
 ],
 [
  "fbc15971",
  "Chhattisgarh VDA up Rs 132.48 from 1 Oct 2026"
 ],
 [
  "197d6c0c",
  "Delhi LWF: Rs 0.75 employee, Rs 2.25 employer"
 ],
 [
  "cac2d0dc",
  "Goa VDA Rs 154 a day from 1 Oct 2026"
 ],
 [
  "837b80f7",
  "Gujarat LWF doubled to Rs 6 and Rs 12, Dec 2016"
 ],
 [
  "4186ddc5",
  "Gujarat PT exempts salaries up to Rs 12,000"
 ],
 [
  "d2bfd355",
  "Gujarat minimum wages from 1 Oct 2026"
 ],
 [
  "9d4c093d",
  "Haryana LWF cap Rs 31 a month from Jan 2023"
 ],
 [
  "213221ad",
  "Haryana optional online LWF remittance, July 2024"
 ],
 [
  "c1ce95cc",
  "Haryana LWF cap indexed to Rs 35 a month, 2026"
 ],
 [
  "0fa5e37d",
  "Haryana minimum wages from 1 April 2026"
 ],
 [
  "e02b6cc2",
  "Jharkhand professional tax online from Sep 2020"
 ],
 [
  "bf8b3a6b",
  "Karnataka professional tax exemptions, July 2023"
 ],
 [
  "95e68a8f",
  "Karnataka LWF threshold cut to 10 employees"
 ],
 [
  "4085d5e8",
  "Karnataka revises minimum wages, 22 May 2026"
 ],
 [
  "4b503d5b",
  "Kerala raises lower PT slabs from 1 Oct 2024"
 ],
 [
  "c003898d",
  "Madhya Pradesh PT exemption raised to Rs 2,25,000"
 ],
 [
  "3d078841",
  "Madhya Pradesh employer LWF raised to Rs 50"
 ],
 [
  "85209417",
  "Madhya Pradesh minimum wages from 1 Oct 2026"
 ],
 [
  "da2314f9",
  "Maharashtra PT return threshold up to Rs 1 lakh"
 ],
 [
  "777ede4b",
  "Maharashtra PT registration needs PAN and TAN"
 ],
 [
  "fbe8913f",
  "Maharashtra PT arrears settlement scheme, 2022"
 ],
 [
  "2606b9e8",
  "Maharashtra exempts women up to Rs 25,000 from PT"
 ],
 [
  "37a0ec9b",
  "Maharashtra LWF: Rs 25 employee, Rs 75 employer"
 ],
 [
  "89ffb31e",
  "Maharashtra minimum wages, July-Dec 2026"
 ],
 [
  "1525e446",
  "Manipur professional tax: 2012 schedule in force"
 ],
 [
  "18f5cb09",
  "Meghalaya PT rates now set by notification"
 ],
 [
  "02527dc3",
  "Mizoram professional tax slabs (2024 schedule)"
 ],
 [
  "fef58900",
  "Odisha draft rules under Social Security Code"
 ],
 [
  "6c3692d2",
  "Odisha repeals professional tax from 1 April 2026"
 ],
 [
  "85044864",
  "Odisha minimum wages from 1 Oct 2026"
 ],
 [
  "ce5dc0d0",
  "Puducherry half-yearly professional tax (2017)"
 ],
 [
  "9cd14ac1",
  "Punjab LWF: Rs 5 employee, Rs 20 employer"
 ],
 [
  "12b1093d",
  "Punjab State Development Tax: lump-sum option"
 ],
 [
  "f7cd6ffc",
  "Sikkim professional tax: exempt below Rs 20,000"
 ],
 [
  "f139e82b",
  "Tamil Nadu LWF: Rs 10 employee, Rs 20 employer"
 ],
 [
  "8c9e5e99",
  "Tamil Nadu LWF doubled to Rs 20 and Rs 40, 2022"
 ],
 [
  "1e0ba76c",
  "Telangana professional tax slabs from June 2014"
 ],
 [
  "e6ea3ea3",
  "Tripura raises professional tax rates, July 2018"
 ],
 [
  "483d03ad",
  "Uttarakhand VDA Rs 634 a month from 1 Oct 2026"
 ],
 [
  "6ec13f55",
  "West Bengal electronic LWF payment from Dec 2020"
 ],
 [
  "84c2fc3a",
  "West Bengal employer LWF raised to Rs 30, 2024"
 ],
 [
  "54bf6a64",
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
  const need = ['id', 'title', 'removed_at', 'effective_date', 'published_date', 'category', 'state', 'flag', 'words_en', 'words_hi', 'official_url'];
  const missing = need.filter((c) => !cols.includes(c));
  if (missing.length) throw new Error('This database does not look like the notifications table (missing: ' + missing.join(', ') + ').');

  const trg = await db.query(`SELECT tgname FROM pg_trigger WHERE tgrelid = 'public.notifications'::regclass AND NOT tgisinternal`);
  if (trg.length) console.log('Triggers on notifications (for information): ' + trg.map((t) => t.tgname).join(', ') + '\n');

  const plan = [];
  if (!cols.includes('seo_title')) plan.push('ALTER TABLE notifications ADD COLUMN seo_title text');
  plan.push(VIEW_SQL);
  const updates = TITLES.map(([k, t]) => ({ k, t, sql: `UPDATE notifications SET seo_title = ${lit(t)} WHERE id::text LIKE '${k}%' RETURNING id` }));

  console.log('This will run, in one transaction:');
  plan.forEach((s) => console.log('  ' + s.split('\n')[0] + ' ...'));
  console.log(`  ${updates.length} UPDATE statements, each of which must match exactly one notification\n`);
  if ((await ask(`Type MIGRATE to change the ${label} database: `)) !== 'MIGRATE') { console.log('Not run. Nothing was changed.'); return; }

  await db.tx(async (tx) => {
    for (const s of plan) await tx.query(s);
    for (const u of updates) {
      const rows = await tx.query(u.sql);
      if (rows.length !== 1) throw new Error(`Id prefix ${u.k} matched ${rows.length} rows (expected 1). Nothing was changed.`);
    }
  });
  const chk = (await db.query('SELECT count(*)::int AS n, max(length(seo_title))::int AS longest FROM notifications WHERE seo_title IS NOT NULL'))[0];
  console.log(`\nDone. ${chk.n} notifications now have a short title (longest ${chk.longest} characters).`);
}
main().then(() => process.exit(0)).catch((e) => { console.error('Stopped: ' + e.message); process.exit(1); });
