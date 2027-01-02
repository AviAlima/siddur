/* A function and not a bare block: in a block, Safari loses the variables that the functions use, and the page stays empty. */
(function () {
const TEXTS = window.SIDDUR;

/* A door is a small page in a folder of its own that opens this same siddur with other names. ROOT is the way from it to the shared files */
const DOOR = window.SIDDUR_DOOR || {}, ROOT = DOOR.root || "";

/* The names at the foot of the home page, each on a line of its own. With no names nothing is shown. */
const DEDICATION = DOOR.names || [
  "סעידה נדיה בת גזלה רזלה ז״ל",
  "עזרא בן רגינה ז״ל",
  "גילה בת מזל ז״ל",
  "יחזקאל בן סעידה נדיה ז״ל"
];

/* a memorial candle, pale as a watermark behind the names. The flame is a picture of its own, so that it can move also on old phones */
const CANDLE = `<div class="candle" aria-hidden="true"><i></i>
  <svg class="cup" viewBox="0 0 44 50" preserveAspectRatio="none"><defs><linearGradient id="wax" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffe9b8"/><stop offset="1" stop-color="#f3c777"/></linearGradient></defs>
    <path d="M6.8 13.5h30.4l-2.2 30.5a3 3 0 0 1-3 3H12a3 3 0 0 1-3-3z" fill="url(#wax)"/><path d="M4 6h36l-3 38a4 4 0 0 1-4 4H11a4 4 0 0 1-4-4z" fill="#a9c3d4" fill-opacity=".22" stroke="#8fa9ba" stroke-width=".7"/>
    <path d="M22 13.200v-2.600" stroke="#4a3520" stroke-width="1.8" stroke-linecap="round"/></svg>
  <svg class="flame" viewBox="0 0 16 28"><path d="M8 0c1 6 7 10 7 18a7 8.500 0 0 1-14 0C1 11 7 7 8 0z" fill="#ffab2e"/><path d="M8 10c.6 4 4 6 4 10a4 5.500 0 0 1-8 0c0-4 3.400-6 4-10z" fill="#fff0b3"/></svg></div>`;

const NUS = { edot: "עדות המזרח", ashk: "אשכנז", sfard: "ספרד" };
const NUS_NOTE = { edot: "נוסח הספרדים ועדות המזרח", ashk: "לפי מנהג קהילות אשכנז", sfard: "נוסח ספרד, כולל רבים מהחסידים" };
/* one entry for each card: kind says which Hebrew day it belongs to */
const CARDS = {
  birkot: { title: "ברכות השחר", line: "ממודה אני ועד ברכות התורה", kind: "morning", scene: "sunrise", img: "deadsea", pos: "66% 50%", hero: "הברכות הראשונות של היום. אפשר לומר אותן עוד לפני התפילין.", end: { h: "יום טוב", p: "השמש כבר למעלה.", go: [["tefillin", "לטלית ותפילין"], ["shema", "לשמע ישראל"]] } },
  tefillin: { title: "טלית ותפילין", line: "צעד אחרי צעד", kind: "morning", scene: "tefillin", img: "tefillin", pos: "62% 30%", end: { h: "התפילין מונחות", p: "עכשיו זה הזמן לשמע ישראל.", go: [["shacharit", "לתפילת שחרית"], ["shema", "לשמע ישראל"]] } },
  shema: { title: "שמע ישראל", line: "שלוש הפרשיות", kind: "morning", scene: "clouds", img: "clouds", pos: "50% 80%", end: { h: "אמת", p: "יום טוב.", go: [["birkot", "לברכות השחר"]] } },
  shacharit: { title: "שחרית", line: "תפילת הבוקר, חול", kind: "shacharit", scene: "sunrise", img: "dawn", pos: "70% 55%", today: 1, end: { h: "יום טוב", p: "תפילת שחרית הסתיימה." } },
  mincha: { title: "מנחה", line: "תפילת אחר הצהריים, חול", kind: "mincha", scene: "sunset", img: "sunset", pos: "30% 50%", hero: "כמה דקות של שקט באמצע היום.", today: 1, end: { h: "ערב טוב", p: "השמש יורדת לאט.", go: [["arvit", "לתפילת ערבית"]] } },
  arvit: { title: "ערבית", line: "תפילת הערב, חול", kind: "arvit", scene: "night", img: "night", pos: "50% 0%", hero: "היום נגמר, והכוכבים יוצאים.", today: 1, end: { h: "לילה טוב", p: "הכוכבים כולם כאן.", go: [["bed", "לקריאת שמע שעל המיטה"]] } },
  bed: { title: "שמע שעל המיטה", line: "לפני השינה", kind: "bed", scene: "bed", img: "bed", pos: "50% 82%", end: { h: "לילה טוב", p: "שינה מתוקה." } },
  mazon: { title: "ברכת המזון", line: "אחרי סעודה עם לחם", kind: "meal", scene: "wheat", img: "wheat", pos: "50% 60%", today: 1, end: { h: "לבריאות", p: "ברכת המזון הסתיימה." } },
  shalosh: { title: "מעין שלוש", line: "אחרי מזונות, יין ופירות", kind: "meal", scene: "grapes", img: "grapes", pos: "40% 40%", today: 1 },
  nefashot: { title: "בורא נפשות", line: "אחרי שתייה ושאר מאכלים", kind: "meal", scene: "water", img: "water", pos: "50% 60%" },
  yatzar: { title: "אשר יצר", line: "אחרי השירותים", kind: "morning", scene: "netila", img: "netila", pos: "50% 45%" },
  storm: { title: "ברקים ורעמים", line: "כשרואים ברק או שומעים רעם", kind: "morning", scene: "storm", img: "storm", pos: "50% 0%" },
  road: { title: "תפילת הדרך", line: "כשיוצאים מהעיר", kind: "morning", scene: "road", img: "road", pos: "62% 60%" },
  tehillim: { title: "תהילים", line: "", kind: "meal", scene: "falls", img: "falls", pos: "50% 62%", end: {} }
};
/* names of the day's additions, for the line at the top of a prayer and for its sheet */
const NAMES = { geshem: "משיב הרוח", matar: "טל ומטר", rc: "ראש חודש", pesach: "חול המועד פסח", sukkot: "חול המועד סוכות", chanuka: "חנוכה", purim: "פורים", ayt: "עשרת ימי תשובה", fast: "תענית ציבור", av9: "תשעה באב", notach: "בלי תחנון", motz: "מוצאי שבת",
  shab: "שבת", pesachD: "פסח", sukkotD: "סוכות", shavuot: "שבועות", rh: "ראש השנה", shmini: "שמיני עצרת" };
const CHOICES = { shacharit: ["geshem", "matar", "rc", "pesach", "sukkot", "chanuka", "purim", "ayt", "fast", "av9", "notach"], mincha: ["geshem", "matar", "rc", "pesach", "sukkot", "chanuka", "purim", "ayt", "fast", "av9", "notach"], arvit: ["geshem", "matar", "rc", "pesach", "sukkot", "chanuka", "purim", "ayt", "motz"], meal: ["shab", "rc", "pesachD", "shavuot", "sukkotD", "shmini", "rh", "chanuka", "purim"] };

/* ---------- small helpers ---------- */
const app = document.getElementById("app"), live = document.getElementById("live"), sheet = document.getElementById("sheet");
const store = {
  get(k, d) { try { const v = JSON.parse(localStorage.getItem("siddur." + k)); return v === null || v === undefined ? d : v; } catch (e) { return d; } },
  set(k, v) { try { localStorage.setItem("siddur." + k, JSON.stringify(v)); } catch (e) {} }
};
let nus = NUS[store.get("nusach", "")] ? store.get("nusach", "") : "edot", chosen = !!NUS[store.get("nusach", "")], abroad = !!store.get("abroad", false), flow = !!store.get("flow", false), hints = !!store.get("hints", true), guide = !!store.get("guide", true);
const pairs = o => Object.keys(o).map(k => [k, o[k]]);      // Object.entries is missing before iOS 10.3
/* the chosen text size, for the prayer and in the same ratio for titles, remarks and guidance. It is counted here and not by max() in the style file, which old phones do not know */
function setSize(v) {
  const css = document.documentElement.style;
  css.setProperty("--size", v);
  [14, 16, 17, 18, 19, 21, 22, 23, 24, 27].forEach(px => css.setProperty("--p" + px, Math.max(px < 21 ? 11 : 12, px * v) + "px"));
}
const now = () => new Date();
const esc = s => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
const today = () => { const d = now(); return d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate(); };
const done = () => { const d = store.get("done", {}); return d.day === today() ? d.ids : []; };
const markDone = id => { const ids = done(); if (!ids.includes(id)) store.set("done", { day: today(), ids: [...ids, id] }); };
const still = () => matchMedia("(prefers-reduced-motion:reduce)").matches;
const chev = d => `<svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
const arrow = chev("M12.5 4 6.5 10l6 6"), arrowBack = chev("m7.5 4 6 6-6 6");
const down = '<svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="m2.5 4.5 3.5 3.5 3.5-3.5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';
function hello(h) { return h >= 4 && h < 12 ? "בוקר טוב" : h >= 12 && h < 17 ? "צהריים טובים" : h >= 17 && h < 21 ? "ערב טוב" : "לילה טוב"; }
function setNus(k) { nus = k; chosen = true; store.set("nusach", k); live.textContent = "נוסח " + NUS[k]; }

/* ---------- home ---------- */
let nusTimer = 0;
/* saving to the home screen. Chrome on Android hands over its own question (offer), an iPhone lets only the person do it, so there the steps are shown */
let offer = null;
const saved = () => navigator.standalone === true || !!window.matchMedia && matchMedia("(display-mode:standalone)").matches;
addEventListener("beforeinstallprompt", e => { e.preventDefault(); offer = e; });
addEventListener("appinstalled", () => { offer = null; const b = app.querySelector("[data-save]"); if (b) b.parentNode.removeChild(b); });
const ico = d => `<svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${d}</svg>`;
const ICO = { share: ico('<path d="M12 15V3M8 7l4-4 4 4M8 10H5v11h14V10h-3"/>'), plus: ico('<rect x="3" y="3" width="18" height="18" rx="4.500"/><path d="M12 8v8M8 12h8"/>'), ok: ico('<path d="M5 12.500l4.500 4.500L19 7.500"/>'),
  dots: ico('<path d="M12 5h.01M12 12h.01M12 19h.01" stroke-width="3.400"/>'), phone: ico('<rect x="6" y="2.500" width="12" height="19" rx="2.500"/><path d="M12 8v6M9 11h6"/>') };
const steps = list => `<ol class="save">${list.map(([i, t, s]) => `<li><span class="ic">${ICO[i]}</span><span><b>${t}</b><small>${s}</small></span></li>`).join("")}</ol>`;
const SAVE = {
  ios: ["באייפון", steps([["share", "לוחצים על שיתוף", "בדפדפן Safari, בסרגל הכפתורים. לא רואים אותו? לוחצים קודם על שלוש הנקודות"], ["plus", "בוחרים ״הוספה למסך הבית״", "אם לא רואים, גוללים את הרשימה למטה"], ["ok", "לוחצים ״הוסף״", "למעלה בפינה"]])],
  android: ["באנדרואיד", steps([["dots", "פותחים את תפריט הדפדפן", "ב-Chrome: שלוש הנקודות למעלה"], ["plus", "בוחרים ״הוספה למסך הבית״", "לפעמים כתוב ״התקנת האפליקציה״"], ["ok", "מאשרים", "והסידור מופיע בין האפליקציות"]])]
};
function saveSheet() {
  if (offer) { const o = offer; offer = null; o.prompt(); return; }
  const [a, b] = "standalone" in navigator ? [SAVE.ios, SAVE.android] : [SAVE.android, SAVE.ios];      // only an iPhone or iPad browser has this property
  openSheet(`<h2 tabindex="-1" autofocus>שמירה במסך הבית</h2><p class="cap">הסידור ייפתח במסך מלא, כמו אפליקציה.</p><h3>${a[0]}</h3>${a[1]}<details class="fold"><summary>${b[0]}</summary><div class="in">${b[1]}</div></details>`, () => {});
}
function nusLine(open) {
  return open ? `<div class="big" role="group" aria-label="בחירת נוסח"><div class="q">באיזה נוסח להציג?</div><div class="row">${pairs(NUS).map(([k, v]) => `<button data-nus="${k}" aria-pressed="${k === nus}">${v}</button>`).join("")}</div></div>`
    : `<button class="small" data-open aria-label="הנוסח הוא ${NUS[nus]}. לחיצה מחליפה נוסח">נוסח ${NUS[nus]}${down}</button>`;
}
function bindNus(box) {
  const close = quick => {
    clearTimeout(nusTimer);
    if (!box.isConnected || !box.querySelector(".big")) return;
    const had = box.contains(document.activeElement);
    box.classList.add("closing");
    setTimeout(() => { box.classList.remove("closing"); box.innerHTML = nusLine(false); wire(); if (had && quick) box.querySelector("button").focus({ preventScroll: true }); }, still() ? 0 : 420);
  };
  const wait = ms => { clearTimeout(nusTimer); nusTimer = setTimeout(() => box.contains(document.activeElement) && COMPAT.keyFocus(box) ? wait(3000) : close(false), ms); };
  const wire = () => {
    box.querySelectorAll("[data-nus]").forEach(b => b.onclick = () => {
      setNus(b.dataset.nus);
      box.querySelectorAll("[data-nus]").forEach(x => x.setAttribute("aria-pressed", x === b));
      clearTimeout(nusTimer); nusTimer = setTimeout(() => close(true), 500);
    });
    const o = box.querySelector("[data-open]");
    if (o) o.onclick = () => { box.innerHTML = nusLine(true); wire(); box.querySelector('[aria-pressed="true"]').focus({ preventScroll: true }); wait(12000); };
  };
  wire();
  if (box.querySelector(".big")) wait(8000);
}
function heroId(d) {
  const t = CAL.minutes(d);
  if (t >= 240 && t < 720) return "birkot";
  return t >= 720 && t < CAL.sunset(d) + 15 ? "mincha" : "arvit";
}
const holyName = h => h.dow === 6 ? "שבת" : CAL.festival(h, abroad) === "yk" ? "יום הכיפורים" : CAL.yomTov(h, abroad) ? "חג" : "";
/* the holy day it is now: it comes in at sunset, and goes out only 40 minutes after the next one */
function holyNow(d) {
  const h = CAL.dayOf("meal", d), t = CAL.minutes(d), end = CAL.sunset(d);
  if (holyName(h)) return h;
  const was = CAL.dayOf("morning", d);
  return t >= end && t < end + 40 && holyName(was) ? was : null;
}
/* its greeting in place of the big prayer card, which offers a weekday prayer */
function greet(h) {
  const f = CAL.festival(h, abroad);
  const t = f === "yk" ? ["יום הכיפורים", "גמר חתימה טובה"] : f === "rh" ? ["שנה טובה", ""] : ["חג שמח", ""];
  return h.dow !== 6 || f === "yk" ? t : ["שבת שלום", CAL.yomTov(h, abroad) ? "ו" + t[0] : ""];
}
/* what the home page shows depends on the clock. Nothing of it is stored: a page left open is drawn again when this changes, with or without internet */
let drawn = "";
const moment = d => { const hd = holyNow(d); return [d.getDate(), CAL.dayOf("meal", d).n, hd ? hd.n : heroId(d)].join(); };
function onTime() {
  if (document.hidden || shown !== "home" || moment(now()) === drawn) return;
  const y = window.scrollY || window.pageYOffset || 0;
  home(); window.scrollTo(0, y);
}
/* when tefillin are not worn now: a few words for the card and for the top of its screens */
function tefillinNote(d) {
  const h = CAL.dayOf("morning", d), t = CAL.minutes(d);
  if (t >= CAL.sunset(d) + 20 || t < 240) return "מניחים ביום, לא בלילה";
  if (holyName(h)) return `היום ${holyName(h)}, לא מניחים`;
  if (CAL.fast(h) === "av9") return "בתשעה באב מניחים במנחה";
  return ["pesach", "sukkot"].includes(CAL.festival(h, abroad)) ? (nus === "edot" ? "בחול המועד לא מניחים" : "בחול המועד תלוי במנהג") : "";
}
/* a line at the top of a prayer that does not fit the day */
function aside(id, h) {
  if (id === "tefillin") return tefillinNote(now()) && tefillinNote(now()) + ".";
  if (!["shacharit", "mincha", "arvit"].includes(id) || !holyName(h)) return "";
  return `${CAL.name(h)} הוא ${holyName(h)}, וכאן נמצאת תפילת יום חול בלבד.`;
}
let seenLine = false;
/* the quiet line at the very end: fetch every file again past the browser cache, then reload. What is saved on the device stays */
let updated = false;
try { updated = !!sessionStorage.getItem("siddur.updated"); sessionStorage.removeItem("siddur.updated"); } catch (e) {}
function refetch() {
  const get = u => fetch(u, { cache: "reload" }).then(r => { if (!r.ok) throw new Error(u); return r.text(); });
  const all = !window.fetch || !window.DOMParser ? Promise.resolve() :   // an old browser: the reload alone asks for the newest page
    Promise.all([get(ROOT || "./"), ROOT && get("./")]).then(([html]) => {
    const page = new DOMParser().parseFromString(html, "text/html");
    return Promise.all([...page.querySelectorAll("script[src],link[rel=stylesheet]")].map(x => get(ROOT + (x.getAttribute("src") || x.getAttribute("href")))));
  });
  /* where a copy is kept for opening without internet (sw.js), it has to be renewed too before the reload */
  const kept = navigator.serviceWorker && navigator.serviceWorker.controller;
  const both = !kept ? all : all.then(() => new Promise((ok, no) => {
    const c = new MessageChannel();
    c.port1.onmessage = e => e.data ? ok() : no(new Error("copy"));
    kept.postMessage(location.href, [c.port2]);
  }));
  return Promise.race([both, new Promise((ok, no) => setTimeout(() => no(new Error("timeout")), 20000))]);
}
function bindFresh(b) {
  const say = t => { b.textContent = t; live.textContent = t; };
  if (updated) { updated = false; say("הגרסה מעודכנת ✓"); }
  b.onclick = () => {
    if (b.getAttribute("aria-disabled") === "true") return;
    b.setAttribute("aria-disabled", "true"); say("מעדכן…");
    refetch().then(() => {
      try { sessionStorage.setItem("siddur.updated", "1"); } catch (e) {}
      location.reload();
    }).catch(() => { b.removeAttribute("aria-disabled"); say("לא הצלחנו לעדכן. לנסות שוב"); });
  };
}
function home() {
  const d = now(), hd = holyNow(d), h = hd || CAL.dayOf("meal", d), said = done(), first = heroId(d), C = CARDS[first];
  const week = (hd && hd.dow !== d.getDay() ? "ליל " : "יום ") + ["ראשון", "שני", "שלישי", "רביעי", "חמישי", "שישי", "שבת"][hd ? hd.dow : d.getDay()];
  const tick = (id, txt) => said.includes(id) ? '<span class="said">נאמר היום ✓</span>' : txt;
  const holy = holyName(h) && `עכשיו ${holyName(h)}.`, noTef = tefillinNote(d);
  const card = (id, cls = "") => { const c = CARDS[id]; return `<a class="card ${cls}" href="#${id}">${c.img ? `<img src="${ROOT}img/${c.img}.jpg" alt="" loading="lazy" style="object-position:${c.pos}">` : SCENES[c.scene]()}<span class="shade"></span><div class="txt"><h2>${c.title}</h2><p>${tick(id, id === "tefillin" && noTef || (id === "tehillim" ? "היום " + psalmRange(psalmToday()) : c.line))}</p></div></a>`; };
  const rest = ["birkot", "tefillin", "shema", "mincha", "arvit"].filter(x => hd || x !== first);
  rest.splice(2, 0, "shacharit");   // a full row between two pairs, so the grid has no holes
  drawn = moment(d);
  const hi = hd && greet(hd), box = (top, h1, p, go) => `<span class="pic"><img src="${ROOT}img/${C.img}.jpg" alt="" style="object-position:${C.pos}"><canvas aria-hidden="true"></canvas></span><span class="veil"></span><span class="shade"></span>
        <div class="main"><div class="top">${top}</div><h1 tabindex="-1">${h1}</h1>
          ${p && `<p>${p}</p>`}${go}</div>`, top = `${hello(d.getHours())}, ${week}, ${CAL.name(h)}`;
  app.innerHTML = `<div class="wash ${AMBIENT.part(d)}" aria-hidden="true"><i></i><i></i></div><div class="home">
    <div class="hero">${hi ? `<div class="box">${box(top, hi[0], hi[1], "")}</div>` :
      `<a href="#${first}">${box(top, C.title, tick(first, C.hero), `<span class="go">${said.includes(first) ? "לפתוח שוב" : "מתחילים"}${arrow}</span>`)}</a>`}
      <div class="nus">${nusLine(!chosen && !seenLine)}</div></div>
    ${holy ? `<p class="notice">${holy} שחרית, מנחה וערבית כאן הן של יום חול, ותפילות השבת והחג לא נמצאות בעמוד.</p>` : ""}
    <h2 class="sec">תפילות היום</h2>
    <div class="cards six">${rest.map(x => card(x, x === "shacharit" ? "wide" : hd && x === "arvit" ? "low" : "")).join("")}${card("bed", hd ? "low full" : "wide low")}</div>
    <h2 class="sec">תהילים</h2>
    <div class="cards six">${card("tehillim", "wide low full")}</div>
    <h2 class="sec">ברכות</h2>
    <div class="cards six">${card("mazon", "wide")}${card("shalosh", "wide low")}${card("nefashot", "low")}${card("yatzar", "low")}${card("storm", "low")}${card("road", "low")}</div>
    <h2 class="sec">טוב לדעת</h2>
    ${saved() ? "" : `<button class="keep" data-save>${ICO.phone}<span>שמירת הסידור במסך הבית</span></button>`}
    ${ABOUT}
    ${DEDICATION.length ? `<div class="memory">${CANDLE}<p class="dedication">לעילוי נשמת<br>${DEDICATION.map(esc).join("<br>")}</p></div>` : ""}
    <button class="fresh" data-fresh>בדיקת עדכון</button>
  </div>`;
  bindNus(app.querySelector(".nus")); seenLine = true;
  bindFresh(app.querySelector("[data-fresh]"));
  const sv = app.querySelector("[data-save]"); if (sv) sv.onclick = saveSheet;
  AMBIENT.start(app.querySelector(".hero canvas"), C.img, still());
  document.title = "סידור לכל יום";
}
const more = (t, x) => `<details class="about"><summary>${t}</summary><div class="in">${x}</div></details>`;
const ABOUT = more("קודם ברכות או קודם תפילין", `
    <p>יש מנהגים לכאן ולכאן, בכל הנוסחים. במקור אמרו כל ברכה עם המעשה שלה, בבית, מיד כשקמים (שולחן ערוך, אורח חיים מו). כף החיים מביא בשם האר״י שאומרים את ברכות השחר לפני הטלית והתפילין, והמשנה ברורה (כה, יג) מביא שיש שמניחים קודם ויש שמברכים קודם, כל אחד לפי מנהגו.</p>
    <p>לכן הן בשני כרטיסים. מה שקבוע הוא הסדר טלית ואחריה תפילין, ושהתפילין יהיו עלינו בקריאת שמע ובתפילה.</p>`) +
  more("מתי אומרים", `
    <p><b>ברכות השחר:</b> לכתחילה בארבע השעות הזמניות הראשונות של היום, ובדיעבד עד חצות. לדעת רוב הפוסקים, מי שהחמיץ יכול לומר אותן כל היום.</p>
    <p><b>שמע ישראל:</b> יש לו סוף זמן שמשתנה מיום ליום, וכדאי לבדוק בלוח הזמנים של העיר.</p>
    <p><b>מנחה:</b> מחצי שעה אחרי חצות היום ועד השקיעה.</p>
    <p><b>ערבית:</b> מצאת הכוכבים, בערך עשרים דקות אחרי השקיעה.</p>
    <p><b>קריאת שמע שעל המיטה:</b> לפני השינה, סמוך ככל האפשר להירדמות.</p>
    <p><b>ברכת המזון:</b> מיד אחרי הסעודה, ובדיעבד כל עוד מרגישים שבעים.</p>
    <p><b>אשר יצר:</b> סמוך ליציאה, ועד חצי שעה.</p>
    <p><b>ברקים ורעמים:</b> מיד כשרואים או שומעים.</p>
    <p><b>תפילת הדרך:</b> פעם אחת ביום, אחרי שיצאו מהעיר, כשנוסעים למרחק.</p>
    <p><b>תהילים:</b> הספר מחולק לימי החודש העברי, וכך מסיימים אותו בכל חודש. בחודש של 29 יום אומרים ביום האחרון את שני החלקים. יש שנמנעים מלומר בתחילת הלילה, עד חצות, חוץ מלילות שבת וחג.</p>`) +
  more("איך התוספות של היום מופיעות", `
    <p>העמוד מחשב את התאריך העברי במכשיר עצמו ומציג את מה ששייך ליום: משיב הרוח, טל ומטר, ראש חודש, חנוכה, תעניות ועוד. כל תוספת מסומנת בשם שלה.</p>
    <p>בראש התפילה אפשר לראות מה הותאם ולשנות. שם גם מסמנים מי שגר בחו״ל, כי שם מתחילים לומר טל ומטר בתאריך אחר.</p>
    <p>בימים שבהם לא אומרים תחנון יש מנהגים שונים, ובספק הולכים לפי בית הכנסת.</p>`) +
  more("מה עוד לא נמצא כאן", `
    <p>הלל, קריאת התורה, מוסף, סליחות, תפילות שבת וחג, ספירת העומר, ונוסחים נוספים כמו חב״ד ותימן.</p>
    <p>המנהגים משתנים בין קהילות גם באותו נוסח. מה שכתוב כאן כללי, ובשאלה של ממש כדאי לשאול רב.</p>`) +
  more("מאיפה הטקסט והתמונות", `
    <p><b>עדות המזרח:</b> סידור עדות המזרח, מהדורת שליח ציבור, דרך ספריא. מוקדש לציבור, CC0.</p>
    <p><b>אשכנז וספרד:</b> The Metsudah Siddur, 1981, Metsudah Publications, דרך ספריא, ברישיון CC BY. המילים ״גפנה״ ו״פרותיה״ במעין שלוש מתוך סידור דעת, נחלת הכלל. תפילת הדרך מתוך הסידור הפתוח של ויקיטקסט, <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener">CC BY-SA 4.0</a>.</p>
    <p><b>תהילים:</b> מקרא על פי המסורה, ויקיטקסט, דרך ספריא, <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener">CC BY-SA 4.0</a>. הוסרו הטעמים והמתגים, והמילים כתובות כפי שקוראים אותן (קרי).</p>
    <p><b>שינויים:</b> הטקסט חולק למסכים, הוסרו טעמי המקרא וכוונות בניקוד השם, ותוקנו טעויות ניקוד בודדות.</p>
    <p><b>ההלכות:</b> שולחן ערוך, משנה ברורה, כף החיים, בן איש חי ופניני הלכה.</p>
    <p><b>התמונות, חתוכות, מוויקישיתוף:</b> זריחה בים המלח, Grauesel, <a href="https://creativecommons.org/licenses/by-sa/3.0/" target="_blank" rel="noopener">CC BY-SA 3.0</a>. עננים בזריחה, ישראל פוגל, פיקיוויקי, <a href="https://creativecommons.org/licenses/by/2.5/" target="_blank" rel="noopener">CC BY 2.5</a>. תפילין בירושלים, Benjamín Núñez González, <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener">CC BY-SA 4.0</a>. שקיעה בתל אביב, Josh Adamski, <a href="https://creativecommons.org/publicdomain/zero/1.0/" target="_blank" rel="noopener">CC0</a>. חומות ירושלים בלילה, Navot Miller, <a href="https://creativecommons.org/licenses/by-sa/3.0/" target="_blank" rel="noopener">CC BY-SA 3.0</a>. שדה חיטה בחולה, H20, נחלת הכלל. סל ענבים, Davidbena, <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener">CC BY-SA 4.0</a>. זריחה בירושלים (גם הצבעים תוקנו), Ricardo Tulio Gandelman, <a href="https://creativecommons.org/licenses/by/2.0/" target="_blank" rel="noopener">CC BY 2.0</a>. נטילת ידיים, PxHere, <a href="https://creativecommons.org/publicdomain/zero/1.0/" target="_blank" rel="noopener">CC0</a>. ירח מעל גג, W.carter, <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener">CC BY-SA 4.0</a>. ברק עם שחר, דוידי ורדי, פיקיוויקי, <a href="https://creativecommons.org/licenses/by/2.5/" target="_blank" rel="noopener">CC BY 2.5</a>. כביש בנגב, Mboesch, <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener">CC BY-SA 4.0</a>. מים נמזגים לכוס, USEPA, נחלת הכלל. מפל בעין גדי, Jan Helebrant, <a href="https://creativecommons.org/publicdomain/zero/1.0/" target="_blank" rel="noopener">CC0</a>. תמונות ברישיון BY-SA נשארות באותו רישיון גם אחרי החיתוך.</p>
    <p><b>הגופנים:</b> Frank Ruhl Libre ו-Assistant, ברישיון SIL Open Font.</p>
    <p>בעמוד הזה מופיע שם השם. אם מדפיסים אותו, נוהגים בדף בכבוד.</p>`);

/* ---------- turning the text pieces into a page ---------- */
/* What is read stands out. The title and the explanations (class "ex") are a small grey remark, and a setting hides them.
   What changes the reading itself always shows: NEEDED for notes, WHEN for the line under a title */
const NEEDED = /:$|^היום|במניין/, WHEN = /^(בימים|תחנון|בעשרת|עשרת|תוספות|בליל|מי שמתארח|למי שנוהג)/;
const GUIDES = ["tefillin", "shalosh"];                     // step by step screens and choices: always open
const tag = l => `<span class="tag">${l}</span>`;
function render(segs, f) {
  const out = [];                                          // each: { p: html } a paragraph, or { h: html } anything else
  for (const s of segs) {
    if (!CAL.test(s.w, f)) continue;
    if (s.n) { out.push({ h: `<p class="${s.tip ? "tip" : "note"}${s.tip || !NEEDED.test(s.n) ? " ex" : ""}">${s.n}</p>` }); continue; }
    if (s.m) { out.push({ h: `<details class="fold"><summary>${s.m}</summary><div class="in">${render(s.x, f)}</div></details>` }); continue; }
    if (s.li) { out.push({ h: `<ul class="steps">${s.li.map(([a, b]) => `<li><b>${a}</b>${b}</li>`).join("")}</ul>` }); continue; }
    if (s.o) { out.push({ h: `${s.g ? `<p class="who">${s.g}</p>` : ""}<p class="open">${s.o}</p><p class="end">${s.e}${s.f ? fem(s.f, 1) : ""}</p>` }); continue; }
    const txt = s.t + (s.f ? " " + fem(s.f) : ""), last = out[out.length - 1];
    if (s.i && last && last.p !== undefined) {
      const gap = s.z ? "" : " ";
      last.p += last.w ? (s.l ? ` ${tag(s.l)}` : "") + gap + txt : s.w && !s.z ? `${s.l ? " " + tag(s.l) : ""} <span class="${s.l ? "ins" : ""}">${txt}</span>` : gap + txt;
    } else out.push({ p: (s.q ? `${tag("בלחש")} ` : s.l && !s.w ? `${tag(s.l)} ` : "") + txt, w: s.w && s.l ? s.w : "", l: s.w ? s.l : "", q: s.q, who: s.g });
  }
  return out.map(o => o.h !== undefined ? o.h : (o.who ? `<p class="who">${o.who}</p>` : "") + (o.w ? `<div class="add">${tag(o.l)}<p class="pr">${o.p}</p></div>` : `<p class="pr${o.q ? " quiet" : ""}">${o.p}</p>`)).join("");
}
const fem = (w, big) => `${big ? "<br>" : ""}<span class="fem">לאישה: <b>${w}</b></span>`;
function slideHtml(s, f, extra = "", open = true) {
  const short = s.hail || s.calm || s.x.some(y => y.o), two = s.x.filter(y => y.g).length > 1;
  let body = render(s.x, f);
  if (s.calm) body = body.replace('class="pr"', 'class="calm"');
  if (s.hail) body = body.replace(/<p class="pr">(?!<span)/, '<p class="end">');
  const when = s.c && WHEN.test(s.c);
  const head = open ? `<h2 tabindex="-1">${s.h}</h2>${s.c ? `<p class="cap">${s.c}</p>` : ""}`
    : `<div class="hint">(<h2 tabindex="-1">${s.h}</h2>${s.c && !when ? " · " + s.c : ""})</div>${when ? `<p class="when">${s.c}</p>` : ""}`;
  return `<section class="slide"><div class="mid${short ? " short" : ""}${two ? " two" : ""}${open ? "" : hints ? " plain" : " plain bare"}">${extra}${head}${body}</div></section>`;
}

/* ---------- bottom sheet ---------- */
function openSheet(html, wire) {
  sheet.innerHTML = html + '<button class="btn" data-close>סגירה</button>';
  sheet.querySelector("[data-close]").onclick = () => sheet.close();
  wire(sheet);
  if (!sheet.open) sheet.showModal();
  sheet.scrollTop = 0;
}
sheet.addEventListener("click", e => { if (e.target === sheet) sheet.close(); });
const sw = (label, on, attr, small = "") => `<button role="switch" aria-checked="${on}" ${attr}><span>${label}${small ? `<small>${small}</small>` : ""}</span><span class="sw"></span></button>`;
function nusSheet(after) {
  openSheet(`<h2>נוסח</h2><p class="cap">הבחירה נשמרת במכשיר הזה.</p><div class="opts">${pairs(NUS).map(([k, v]) => `<button data-nus="${k}" aria-pressed="${k === nus}"><span>${v}<small>${NUS_NOTE[k]}</small></span>${k === nus ? '<span class="tick">✓</span>' : ""}</button>`).join("")}</div>`,
    el => el.querySelectorAll("[data-nus]").forEach(b => b.onclick = () => { setNus(b.dataset.nus); sheet.close(); after(); }));
}

/* ---------- Psalms ---------- */
/* The book is divided by the day of the Hebrew month. MONTH holds the first chapter of each day; chapter 119 is said over two days, 25 and 26 */
const MONTH = [1, 10, 18, 23, 29, 35, 39, 44, 49, 55, 60, 66, 69, 72, 77, 79, 83, 88, 90, 97, 104, 106, 108, 113, 119, 119, 120, 135, 140, 145, 151], ALEF = "אבגדהוזחטיכלמנסעפצקרשת";
const PSALMS = { file: "texts/tehillim-1.js" };             // sw.js finds the name here, to keep it for opening without internet
/* a number in letters, up to 199. marks: with a geresh or gershayim */
function gem(n, marks) {
  const r = n % 100, s = (n > 99 ? "ק" : "") + (r === 15 ? "טו" : r === 16 ? "טז" : ["", "י", "כ", "ל", "מ", "נ", "ס", "ע", "פ", "צ"][Math.floor(r / 10)] + (r % 10 ? ALEF[r % 10 - 1] : ""));
  return !marks ? s : s.length > 1 ? s.slice(0, -1) + "״" + s.slice(-1) : s + "׳";
}
/* the days whose chapters are said today: the last day of a short month takes the 30th too */
function psalmToday() {
  const h = CAL.dayOf("meal", now());
  return h.d === 29 && CAL.hebrew(h.n + 1).d === 1 ? [29, 30] : [h.d];
}
const psalmDay = (c, v) => c === 119 ? (v > 96 ? 26 : 25) : MONTH.filter(x => x <= c).length;
function psalmRange(days) {
  const d = days[0], a = MONTH[d - 1], b = MONTH[days[days.length - 1]] - 1;
  return d === 25 ? "פרק קי״ט, א׳ עד ל׳" : d === 26 ? "פרק קי״ט, מ׳ עד ת׳" : `פרקים ${gem(a, 1)} עד ${gem(b, 1)}`;
}
/* a screen for each chapter, and for each letter of chapter 119. from: the number of its first verse */
function psalmSlides(days) {
  const out = [], add = (n, from, to, h) => out.push({ h, n, from, to, x: [{ t: window.TEHILLIM[n - 1].slice(from - 1, to).map((t, i) => `<small class="vs" data-v="${from + i}" aria-hidden="true">${gem(from + i)}</small>\u00a0${t}`).join(" ") }] });
  days.forEach(d => {
    if (d === 25 || d === 26) for (let k = d === 25 ? 0 : 12; k < (d === 25 ? 12 : 22); k++) add(119, k * 8 + 1, k * 8 + 8, `פרק קי״ט, אות ${ALEF[k]}׳`);
    else for (let n = MONTH[d - 1]; n < MONTH[d]; n++) add(n, 1, window.TEHILLIM[n - 1].length, "פרק " + gem(n, 1));
  });
  return out;
}
/* above the first chapter: going on from where they stopped, and the list of chapters, which opens in its place */
function psalmTop(days) {
  const p = store.get("tehillim", null), ok = p && p.c >= 1 && p.c <= 150 && p.v >= 1;
  return (ok ? `<button class="today" data-resume><span>להמשיך מפרק ${gem(p.c, 1)}${p.v > 1 ? ", פסוק " + gem(p.v, 1) : ""}</span>${arrow}</button>` : "") +
    `<details class="fold chapters"><summary>${days.length > 1 ? "ימים כ״ט ול׳" : "יום " + CAL.letters(days[0])} בחודש, ${psalmRange(days)}<br><span class="ch">לבחירת פרק</span></summary><div class="in"><div class="picks">${Array.from({ length: 150 }, (x, i) => `<button data-c="${i + 1}" aria-label="פרק ${gem(i + 1, 1)}">${gem(i + 1)}</button>`).join("")}</div></div></details>`;
}
/* the text comes apart from the page, so that the siddur opens as fast as before */
const waiting = [];
function loadPsalms(then) {
  if (window.TEHILLIM) { then(true); return; }
  if (waiting.push(then) > 1) return;
  const s = document.createElement("script"), end = () => waiting.splice(0).forEach(f => f(!!window.TEHILLIM));
  s.onload = s.onerror = end; s.src = ROOT + PSALMS.file;
  document.head.appendChild(s);
}
function psalmWait(failed) {
  app.innerHTML = `<div class="reader"><div class="scene"><img src="${ROOT}img/falls.jpg" alt="" style="object-position:50% 60%"><span class="dim"></span><div class="bar"><a class="pill" href="#home">${arrowBack}חזרה</a></div></div>
    <div class="view"><div class="slides"><section class="slide"><div class="mid fin"><h2 tabindex="-1">תהילים</h2><p>${failed ? "הפרקים לא נטענו. כדאי לבדוק את החיבור לאינטרנט." : "רגע, הפרקים נטענים…"}</p>${failed ? '<button class="btn first" data-again>לנסות שוב</button>' : ""}</div></section></div></div></div>`;
  document.title = CARDS.tehillim.title;
  const b = app.querySelector("[data-again]"); if (b) b.onclick = openPsalms;
}
function openPsalms() {
  if (!window.TEHILLIM) psalmWait(false);
  loadPsalms(ok => { if (shown === "tehillim") ok ? reader("tehillim") : psalmWait(true); });
}

/* ---------- reader ---------- */
let onKey = null, onSize = null, onLeave = null, wake = null;
const picks = { mez: true, gef: false, etz: false, il: false };
const CHANGED = {};                                         // what was switched by hand, until the page is closed: { "mincha": { rc: true } }
function dayFlags(id) {
  const c = CARDS[id], { h, f } = CAL.flags(c.kind, now(), abroad), ch = CHANGED[id + today()] || {};
  for (const [k, v] of pairs(ch)) v ? f.add(k) : f.delete(k);
  const on = (k, v) => v ? f.add(k) : f.delete(k), touched = k => k in ch;
  if (touched("geshem")) on("tal", !f.has("geshem") && !abroad);
  if (["rc", "pesach", "sukkot"].some(touched)) on("yaale", ["rc", "pesach", "sukkot"].some(k => f.has(k)));
  if (["rc", "pesachD", "sukkotD", "shavuot", "rh", "shmini"].some(touched)) { on("moed", ["pesachD", "sukkotD", "shavuot", "shmini"].some(k => f.has(k))); on("yaaleM", ["rc", "rh"].some(k => f.has(k)) || f.has("moed")); }
  if (c.kind === "meal" && Object.keys(ch).length) {
    if (["shavuot", "rh", "shmini"].some(k => ch[k])) f.add("ytD");
    const feast = ["shab", "moed", "rh"].some(k => f.has(k)); on("migdol", f.has("shab") || f.has("ytD")); on("migdolE", feast || f.has("rc") || f.has("purim")); on("festive", feast || ["rc", "chanuka", "purim"].some(k => f.has(k)));
  }
  if (touched("av9") && ch.av9) f.add("fast");
  if (touched("fast") || touched("ayt") || touched("notach") || touched("av9")) on("avinu", !f.has("notach") && !f.has("av9") && (f.has("fast") || f.has("ayt")));
  if (touched("motz")) on("motzs", f.has("motz"));
  if (id === "shalosh") for (const [k, v] of pairs(picks)) on(k, v);
  return { h, f };
}
function todayLine(id, h, f) {
  const c = CARDS[id], names = (CHOICES[c.kind] || []).filter(k => f.has(k) && !(k === "fast" && f.has("av9"))).map(k => k === "matar" && nus === "edot" ? "ברך עלינו" : NAMES[k]);
  if (c.kind !== "meal" && !f.has("geshem")) names.unshift(f.has("tal") || nus !== "ashk" ? "מוריד הטל" : "נוסח קיץ");
  return `<button class="today" data-today><span><b>מותאם ל${CAL.name(h)}</b>${names.length ? names.join(", ") : "בלי תוספות היום"}</span><span class="ch">שינוי</span></button>`;
}
function todaySheet(id, redraw) {
  const c = CARDS[id], key = id + today(), draw = () => {
    const { h, f } = dayFlags(id);
    openSheet(`<h2>התוספות של היום</h2><p class="cap">מחושב לפי ${CAL.name(h)}. אפשר להדליק ולכבות, למשל כשהסעודה התחילה לפני השקיעה.</p>
      <div class="opts">${CHOICES[c.kind].map(k => sw(k === "purim" ? "פורים" : NAMES[k], f.has(k), `data-f="${k}"`, k === "purim" ? "בירושלים ביום ט״ו באדר" : "")).join("")}${sw("אני בחוץ לארץ", abroad, "data-abroad", "נשמר במכשיר, ומשפיע על טל ומטר ועל יום טוב שני")}</div>`, el => {
      el.querySelectorAll("[data-f]").forEach(b => b.onclick = () => { const k = b.dataset.f, at = sheet.scrollTop; (CHANGED[key] = CHANGED[key] || {})[k] = !f.has(k); draw(); sheet.scrollTop = at; sheet.querySelector(`[data-f="${k}"]`).focus({ preventScroll: true }); redraw(); });
      el.querySelector("[data-abroad]").onclick = () => { const at = sheet.scrollTop; abroad = !abroad; store.set("abroad", abroad); draw(); sheet.scrollTop = at; sheet.querySelector("[data-abroad]").focus({ preventScroll: true }); redraw(); };
    });
  };
  draw();
}
/* text sizes: [scale, name, size of the sample letter]. Four are shown at a time and the arrows move the row by one.
   People have these scales saved on their phones: add new ones, never change or remove one */
const SIZES = [[.45, "הכי קטן", 10], [.54, "זעיר מאוד", 12], [.64, "זעיר", 14], [.76, "קטן מאוד", 16], [.88, "קטן", 19], [1, "רגיל", 25], [1.18, "גדול", 31], [1.36, "גדול מאוד", 37], [1.58, "הכי גדול", 43]];
function wireSizes(box) {
  const four = [...box.querySelectorAll("[data-s]")], less = box.querySelector("[data-less]"), plus = box.querySelector("[data-plus]"), last = SIZES.length - 1;
  const saved = store.get("size", 1), found = SIZES.findIndex(x => x[0] === saved);
  let at = found < 0 ? 5 : found, from = Math.max(Math.min(4, at), at - 3);      // the chosen size, and the first of the four on show
  const draw = () => {
    four.forEach((b, i) => { const [v, n, px] = SIZES[from + i]; b.dataset.s = v; b.style.fontSize = px + "px"; b.setAttribute("aria-label", n); b.setAttribute("aria-pressed", from + i === at); });
    less.setAttribute("aria-disabled", at === 0); plus.setAttribute("aria-disabled", at === last);
  };
  const pick = to => { at = to; store.set("size", SIZES[at][0]); setSize(SIZES[at][0]); live.textContent = "גודל " + SIZES[at][1]; draw(); };
  const step = by => {
    if (at + by < 0 || at + by > last) return;
    const was = from;
    from = Math.max(0, Math.min(last - 3, from + by)); pick(at + by);
    box.classList.remove("to-less", "to-plus");
    if (from !== was) { void box.offsetWidth; box.classList.add(by < 0 ? "to-less" : "to-plus"); }
  };
  four.forEach((b, i) => { b.onclick = () => pick(from + i); });
  less.onclick = () => step(-1); plus.onclick = () => step(1);
  draw();
}
function setGuide(on) { guide = on; store.set("guide", on); live.textContent = on ? "ההנחיות מוצגות" : "ההנחיות מוסתרות"; }
/* tallit and tefillin without the guidance: the prayers, their titles, and any remark that changes what is said */
const unguided = s => Object.assign({}, s, { c: s.c && WHEN.test(s.c) ? s.c : "", x: s.x.filter(y => !y.li && (!y.n || !y.tip && NEEDED.test(y.n))) });
const eye = '<svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M1.500 8S4 3.500 8 3.500 14.500 8 14.500 8 12 12.500 8 12.500 1.500 8 1.500 8z"/><circle cx="8" cy="8" r="2"/></svg>';
function viewSheet(redraw) {
  openSheet(`<h2 tabindex="-1" autofocus>תצוגה</h2><div class="sizes" role="group" aria-label="גודל הטקסט"><button class="step" data-less aria-label="להקטין">${arrowBack}</button>${"<button data-s>א</button>".repeat(4)}<button class="step" data-plus aria-label="להגדיל">${arrow}</button></div>
    <div class="opts" style="margin-top:14px">${sw("גלילה ברצף", flow, "data-flow", "כל התפילה בעמוד אחד, בלי מעבר בין מסכים")}${sw("כותרות והסברים", hints, "data-hints", "הערה קטנה באפור מעל התפילה")}${sw("הנחיות בטלית ותפילין", guide, "data-guide", "איך מניחים, צעד אחרי צעד")}</div>`, el => {
    wireSizes(el.querySelector(".sizes"));
    el.querySelector("[data-hints]").onclick = e => { hints = !hints; store.set("hints", hints); e.currentTarget.setAttribute("aria-checked", hints); redraw(); };
    el.querySelector("[data-guide]").onclick = e => { setGuide(!guide); e.currentTarget.setAttribute("aria-checked", guide); redraw(); };
    el.querySelector("[data-flow]").onclick = e => { flow = !flow; store.set("flow", flow); e.currentTarget.setAttribute("aria-checked", flow); redraw(); };
  });
}
function reader(id, at) {
  const ps = id === "tehillim", todays = ps && psalmToday(), days = ps && (at && at.days || todays), mine = ps && days.join() === todays.join(), after = ps && days[days.length - 1] % 30 + 1;
  const c = CARDS[id], { h, f } = dayFlags(id), day = ps ? psalmSlides(days) : TEXTS[nus][id].filter(s => CAL.test(s.w, f)), list = id === "tefillin" && !guide ? day.map(unguided).filter(s => s.x.length) : day, n = list.length, S = SCENES[c.scene];
  const drawn = S && S.paint, scene = drawn ? S.html(h.d) : S ? S("0 -26 200 113") : `<img src="${ROOT}img/${c.img}.jpg" alt="" style="object-position:${{ clouds: "50% 88%", tefillin: "50% 34%", wheat: "50% 62%", grapes: "50% 24%", water: "50% 55%", netila: "50% 42%", bed: "50% 50%", storm: "50% 6%", road: "50% 62%", falls: "50% 60%" }[c.scene] || "50% 50%"}">`;
  const endHtml = ps ? `<section class="slide"><div class="mid fin"><h2 tabindex="-1">יישר כוח</h2><p>${after === 1 ? "סיימתם את ספר התהילים." : "סיימתם את " + psalmRange(days).replace("פרקים", "הפרקים") + "."}</p><button class="btn first" data-c="${MONTH[after - 1]}" data-from="${after === 26 ? 97 : 1}">להמשיך ל${psalmRange([after])}</button></div></section>` : c.end && n > 1 ? `<section class="slide"><div class="mid fin"><h2 tabindex="-1">${c.end.h}</h2><p>${c.end.p}</p>${(c.end.go || []).map(([to, t], i) => `<a class="btn${i ? "" : " first"}" href="#${to}">${t}</a>`).join("")}</div></section>` : "";
  const total = n + (endHtml ? 1 : 0), one = total === 1;
  const top = (aside(id, h) ? `<p class="tip first">${aside(id, h)}</p>` : "") + (ps ? psalmTop(days) : c.today ? todayLine(id, h, f) : "");
  const pick = id === "shalosh" ? `<div class="picks" role="group" aria-label="מה אכלתם">${[["mez", "מזונות"], ["gef", "יין"], ["etz", "פירות שבעת המינים"], ["il", "הגפן או הפרי מהארץ"]].filter(([k]) => k !== "il" || picks.gef || picks.etz).map(([k, t]) => `<button data-pick="${k}" aria-pressed="${picks[k]}">${t}</button>`).join("")}</div>` : "";
  app.innerHTML = `<div class="reader${flow && !one ? " flow" : ""}">
    <div class="scene">${scene}${drawn ? "" : '<span class="dim"></span>'}
      <div class="bar"><a class="pill" href="#home">${arrowBack}חזרה</a><button class="pill" data-view aria-label="תצוגה וגודל טקסט"><span class="lg">א</span><span>א</span></button></div>
      ${ps ? "" : `<button class="which" data-which aria-label="הנוסח הוא ${NUS[nus]}. לחיצה מחליפה נוסח">נוסח ${NUS[nus]}${down}</button>`}${id === "tefillin" ? `<button class="which guide" data-guide>${eye}${guide ? "הסתרת הנחיות" : "הצגת הנחיות"}</button>` : ""}</div>
    ${one ? "" : '<div class="track" aria-hidden="true"><i></i></div>'}
    <div class="view"><div class="slides" tabindex="0" role="group" aria-label="${c.title}">${list.map((s, i) => slideHtml(s, f, i ? "" : top, ps || GUIDES.includes(id) || !s.x.some(y => y.t || y.o))).join("")}${endHtml}</div></div>
    <div class="foot">${one ? '<button class="next">אמרתי</button>' : '<button class="prev">הקודם</button><button class="count" aria-label="תוכן התפילה"></button><button class="next">הבא</button>'}</div>
  </div>`;
  document.title = c.title;
  const root = app.querySelector(".reader"), box = root.querySelector(".slides"), view = root.querySelector(".view"), sc = root.querySelector(".scene"), nxt = root.querySelector(".next"), prv = root.querySelector(".prev"), cnt = root.querySelector(".count"), bar = root.querySelector(".track i"), kids = [...box.children];
  const flowing = flow && !one;
  if (!flowing) COMPAT.settle(box, () => box.clientWidth || 1);
  if (pick) kids[0].querySelector("h2").insertAdjacentHTML("afterend", `<p class="cap">${list[0].c}</p>${pick}`), kids[0].querySelectorAll(".cap")[1].remove();
  let cur = -1;
  const width = () => box.clientWidth || 1;
  const below = s => s.scrollHeight - s.clientHeight - s.scrollTop > 24;
  const label = () => {
    const s = flowing ? box : kids[cur], deep = below(s);
    view.classList.toggle("more", deep);
    if (one) { nxt.textContent = deep ? "להמשיך למטה" : "אמרתי"; return; }
    const last = endHtml && cur === n;
    nxt.textContent = last ? "לדף הראשי" : !flowing && deep ? "להמשיך למטה" : cur < n - 1 ? "הבא" : "סיימתי";
  };
  const place = () => {
    if (!flowing) { const x = COMPAT.moved(box) / width(); return { x, i: Math.max(0, Math.min(total - 1, Math.round(x))) }; }
    let i = 0; kids.forEach((k, j) => { if (k.offsetTop - box.offsetTop <= box.scrollTop + 90) i = j; });
    const end = box.scrollHeight - box.clientHeight; if (box.scrollTop >= end - 4) i = total - 1;
    return { x: end > 0 ? box.scrollTop / end * (total - 1) : 0, i };
  };
  const paint = () => {
    const { x, i } = place(), p = one ? 1 : Math.min(1, x / (total - 1));
    if (drawn) S.paint(sc, p, x);
    if (bar) bar.style.transform = `scaleX(${((x + 1) / total).toFixed(4)})`;
    if (i !== cur) {
      cur = i;
      if (!one) {
        const last = endHtml && i === n;
        cnt.innerHTML = last ? "סיימתם" : `<u>${i + 1} מתוך ${n}</u>`;
        prv.disabled = i === 0;
        if (last && !ps) markDone(id);
        if (last && mine) markDone(id);
        if (!flowing) kids.forEach((s, k) => { s.inert = k !== i; });
        live.textContent = last ? ps ? "סיימתם" : c.end.h : list[i].h;
      }
    }
    label();
  };
  const go = (i, quick) => {
    i = Math.max(0, Math.min(total - 1, i));
    const behavior = quick || still() ? "auto" : "smooth";
    if (flowing) COMPAT.dropTo(box, kids[i].offsetTop - box.offsetTop, behavior);
    else { kids[i].scrollTop = 0; COMPAT.slideTo(box, i * width(), behavior); }
  };
  /* Psalms: the chapter and the first verse on show. It is kept on the phone, for going on from there another day */
  const verseAt = () => {
    const k = kids[Math.min(cur, n - 1)], line = (flowing ? box : k).getBoundingClientRect().top + 4, s = list[Math.min(cur, n - 1)];
    const v = [...k.querySelectorAll(".vs")].find(x => x.getBoundingClientRect().bottom > line);
    return { c: s.n, v: v ? +v.dataset.v : s.to };
  };
  const keepPlace = () => {
    if (!root.isConnected) return;
    if (endHtml && cur === n) { store.set("tehillim", mine || after === 1 ? null : { c: MONTH[after - 1], v: after === 26 ? 97 : 1 }); return; }
    const p = verseAt();
    if (cur > 0 || p.v > list[0].from) store.set("tehillim", p);
  };
  const toVerse = (c, v) => { const d = psalmDay(c, v); reader(id, { c, v, to: 1, days: todays.includes(d) ? todays : [d] }); };
  let resting = 0;
  const redraw = () => { if (ps) { const p = cur < n ? verseAt() : null; reader(id, p ? { c: p.c, v: p.v, days } : { end: 1, days }); return; } const t = list[Math.min(cur, n - 1)].h; reader(id, { h: t, i: cur }); };
  let tick = 0;
  const later = () => { if (!tick) tick = requestAnimationFrame(() => { tick = 0; if (root.isConnected) paint(); }); if (ps) { clearTimeout(resting); resting = setTimeout(keepPlace, 300); } };
  box.addEventListener("scroll", later, { passive: true });
  kids.forEach(k => k.addEventListener("scroll", later, { passive: true }));
  root.addEventListener("toggle", later, true);
  nxt.onclick = () => {
    const s = flowing ? box : kids[cur];
    if (!flowing && below(s)) { COMPAT.dropTo(s, s.scrollTop + s.clientHeight * .82, still() ? "auto" : "smooth"); return; }
    if (one) { markDone(id); location.hash = "#home"; } else if (cur >= total - 1) location.hash = "#home"; else go(cur + 1);
  };
  if (prv) prv.onclick = () => go(cur - 1);
  if (ps) {
    const fold = root.querySelector(".chapters"), on = root.querySelector("[data-resume]"), p = store.get("tehillim", null);
    if (on) on.onclick = () => toVerse(p.c, p.v);
    root.querySelectorAll("[data-c]").forEach(b => { b.onclick = () => toVerse(+b.dataset.c, +b.dataset.from || 1); });
    cnt.setAttribute("aria-label", "בחירת פרק");
    cnt.onclick = () => { fold.open = true; fold.setAttribute("open", ""); go(0, true); fold.querySelector("summary").focus({ preventScroll: true }); };      // the list is a part of the page, not a window
  } else if (cnt) cnt.onclick = () => openSheet(`<h2>${c.title}</h2><div class="opts">${list.map((s, i) => `<button data-i="${i}"><span>${s.h}</span>${i === cur ? '<span class="tick">כאן</span>' : ""}</button>`).join("")}</div>`, el => {
    el.querySelectorAll("[data-i]").forEach(b => b.onclick = () => { sheet.close(); go(+b.dataset.i, true); });
    requestAnimationFrame(() => { const x = el.querySelector(`[data-i="${cur}"]`); if (x) { x.scrollIntoView({ block: "center" }); x.focus({ preventScroll: true }); } });
  });
  root.querySelector("[data-view]").onclick = () => viewSheet(redraw);
  const wh = root.querySelector("[data-which]"); if (wh) wh.onclick = () => nusSheet(redraw);
  const gd = root.querySelector("[data-guide]"); if (gd) gd.onclick = () => { setGuide(!guide); redraw(); app.querySelector("[data-guide]").focus({ preventScroll: true }); };
  const td = root.querySelector("[data-today]"); if (td) td.onclick = () => todaySheet(id, redraw);
  root.querySelectorAll("[data-pick]").forEach(b => b.onclick = () => { const k = b.dataset.pick; picks[k] = !picks[k]; if (!picks.mez && !picks.gef && !picks.etz) picks[k] = true; reader(id, { pick: k, top: kids[0].scrollTop }); });
  onKey = e => {
    if (sheet.open) return;
    if (e.key === "ArrowLeft") { e.preventDefault(); go(cur + 1); } else if (e.key === "ArrowRight") { e.preventDefault(); go(cur - 1); } else if (e.key === "Escape") location.hash = "#home";
    else if (e.key === "ArrowDown" || e.key === "ArrowUp") { e.preventDefault(); const s = flowing ? box : kids[cur]; COMPAT.dropTo(s, s.scrollTop + (e.key === "ArrowDown" ? 140 : -140), still() ? "auto" : "smooth"); }
  };
  onSize = () => { if (!flowing) COMPAT.slideTo(box, cur * width(), "auto"); later(); };
  if (at) {                                                 // after a change of nusach or of the day: stay at the same place
    if (ps) {
      const i = at.end ? n : Math.max(0, list.findIndex(s => s.n === at.c && at.v >= s.from && at.v <= s.to));
      go(i, true);
      if (i < n && at.v > list[i].from) { const s = flowing ? box : kids[i], m = kids[i].querySelector(`[data-v="${at.v}"]`); if (m) s.scrollTop += m.getBoundingClientRect().top - s.getBoundingClientRect().top - 12; }
    } else if (at.pick) { kids[0].scrollTop = at.top; (root.querySelector(`[data-pick="${at.pick}"]`) || box).focus({ preventScroll: true }); }
    else { const j = list.findIndex(s => s.h === at.h); go(at.i >= n ? n : j >= 0 ? j : Math.min(at.i, n - 1), true); }
  }
  paint();
  if (!at || at.to) kids[Math.min(cur, kids.length - 1)].querySelector("h2").focus({ preventScroll: true });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(later);
}
/* keep the screen on during a prayer, where the browser allows it */
function keepAwake(on) {
  const lost = () => { wake = null; };
  try {
    if (on && navigator.wakeLock && !wake) navigator.wakeLock.request("screen").then(w => { wake = w; w.addEventListener("release", lost); }).catch(lost);
    else if (!on && wake) wake.release().catch(lost);
  } catch (e) { lost(); }
}

/* ---------- moving between screens ---------- */
let homeY = 0, shown = "";
addEventListener("keydown", e => { if (onKey) onKey(e); });
addEventListener("resize", () => { if (onSize) onSize(); });
function route() {
  const id = location.hash.slice(1);
  if (shown === "home") homeY = window.scrollY || 0;
  onKey = onSize = null; clearTimeout(nusTimer);
  if (sheet.open) sheet.close();
  if (CARDS[id]) { shown = id; if (id === "tehillim") openPsalms(); else reader(id); keepAwake(true); }
  else { const back = shown && shown !== "home"; shown = "home"; keepAwake(false); home(); window.scrollTo(0, back ? homeY : 0); if (back) app.querySelector("h1").focus({ preventScroll: true }); }
  if (id === "save") {                                      // a link that opens the steps. The address is cleaned, so that the saved icon opens the siddur itself
    try { history.replaceState(null, "", location.pathname + location.search); } catch (e) {}
    if (!saved()) saveSheet();
  }
}
setSize(+store.get("size", 1) || 1);
addEventListener("hashchange", route);
document.addEventListener("visibilitychange", () => { if (document.hidden) return; if (shown === "home" && !app.querySelector(".nus .big")) home(); else if (shown !== "home") keepAwake(true); else onTime(); });
["pageshow", "focus"].forEach(x => addEventListener(x, onTime));
setInterval(onTime, 30000);
route();

/* opening without internet, where the phone knows how (see sw.js). It starts after the page is ready, and fails quietly.
   The kept copy opens first. If a newer version came behind it, the home page shows it by itself, but only while nobody has touched the page. A prayer is never interrupted */
let touched = false;
["touchstart", "mousedown", "wheel", "keydown", "scroll"].forEach(x => addEventListener(x, () => { touched = true; }, x === "keydown" ? false : { passive: true }));
function swap(need) {
  const mine = [...document.querySelectorAll("script[src],link[rel=stylesheet]")].map(x => x.src || x.href), id = [].concat(need).join();
  if (!Array.isArray(need) || need.every(u => mine.includes(u)) || touched || shown !== "home") return;
  try { if (sessionStorage.getItem("siddur.swap") === id) return; sessionStorage.setItem("siddur.swap", id); } catch (e) { return; }      // once for each version, never in a circle
  location.reload();
}
function renew() {
  const c = new MessageChannel(), old = navigator.serviceWorker.controller;
  c.port1.onmessage = e => { if (old) swap(e.data); };
  return navigator.serviceWorker.ready.then(r => r.active.postMessage(location.href, [c.port2]));
}
addEventListener("load", () => {
  setTimeout(() => loadPsalms(() => {}), 1500);              // behind the page, so that they are ready also if the connection is lost later
  try {
    const sw = navigator.serviceWorker;
    if (!sw || !/^http/.test(location.protocol)) return;
    sw.register(ROOT + "sw.js").then(renew).catch(() => {});
    /* an icon on the home screen may stay open for days: look again when it is opened from the background */
    document.addEventListener("visibilitychange", () => { if (document.hidden) return; touched = (window.scrollY || 0) > 40; renew().catch(() => {}); });
  } catch (e) {}
});
})();
