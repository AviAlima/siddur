/* Hebrew calendar and the additions of each day. No network, no dependencies.
   Rules: Shulchan Aruch Orach Chayim 114, 117, 131, 188; Peninei Halakhah, Prayer 18 and 21. */
const CAL = (() => {
  const EPOCH = -1373427;                       // Tishrei 1, year 1, as a day number
  const leap = y => (7 * y + 1) % 19 < 7;
  const elapsed = y => {
    const m = Math.floor((235 * y - 234) / 19), parts = 12084 + 13753 * m;
    let d = 29 * m + Math.floor(parts / 25920);
    if ((3 * (d + 1)) % 7 < 3) d++;
    return d;
  };
  const newYear = y => {
    const a = elapsed(y - 1), b = elapsed(y), c = elapsed(y + 1);
    return EPOCH + b + (c - b === 356 ? 2 : b - a === 382 ? 1 : 0);
  };
  const months = y => {
    const len = newYear(y + 1) - newYear(y), k = len % 10;
    return [["tishrei", 30], ["heshvan", k === 5 ? 30 : 29], ["kislev", k === 3 ? 29 : 30], ["tevet", 29], ["shevat", 30],
      ...(leap(y) ? [["adar1", 30]] : []), ["adar", 29], ["nisan", 30], ["iyar", 29], ["sivan", 30], ["tamuz", 29], ["av", 30], ["elul", 29]];
  };
  const dayNumber = d => Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 864e5) + 719163;
  /* n: day number. The Hebrew date of the daytime of that day */
  function hebrew(n) {
    let y = Math.floor((n - EPOCH) / 365.2468) + 2;
    while (newYear(y) > n) y--;
    let r = n - newYear(y);
    for (const [m, len] of months(y)) { if (r < len) return { n, y, m, d: r + 1, dow: ((n % 7) + 7) % 7 }; r -= len; }
  }
  const NAMES = { tishrei: "תשרי", heshvan: "חשוון", kislev: "כסלו", tevet: "טבת", shevat: "שבט", adar1: "אדר א׳", adar: "אדר", nisan: "ניסן", iyar: "אייר", sivan: "סיוון", tamuz: "תמוז", av: "אב", elul: "אלול" };
  function letters(n) {
    const map = [[20, "כ"], [10, "י"], [9, "ט"], [8, "ח"], [7, "ז"], [6, "ו"], [5, "ה"], [4, "ד"], [3, "ג"], [2, "ב"], [1, "א"]];
    if (n === 30) return "ל׳"; if (n === 15) return "ט״ו"; if (n === 16) return "ט״ז";
    let s = "";
    for (const [v, l] of map) while (n >= v) { s += l; n -= v; }
    return s.length > 1 ? s.slice(0, -1) + "״" + s.slice(-1) : s + "׳";
  }
  const name = h => letters(h.d) + " ב" + (h.m === "adar" && leap(h.y) ? "אדר ב׳" : NAMES[h.m]);

  const is = (h, m, a, b = a) => h.m === m && h.d >= a && h.d <= b;
  /* the festival that falls on this day, "" on a weekday */
  function festival(h, abroad) {
    const x = abroad ? 1 : 0;
    if (is(h, "tishrei", 1, 2)) return "rh";
    if (is(h, "tishrei", 10)) return "yk";
    if (is(h, "tishrei", 15, 21)) return "sukkot";
    if (is(h, "tishrei", 22, 22 + x)) return "shmini";
    if (is(h, "nisan", 15, 21 + x)) return "pesach";
    if (is(h, "sivan", 6, 6 + x)) return "shavuot";
    return "";
  }
  function yomTov(h, abroad) {
    const f = festival(h, abroad), x = abroad ? 1 : 0;
    if (f === "sukkot") return h.d <= 15 + x;
    if (f === "pesach") return h.d <= 15 + x || h.d >= 21;
    return !!f;
  }
  function chanuka(h) {
    if (h.m !== "kislev" && h.m !== "tevet") return false;
    const start = newYear(h.y) + months(h.y)[0][1] + months(h.y)[1][1] + 24;
    return h.n >= start && h.n < start + 8;
  }
  /* a public fast, moved off Shabbat */
  function fast(h) {
    const w = h.dow;
    if (is(h, "tishrei", 3) && w !== 6 || is(h, "tishrei", 4) && w === 0) return "gedalia";
    if (is(h, "tevet", 10)) return "tevet";
    if (is(h, "adar", 13) && w !== 6 || is(h, "adar", 11) && w === 4) return "esther";
    if (is(h, "tamuz", 17) && w !== 6 || is(h, "tamuz", 18) && w === 0) return "tamuz";
    if (is(h, "av", 9) && w !== 6 || is(h, "av", 10) && w === 0) return "av9";
    return "";
  }
  function independence(h) {
    if (h.m !== "iyar") return false;
    return h.d === 5 && ![1, 5, 6].includes(h.dow) || h.d === 6 && h.dow === 2 || h.d === 4 && h.dow === 4 || h.d === 3 && h.dow === 4;
  }
  /* days without tachanun; customs vary */
  function festive(h) {
    return h.dow === 6 || h.d === 1 || h.d === 30 || h.m === "nisan" || is(h, "tishrei", 1, 2) || is(h, "tishrei", 9, 30) || chanuka(h) || is(h, "shevat", 15) ||
      is(h, "adar", 14, 15) || is(h, "adar1", 14, 15) || is(h, "iyar", 14) || is(h, "iyar", 18) || is(h, "iyar", 28) || independence(h) || is(h, "sivan", 1, 12) ||
      fast(h) === "av9" || is(h, "av", 15) || is(h, "elul", 29);
  }
  const roshChodesh = h => h.d === 30 || h.d === 1 && h.m !== "tishrei";

  /* sunset, to within a few minutes: Jerusalem on Israel time, elsewhere a middle latitude */
  function sunset(d) {
    const off = -d.getTimezoneOffset(), israel = off === 120 || off === 180, lat = (israel ? 31.8 : 40) * Math.PI / 180, lon = israel ? 35.2 : off / 4;
    const day = Math.floor((Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) - Date.UTC(d.getFullYear(), 0, 0)) / 864e5);
    const dec = 23.44 * Math.PI / 180 * Math.sin(2 * Math.PI * (284 + day) / 365), b = 2 * Math.PI * (day - 81) / 364;
    const eot = 9.87 * Math.sin(2 * b) - 7.53 * Math.cos(b) - 1.5 * Math.sin(b);
    const cos = (Math.sin(-0.833 * Math.PI / 180) - Math.sin(lat) * Math.sin(dec)) / (Math.cos(lat) * Math.cos(dec));
    return 720 - 4 * lon - eot + 4 * Math.acos(Math.max(-1, Math.min(1, cos))) * 180 / Math.PI + off;   // minutes after midnight
  }
  const minutes = d => d.getHours() * 60 + d.getMinutes();

  /* which Hebrew day a prayer or a meal belongs to */
  function dayOf(kind, d) {
    const n = dayNumber(d), t = minutes(d);
    if (kind === "arvit" || kind === "bed") return hebrew(t < 300 ? n : n + 1);
    if (kind === "meal") return hebrew(t >= sunset(d) ? n + 1 : n);
    return hebrew(n);
  }
  function rain(h, kind) {                       // from Musaf of Shmini Atzeret to Musaf of the first day of Pesach
    if (h.m === "tishrei") return h.d > 22 || h.d === 22 && kind !== "arvit";
    if (h.m === "nisan") return h.d < 15 || h.d === 15 && kind === "arvit";
    return ["heshvan", "kislev", "tevet", "shevat", "adar1", "adar"].includes(h.m);
  }
  function askRain(h, abroad) {                  // Israel from the 7th of Heshvan; abroad from the evening of 4 December, or 5 December before a leap year
    if (h.m === "nisan") return h.d < 15;
    if (!["heshvan", "kislev", "tevet", "shevat", "adar1", "adar"].includes(h.m)) return false;
    if (!abroad) return h.m !== "heshvan" || h.d >= 7;
    const g = new Date((h.n - 719163) * 864e5), y = g.getUTCFullYear(), mo = g.getUTCMonth();
    if (mo < 7) return true;
    const next = y + 1, lp = next % 4 === 0 && (next % 100 !== 0 || next % 400 === 0);
    return h.n >= Math.floor(Date.UTC(y, 11, lp ? 6 : 5) / 864e5) + 719163;
  }
  /* kind: morning, shacharit, mincha, arvit, bed, meal. Answers the set of flags that the texts ask about */
  function flags(kind, d, abroad) {
    const h = dayOf(kind, d), f = new Set(), on = (k, v) => { if (v) f.add(k); };
    const fest = festival(h, abroad), yt = yomTov(h, abroad), rc = roshChodesh(h), fs = fast(h);
    on("rc", rc); on("chanuka", chanuka(h)); on("purim", is(h, "adar", 14)); on("ayt", is(h, "tishrei", 1, 10));
    if (kind === "meal") {
      on("shab", h.dow === 6); on("ytD", yt && fest !== "yk"); on("pesachD", fest === "pesach"); on("sukkotD", fest === "sukkot"); on("shavuot", fest === "shavuot"); on("rh", fest === "rh"); on("shmini", fest === "shmini");
      const feast = fest && fest !== "yk";
      on("yaaleM", rc || feast); on("moed", feast && fest !== "rh"); on("festive", festive(h) && fs !== "av9");
      on("migdol", h.dow === 6 || yt); on("migdolE", h.dow === 6 || feast || rc || is(h, "adar", 14) || h.dow === 0 && minutes(d) >= sunset(d));
      return { h, f };
    }
    if (kind === "morning") { on("morn", d.getHours() < 16); on("av9", fs === "av9"); return { h, f }; }
    if (kind === "bed") {                        // no confession on a night whose day has no tachanun, and after Shabbat, a festival or Rosh Chodesh only from midnight
      const was = hebrew(h.n - 1);
      on("notach", festive(h) || yt); on("aftr", h.dow === 0 || yomTov(was, abroad) || roshChodesh(was)); on("d" + h.dow, true);
      on("seder", is(h, "nisan", 15) || abroad && is(h, "nisan", 16));
      return { h, f };
    }
    const rainNow = rain(h, kind); on("geshem", rainNow); on("tal", !rainNow && !abroad); on("matar", askRain(h, abroad));
    on("pesach", fest === "pesach" && !yt); on("sukkot", fest === "sukkot" && !yt); on("yaale", rc || (fest === "pesach" || fest === "sukkot") && !yt);
    on("av9", fs === "av9");
    if (kind === "arvit") {
      const before = hebrew(h.n - 1), sat = h.dow === 0;
      on("motz", sat || yomTov(before, abroad) && !yt);
      let soon = false; for (let i = 0; i < 6; i++) soon = soon || yomTov(hebrew(h.n + i), abroad);
      on("motzs", sat && !soon);
    } else {
      if (kind === "shacharit") { on("morn", true); on("hoshana", is(h, "tishrei", 21)); on("notoda", is(h, "nisan", 14) || is(h, "tishrei", 9)); }
      on("fast", !!fs); on("fast3", ["gedalia", "tevet", "tamuz"].includes(fs)); on("friday", h.dow === 5);
      if (kind === "shacharit") {                // the morning has no "eve of" rule, so Friday and the eve of most days keep tachanun
        const yk = is(h, "tishrei", 9), w = h.dow;
        on("notach", festive(h)); on("nolam", f.has("notoda") || is(h, "adar", 14, 15) || is(h, "adar1", 14, 15));
        on("avinu", fs && fs !== "av9" || is(h, "tishrei", 3, 10) && w !== 6 && (!yk || w === 5));      // on the eve of Yom Kippur only when it falls on Shabbat (Rema 604:2)
        on("d" + w, true); on("monthu", w === 1 || w === 4); on("elul", h.m === "elul" || is(h, "av", 30) || is(h, "tishrei", 1, 21));
        on("ps83", fs === "gedalia" || fs === "tevet"); on("ps85", is(h, "tishrei", 11)); on("esther", fs === "esther"); on("tamuz17", fs === "tamuz");
        return { h, f };
      }
      const next = hebrew(h.n + 1), eve = is(next, "elul", 29) || is(next, "tishrei", 9);
      const no = festive(h) || h.dow === 5 || festive(next) && !eve;
      on("notach", no); on("avinu", !no && (f.has("ayt") || !!fs));
    }
    return { h, f };
  }
  const test = (rule, f) => !rule || rule.split("|").some(p => p.split("&").every(t => t[0] === "!" ? !f.has(t.slice(1)) : f.has(t)));
  return { hebrew, dayNumber, name, letters, flags, test, sunset, minutes, dayOf, yomTov, festival, festive, fast, chanuka, roshChodesh };
})();
if (typeof module !== "undefined") module.exports = CAL;
