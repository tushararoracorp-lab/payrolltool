// Tells Bing (and other IndexNow engines) about every URL in the live sitemap.
// Run AFTER the deploy is live:   node audit/indexnow-submit.js
// Key file must be live at https://www.payrolltool.in/a7b8c55da6d7476e3e37bc83f2cec978.txt (it is in public/).
const KEY = 'a7b8c55da6d7476e3e37bc83f2cec978';
const HOST = 'www.payrolltool.in';
const base = 'https://' + HOST;
const dry = process.argv.includes('--dry');
async function locs(u) {
  const t = await (await fetch(u)).text();
  return [...t.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
}
(async () => {
  let urls = [];
  for (const top of await locs(base + '/sitemap.xml')) {
    urls.push(...(/\.xml$/i.test(top) ? await locs(top) : [top]));
  }
  urls = [...new Set(urls)].filter((u) => !/\.xml$/i.test(u));
  console.log('URLs in sitemap: ' + urls.length);
  if (dry) { console.log('Dry run: nothing sent.'); return; }
  const res = await fetch('https://api.indexnow.org/indexnow', {
    method: 'POST', headers: { 'content-type': 'application/json; charset=utf-8' },
    body: JSON.stringify({ host: HOST, key: KEY, keyLocation: base + '/' + KEY + '.txt', urlList: urls.slice(0, 10000) }),
  });
  console.log('IndexNow response: HTTP ' + res.status + (res.status === 200 || res.status === 202 ? ' (accepted)' : ' (check key file is live)'));
})();
