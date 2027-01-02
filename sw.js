/* Opens the siddur without internet, after one visit with it. A phone that does not know this file goes on as before.
   The kept copy opens first, at once, and a new version is fetched behind it and shown at the next opening. The update button shows it right away,
   and so does the home page by itself, when nobody has touched it yet (see the end of app.js).
   A kept page is replaced only after every script and style it needs was kept too, so the copy is always whole.
   ES2015 at most. To switch this off, publish here a file that only clears the cache and calls registration.unregister(). Do not just delete it. */
const BOX = "siddur-1", ROOT = new URL("./", self.location).href;
const open = () => caches.open(BOX);
const plain = u => u.split("#")[0].split("?")[0];
const good = r => { if (!r || r.status !== 200) throw new Error("status"); return r; };

/* fetch a file into the box, unless it is there */
const add = (box, u) => box.match(u).then(had => had || fetch(u).then(good).then(r => box.put(u, r.clone()).then(() => r)));
const all = (text, re) => { const o = []; let m; while ((m = re.exec(text))) o.push(m[1]); return o; };

const needs = html => all(html, /<script src="([^"]+)"/g).concat(all(html, /<link rel="stylesheet" href="([^"]+)"/g)).map(x => ROOT + x);

/* keep the siddur whole: the main page, all it loads, and the door it was opened from */
function keep(door) {
  return open().then(box => fetch(ROOT, { cache: "no-cache" }).then(good).then(page => page.clone().text().then(html => {
    const need = needs(html);
    let last = [];      // the version before is left until the next refresh: a page may be loading it right now
    return box.match(ROOT).then(r => r ? r.text() : "").then(t => { last = needs(t); }).then(() => Promise.all(need.map(u => add(box, u).then(r => r.clone().text()))))
      .then(texts => box.put(ROOT, page).then(() => texts.join("\n")))
      .then(text => {
        const more = all(text, /\bimg: "(\w+)"/g).map(x => ROOT + "img/" + x + ".jpg").concat(all(text, /url\((fonts\/[^)]+)\)/g).concat(all(text, /\bfile: "(texts\/[^"]+)"/g)).map(x => ROOT + x));
        const side = more.map(u => add(box, u).catch(() => {}));
        if (door && door !== ROOT) side.push(fetch(door, { cache: "no-cache" }).then(good).then(r => box.put(door, r)).catch(() => {}));
        return Promise.all(side);
      })
      .then(() => box.keys()).then(keys => Promise.all(keys.filter(k => /\?v=/.test(k.url) && need.concat(last).indexOf(k.url) < 0).map(k => box.delete(k)))).then(() => need);
  })));
}

/* one fetching at a time for each address */
const busy = {};
function refresh(u) {
  const end = () => { delete busy[u]; };
  if (!busy[u]) { busy[u] = keep(u); busy[u].then(end, end); }
  return busy[u];
}

/* a kept door gets the kept main page written into it: a door asks for it in a way that never passes here */
const DOOR_ASKS = 'var mainPage = "";';
function ready(box, u, had) {
  if (u === ROOT) return had;
  return Promise.all([had.text(), box.match(ROOT).then(r => r.text())]).then(([door, main]) =>
    new Response(door.replace(DOOR_ASKS, () => "var mainPage = " + JSON.stringify(main).replace(/</g, "\\u003c") + ";"), { headers: { "Content-Type": "text/html; charset=utf-8" } }));
}

/* a page: the kept copy opens at once, and the newest version is fetched behind it for the next opening. The fetching starts here and not in the page,
   so that a faulty version can always be replaced by the next one */
function page(e, req) {
  const u = plain(req.url);
  e.respondWith(open().then(box => Promise.all([box.match(u), box.match(ROOT)]).then(([had, main]) => {
    if (had && main) return ready(box, u, had);
    return fetch(req).catch(err => box.match(u + "/").then(dir => { if (dir) return Response.redirect(u + "/"); throw err; }));
  })).catch(() => fetch(req)));      // a full or locked storage must not stop the page
  e.waitUntil(open().then(box => box.match(u)).then(had => had && refresh(u)).catch(() => {}));
}

/* any other file: the kept copy first. The update button asks past it, and what came is kept */
function file(req) {
  return open().then(box => {
    const net = () => fetch(req).then(r => { if (r.status === 200) { const c = r.clone(); return box.put(req.url, c).then(() => r, () => r); } return r; });
    return req.cache === "reload" ? net() : box.match(req.url).then(had => had || net());
  }).catch(() => fetch(req));
}

self.addEventListener("install", e => { self.skipWaiting(); e.waitUntil(keep().catch(() => {})); });
self.addEventListener("activate", e => e.waitUntil(self.clients.claim()));
self.addEventListener("message", e => { const u = plain(String(e.data)); const say = ok => { if (e.ports && e.ports[0]) e.ports[0].postMessage(ok); };
  if (u.indexOf(ROOT) === 0) e.waitUntil(refresh(u).catch(() => open().then(box => box.match(ROOT)).then(had => { if (had) throw new Error("old copy"); }, () => {}))      // with nothing kept, the reload itself is enough
    .then(need => say(need || true), () => say(false))); });      // the answer is the list of files of the newest version
self.addEventListener("fetch", e => {
  const r = e.request, u = plain(r.url);
  if (r.method !== "GET" || u.indexOf(ROOT) !== 0) return;
  if (r.mode === "navigate") page(e, r);
  else if (/\.(js|css|jpg|png|svg|woff2|webmanifest)$/.test(u) && !/\/sw\.js$/.test(u)) e.respondWith(file(r));
});
