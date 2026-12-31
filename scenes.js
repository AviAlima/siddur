/* Drawn scenes at the top of a prayer. Each one moves with the progress p, from 0 to 1. */
const SCENES = (() => {
  const clamp = v => Math.max(0, Math.min(1, v));
  const stars = [[30,30],[72,58],[118,22],[165,70],[205,34],[248,62],[292,20],[330,52],[372,30],[52,96],[140,104],[232,100],[318,92],[388,84]];
  const HILLS = `<path d="M0 196 50 176 96 188 150 164 212 184 268 160 330 182 378 166 420 180V260H0Z" fill="#5a7a92"/>
    <path d="M0 196 50 176 96 188 150 164 212 184 268 160 330 182 378 166 420 180V260H0Z" fill="#9ec3cf" data-day="1" opacity="0"/>
    <path d="M0 218C60 198 118 206 176 216S300 226 420 200V260H0Z" fill="#27455c"/><path d="M0 218C60 198 118 206 176 216S300 226 420 200V260H0Z" fill="#6fa58a" data-day="1" opacity="0"/>
    <path d="M0 242C90 222 200 238 270 240S380 232 420 226V260H0Z" fill="#12283a"/><path d="M0 242C90 222 200 238 270 240S380 232 420 226V260H0Z" fill="#3d7a5b" data-day="1" opacity="0"/>`;
  const SKY = `<defs>
      <linearGradient id="g1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0c1c30"/><stop offset="1" stop-color="#33506d"/></linearGradient>
      <linearGradient id="g2" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#23486a"/><stop offset=".6" stop-color="#c77f73"/><stop offset="1" stop-color="#ffb274"/></linearGradient>
      <linearGradient id="g3" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6aa5c8"/><stop offset=".55" stop-color="#ffd9a0"/><stop offset="1" stop-color="#ffc061"/></linearGradient>
      <linearGradient id="g4" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4fa9de"/><stop offset="1" stop-color="#d9f0fa"/></linearGradient>
      <radialGradient id="gl"><stop offset="0" stop-color="#fff3c4" stop-opacity=".95"/><stop offset=".4" stop-color="#ffd36b" stop-opacity=".45"/><stop offset="1" stop-color="#ffd36b" stop-opacity="0"/></radialGradient></defs>
    <rect width="420" height="260" fill="url(#g1)"/><rect data-l="2" width="420" height="260" fill="url(#g2)" opacity="0"/><rect data-l="3" width="420" height="260" fill="url(#g3)" opacity="0"/><rect data-l="4" width="420" height="260" fill="url(#g4)" opacity="0"/>`;
  const dots = `<g data-stars fill="#fff">${stars.map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${i % 3 ? 1.3 : 2}"/>`).join("")}</g>`;
  const SUN = '<g data-sun transform="translate(210 262)"><circle r="92" fill="url(#gl)"/><circle r="27" fill="#ffc647"/></g>';
  const BIRDS = '<g data-birds fill="none" stroke="#13263a" stroke-width="2.4" stroke-linecap="round" opacity="0"><path d="M96 92q8-9 15 0q7-9 15 0"/><path d="M130 72q6-7 12 0q6-7 12 0"/><path d="M302 84q7-8 14 0q7-8 14 0"/></g>';
  const ROOSTER = '<g data-rooster opacity="0" fill="#10202e" transform="translate(66 190)"><path d="M8 32C2 24-6 20-10 6-4 10 0 9 4 12 5 4 1 2 0-4 8 0 12 6 17 13 21 17 26 14 28 5 28-1 32-5 36-4L43 1 37 4C38 14 37 24 29 30 26 33 22 34 19 34L20 43H24V45H14V43H17L15 34Z"/><path d="M29-3C29-9 33-7 33-10 35-8 36-11 38-9 40-10 40-6 38-3Z" fill="#d8452f"/></g>';
  const SEA = `<rect y="188" width="420" height="72" fill="#1b4566"/><rect y="188" width="420" height="72" fill="#3f8fb5" data-day="1" opacity="0"/>
    <g data-glint fill="#ffd98a">${[[0,194,74],[0,204,56],[6,215,66],[-6,227,42],[4,240,54]].map(([dx, y, w], i) => `<rect x="${210 - w / 2 + dx}" y="${y}" width="${w}" height="3" rx="1.5" opacity="${(.85 - i * .12).toFixed(2)}"/>`).join("")}</g>
    <path d="M0 260V246C70 236 150 250 230 246S360 238 420 244V260Z" fill="#c9a878"/>`;
  const svg = inner => `<svg viewBox="0 0 420 260" preserveAspectRatio="xMidYMax slice" aria-hidden="true">${inner}</svg>`;
  function sky(root, day, y) {
    const q = s => root.querySelectorAll(s), set = (s, v) => q(s).forEach(e => e.setAttribute("opacity", clamp(v).toFixed(3)));
    set("[data-l='2']", day / .3); set("[data-l='3']", (day - .28) / .32); set("[data-l='4']", (day - .62) / .34);
    set("[data-stars]", 1 - day / .24); set("[data-day]", (day - .3) / .55);
    q("[data-sun]").forEach(e => e.setAttribute("transform", `translate(210 ${y.toFixed(1)})`));
    return set;
  }
  /* the moon with the real shape of the Hebrew day */
  function moon(day) {
    day = Math.max(2.6, Math.min(28.4, day));             // keep a thin crescent at both ends of the month
    const a = 2 * Math.PI * (day - 1) / 29.5, r = 26, k = Math.cos(a), wax = day <= 15;
    const lit = `M0 ${-r}A${r} ${r} 0 0 1 0 ${r}A${Math.max(.5, Math.abs(k) * r).toFixed(1)} ${r} 0 0 ${k > 0 ? 0 : 1} 0 ${-r}Z`;
    return `<g data-moon><circle r="70" fill="url(#ml)"/><circle r="${r}" fill="#33475f"/><path d="${lit}" fill="#fbf1d2"${wax ? "" : ' transform="scale(-1 1)"'}/></g>`;
  }
  return {
    sunrise: { html: () => svg(SKY + dots + SUN + BIRDS + HILLS + ROOSTER), paint(root, p, x) {
      const set = sky(root, p, 262 - 178 * p); set("[data-birds]", (p - .5) / .15); set("[data-rooster]", 1.4 - Math.abs(x - 4));
    } },
    sunset: { html: () => svg(SKY + dots + SUN + BIRDS + SEA), paint(root, p) {
      const day = 1 - p * .97, set = sky(root, day, 84 + 146 * p); set("[data-birds]", 1 - p / .5); set("[data-glint]", p < .8 ? .45 + p * .7 : 1.2 - (p - .8) * 4);
    } },
    night: { html: day => svg(`<defs><linearGradient id="n1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#071222"/><stop offset=".7" stop-color="#1c3454"/><stop offset="1" stop-color="#3d4a6b"/></linearGradient>
        <radialGradient id="ml"><stop offset=".3" stop-color="#fbf1d2" stop-opacity=".4"/><stop offset="1" stop-color="#fbf1d2" stop-opacity="0"/></radialGradient></defs>
      <rect width="420" height="260" fill="url(#n1)"/>
      <g fill="#fff">${stars.concat([[20,130],[96,140],[186,132],[270,136],[350,128],[404,120],[60,20],[276,44],[180,14],[352,74]]).map(([x, y], i) => `<circle data-st="${i}" cx="${x}" cy="${y}" r="${i % 4 ? 1.4 : 2.3}" opacity="0"/>`).join("")}</g>
      ${moon(day)}
      <path d="M0 214V196H26V190H34V196H60V178H66V172H74V178H80V172H88V178H94V196H140V202H176V188H182V182H190V188H196V182H204V188H210V202H262V196H300V174Q316 156 332 174V196H372V190H380V196H420V260H0Z" fill="#0c1b2c"/>
      <g fill="#ffcf73">${[[20,216],[46,226],[78,204],[112,222],[150,216],[193,212],[232,224],[270,214],[316,200],[352,220],[392,212]].map(([x, y], i) => `<rect data-win="${i}" x="${x}" y="${y}" width="6" height="9" rx="3" opacity=".15"/>`).join("")}</g>`),
      paint(root, p) {
        root.querySelectorAll("[data-st]").forEach((e, i) => e.setAttribute("opacity", clamp((p * 1.15 + .22) * 24 - i).toFixed(2)));
        root.querySelectorAll("[data-win]").forEach((e, i) => e.setAttribute("opacity", (.2 + .8 * clamp(p * 13 - i)).toFixed(2)));
        const m = root.querySelector("[data-moon]"); const side = Math.max(30, Math.min(120, 130 * root.clientWidth / (root.clientHeight || 1) - 30));   // stay in sight in a tall panel
        if (m) m.setAttribute("transform", `translate(${(210 + side * (1 - p)).toFixed(1)} ${(150 - 78 * p).toFixed(1)})`);
      } },
    /* two small drawings for the short blessings */
    drops: (v = "0 0 200 150") => `<svg viewBox="${v}" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="d1" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7cc4de"/><stop offset="1" stop-color="#1f5f86"/></linearGradient></defs><rect x="-60" y="-60" width="320" height="260" fill="url(#d1)"/>
      <g fill="none" stroke="#fff" stroke-opacity=".5" stroke-width="2"><ellipse cx="64" cy="66" rx="16" ry="5"/><ellipse cx="64" cy="66" rx="34" ry="11" stroke-opacity=".32"/><ellipse cx="64" cy="66" rx="56" ry="18" stroke-opacity=".18"/></g><path d="M64 14C58 28 54 33 54 40a10 10 0 0 0 20 0C74 33 70 28 64 14Z" fill="#fff" fill-opacity=".92"/><path d="M96 4C93 11 91 14 91 17a5 5 0 0 0 10 0C101 14 99 11 96 4Z" fill="#fff" fill-opacity=".7"/></svg>`,
    glass: (v = "0 0 200 150") => `<svg viewBox="${v}" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><defs><linearGradient id="k1" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f3b26a"/><stop offset="1" stop-color="#a4553f"/></linearGradient></defs><rect x="-60" y="-60" width="320" height="260" fill="url(#k1)"/>
      <path d="M38 16H82L77 76Q76 82 70 82H50Q44 82 43 76Z" fill="#fff" fill-opacity=".34"/><path d="M40.5 40H79.5L77 74Q76 80 70 80H50Q44 80 43 74Z" fill="#dff3fb" fill-opacity=".85"/><circle cx="112" cy="62" r="20" fill="#d5402f"/><path d="M112 44q2-10 10-12" stroke="#4d3a1c" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M114 40q10-10 18 0q-9 7-18 0Z" fill="#7aa648"/></svg>`
  };
})();
