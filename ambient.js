/* The living background of the home page: light on the water, dust in the sun, stars. It is still when the device asks for less motion. */
const AMBIENT = (() => {
  /* places in each photo, as parts of its width and height */
  const SPOTS = {
    sunset: { size: [1200, 794], pos: [.3, .5], water: { x: .31, y: .5, to: .76, near: .05, far: .3, n: 110 }, color: "255,214,140" },
    deadsea: { size: [1305, 859], pos: [.66, .5], water: { x: .42, y: .45, to: .66, near: .07, far: .1, n: 46 }, dust: 34, color: "255,226,160" },
    night: { size: [610, 500], pos: [.5, 0], stars: { to: .2, n: 70 }, color: "255,244,214" }
  };
  const part = d => {                                      // the part of the day, for the color of the page
    const t = CAL.minutes(d), s = CAL.sunset(d);
    return t < 270 || t > s + 40 ? "night" : t > s - 80 ? "evening" : t < 660 ? "morning" : "noon";
  };
  function start(canvas, name, still) {
    const S = SPOTS[name], g = canvas && canvas.getContext("2d");
    if (!S || !g) return;
    let seed = 11, w = 0, h = 0, last = 0;
    const rnd = () => (seed = seed * 16807 % 2147483647) / 2147483647, list = (n, f) => Array.from({ length: n || 0 }, f);
    const waves = list(S.water && S.water.n, () => ({ y: Math.pow(rnd(), 1.3), x: (rnd() + rnd() + rnd()) / 1.5 - 1, w: rnd(), s: .5 + rnd() * 1.3, f: rnd() * 6.3 }));
    const dust = list(S.dust, () => ({ x: rnd(), y: rnd(), r: .8 + rnd() * 2, v: .006 + rnd() * .014, f: rnd() * 6.3 }));
    const stars = list(S.stars && S.stars.n, () => ({ x: rnd(), y: rnd(), r: .5 + rnd() * rnd() * 1.5, s: .4 + rnd() * 1.4, f: rnd() * 6.3 }));
    function draw(t) {
      const cw = canvas.clientWidth, ch = canvas.clientHeight, dpr = Math.min(1.5, window.devicePixelRatio || 1);
      if (!cw || !ch) return;
      if (cw !== w || ch !== h) { w = cw; h = ch; canvas.width = w * dpr; canvas.height = h * dpr; }
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, w, h);
      const k = Math.max(w / S.size[0], h / S.size[1]), iw = S.size[0] * k, ih = S.size[1] * k, ox = (w - iw) * S.pos[0], oy = (h - ih) * S.pos[1];
      const W = S.water;
      if (W) for (const o of waves) {
        const a = Math.pow(Math.max(0, Math.sin(t * o.s + o.f)), 2) * .7, wide = W.near + (W.far - W.near) * o.y;
        const len = (.008 + .034 * o.y) * (.4 + o.w) * iw, x = ox + (W.x + o.x * wide) * iw, y = oy + (W.y + (W.to - W.y) * o.y) * ih;
        g.fillStyle = `rgba(${S.color},${(a * (1 - o.y * .45)).toFixed(3)})`;
        g.beginPath(); g.ellipse(x, y, len / 2, .7 + 1.3 * o.y, 0, 0, 6.3); g.fill();
      }
      for (const o of dust) {
        const x = (o.x + Math.sin(t * .25 + o.f) * .02) * w, y = (((o.y - t * o.v) % 1 + 1) % 1) * h, a = .2 + .25 * Math.sin(t * .9 + o.f);
        if (a <= 0) continue;
        const l = g.createRadialGradient(x, y, 0, x, y, o.r * 3);
        l.addColorStop(0, `rgba(${S.color},${(a * 1.7).toFixed(3)})`); l.addColorStop(1, `rgba(${S.color},0)`);
        g.fillStyle = l; g.fillRect(x - o.r * 3, y - o.r * 3, o.r * 6, o.r * 6);
      }
      for (const o of stars) {
        g.fillStyle = `rgba(${S.color},${(.5 + .4 * Math.sin(t * o.s + o.f)).toFixed(3)})`;
        g.beginPath(); g.arc(o.x * w, oy + o.y * S.stars.to * ih, o.r, 0, 6.3); g.fill();
      }
    }
    if (still) { draw(2); addEventListener("resize", function again() { if (canvas.isConnected) draw(2); else removeEventListener("resize", again); }); return; }
    const loop = ms => {
      if (!canvas.isConnected) return;                     // the page has moved on
      requestAnimationFrame(loop);
      if (ms - last < 32 || canvas.getBoundingClientRect().bottom < 0) return;
      last = ms; draw(ms / 1000);
    };
    draw(performance.now() / 1000); requestAnimationFrame(loop);
  }
  return { part, start };
})();
