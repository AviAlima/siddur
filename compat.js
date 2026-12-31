/* Support for older iPhones and Androids. Each part checks what the browser can do, and does nothing on a new one. */
const COMPAT = (() => {
  const root = document.documentElement;

  /* space between items in a row: iPhone before 14.5, Chrome before 84 */
  const row = document.createElement("div");
  row.style.cssText = "display:flex;flex-direction:column;row-gap:1px;position:absolute;visibility:hidden";
  row.appendChild(document.createElement("div")); row.appendChild(document.createElement("div"));
  document.body.appendChild(row);
  if (row.scrollHeight !== 1) root.classList.add("nogap");
  document.body.removeChild(row);

  /* is a keyboard in use, or a finger or a mouse */
  document.addEventListener("keydown", e => { if (!e.metaKey && !e.ctrlKey && !e.altKey) root.classList.add("keys"); }, true);
  ["pointerdown", "mousedown", "touchstart"].forEach(n => document.addEventListener(n, () => root.classList.remove("keys"), { capture: true, passive: true }));

  /* focus without a jump of the page: iPhone before 15 */
  let keeps = false;
  document.createElement("div").focus({ get preventScroll() { keeps = true; return true; } });
  if (!keeps) {
    const focus = HTMLElement.prototype.focus;
    HTMLElement.prototype.focus = function (o) {
      if (!o || !o.preventScroll) return focus.call(this);
      const at = [], y = window.pageYOffset;
      for (let e = this.parentElement; e; e = e.parentElement) at.push([e, e.scrollLeft, e.scrollTop]);
      focus.call(this);
      at.forEach(([e, l, t]) => { if (e.scrollLeft !== l) e.scrollLeft = l; if (e.scrollTop !== t) e.scrollTop = t; });
      if (window.pageYOffset !== y) window.scrollTo(0, y);
    };
  }

  /* the bottom sheet: iPhone before 15.4 */
  const sheet = document.getElementById("sheet");
  if (!sheet.showModal) {
    const back = document.createElement("div");
    let before = null;
    back.className = "backdrop";
    sheet.setAttribute("role", "dialog"); sheet.setAttribute("aria-modal", "true"); sheet.tabIndex = -1;
    Object.defineProperty(sheet, "open", { get: () => sheet.hasAttribute("open") });
    sheet.showModal = () => {
      before = document.activeElement;
      sheet.parentNode.insertBefore(back, sheet);
      sheet.setAttribute("open", "");
      sheet.focus({ preventScroll: true });
    };
    sheet.close = () => {
      if (!sheet.open) return;
      sheet.removeAttribute("open");
      if (back.parentNode) back.parentNode.removeChild(back);
      if (before && before.isConnected) before.focus({ preventScroll: true });
    };
    back.addEventListener("click", () => sheet.close());
    addEventListener("keydown", e => { if (e.key === "Escape" && sheet.open) { e.stopImmediatePropagation(); sheet.close(); } });
  }

  /* where a right-to-left row starts to count: Chrome before 85 counts from the left end */
  const box = document.createElement("div");
  box.dir = "rtl"; box.style.cssText = "width:4px;height:4px;overflow:scroll;position:absolute;visibility:hidden";
  box.innerHTML = '<div style="width:20px;height:1px"></div>';
  document.body.appendChild(box);
  const fromLeft = box.scrollLeft > 0;
  document.body.removeChild(box);

  const smooth = "scrollBehavior" in root.style;            // iPhone before 15.4 moves at once
  const snaps = !!(window.CSS && CSS.supports && CSS.supports("scroll-snap-align", "start"));   // iPhone before 11, Chrome before 69: no
  const end = el => el.scrollWidth - el.clientWidth;
  return {
    /* how far a row has moved from its right side */
    moved: el => fromLeft ? end(el) - el.scrollLeft : Math.abs(el.scrollLeft),
    /* a swipe always ends on a whole screen, also where the browser does not do it by itself */
    settle(el, width) {
      if (snaps) return;
      let timer = 0, held = false;
      const wait = () => {
        clearTimeout(timer);
        if (!held) timer = setTimeout(() => {
          const w = width(), x = this.moved(el), to = Math.round(x / w) * w;
          if (el.isConnected && Math.abs(x - to) > 1) this.slideTo(el, to, "smooth");
        }, 160);
      };
      el.addEventListener("scroll", wait, { passive: true });
      el.addEventListener("touchstart", () => { held = true; clearTimeout(timer); }, { passive: true });
      ["touchend", "touchcancel"].forEach(n => el.addEventListener(n, () => { held = false; wait(); }, { passive: true }));
    },
    slideTo(el, x, behavior) {
      const left = fromLeft ? end(el) - x : -x;
      if (smooth && el.scrollTo) el.scrollTo({ left, behavior }); else el.scrollLeft = left;
    },
    dropTo(el, top, behavior) {
      if (smooth && el.scrollTo) el.scrollTo({ top, behavior }); else el.scrollTop = top;
    },
    /* the keyboard focus inside a box */
    keyFocus: el => root.classList.contains("keys") ? el.querySelector(":focus") : null
  };
})();
