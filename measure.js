// Whether a page is dark by its own colours, though it does not say so: page.js asks, and leaves such a page as it is.
// The engine's sheets are off while it is measured, within one step of the program, so nothing of that is ever drawn. In doubt the answer is no, and the page is turned.
const ownColours = (() => {
  const root = document.documentElement, top = window === window.top, ACROSS = 8, DOWN = 6;

  /** [how light, 0 to 1; how opaque, 0 to 1] of a colour as the browser gives it back. */
  const lightness = (css) => {
    const n = (css.replace(/^color\([\w-]+/, "").match(/-?[\d.]+(e-?\d+)?/g) ?? []).map(Number), alpha = n[3] ?? 1;
    if (n.length < 3) return [1, 0];
    if (/^ok(lab|lch)/.test(css)) return [n[0], alpha];
    if (/^(lab|lch)/.test(css)) return [n[0] / 100, alpha];
    const l = 0.2126 * n[0] + 0.7152 * n[1] + 0.0722 * n[2];
    return [css.startsWith("rgb") ? l / 255 : l, alpha];
  };

  /** How light the ground is that an element stands on; null where a picture is, or nothing can be told. */
  const ground = (element) => {
    if (/^(img|picture|video|canvas|iframe|embed|object|svg)$/i.test(element.tagName) || element.ownerSVGElement) return null;
    let sum = 0, left = 1;
    for (let e = element; e; e = e.parentElement ?? e.getRootNode().host) {
      const style = getComputedStyle(e), [l, alpha] = lightness(style.backgroundColor);
      sum += left * alpha * l; left *= 1 - alpha;
      if (left < 0.05) return sum / (1 - left);
      if (style.backgroundImage !== "none") return null;
    }
    if (!top) return 1 - lightness(getComputedStyle(element).color)[0]; // a frame with no ground of its own stands on another page's: its letters tell
    const scheme = getComputedStyle(root).colorScheme, dark = /dark/.test(scheme) && (!/light/.test(scheme) || matchMedia("(prefers-color-scheme: dark)").matches);
    return sum + left * (dark ? 0 : 1); // the browser's own ground
  };

  const at = (x, y) => {
    let e = document.elementFromPoint(x, y);
    for (let inner; (inner = e?.shadowRoot?.elementFromPoint(x, y)) && inner !== e;) e = inner;
    return e;
  };

  /** The part in sight, by points of it: most of what can be told is dark, and next to nothing light. */
  const inSight = () => {
    let dark = 0, bright = 0;
    for (let i = 0; i < ACROSS; i++) for (let j = 0; j < DOWN; j++) {
      const e = at((i + 0.5) * innerWidth / ACROSS, (j + 0.5) * innerHeight / DOWN), g = e && ground(e);
      if (g != null) g < 0.4 ? dark++ : bright++;
      if (bright > 2) return false; // a dark frame about a light page is a light page
    }
    return dark >= 12;
  };

  /** What lies further down or up: a dark head is no dark page. */
  const outOfSight = () => {
    if (root.scrollHeight > innerHeight * 1.2 && !(ground(document.body) < 0.4)) return false;
    for (const e of document.body.querySelectorAll("*")) {
      const r = e.getBoundingClientRect();
      if (r.width < 200 || r.width * r.height < innerWidth * innerHeight * 0.05 || (r.top < innerHeight && r.bottom > 0)) continue;
      const [l, alpha] = lightness(getComputedStyle(e).backgroundColor);
      if (alpha > 0.5 && l > 0.6) return false;
    }
    return true;
  };

  /** Runs `look` with the engine's sheets off. A site may let its colours move slowly to a new value; such a move is ended at once, or the engine's colour would be read for the site's. */
  const withoutEngine = (look) => {
    const roots = [document], sheets = [], moves = () => roots.flatMap((r) => r.getAnimations());
    for (const r of roots) for (const e of r.querySelectorAll("*")) if (e.shadowRoot) roots.push(e.shadowRoot);
    for (const r of roots) {
      for (const e of r.querySelectorAll("style.darkreader")) if (e.sheet && !e.sheet.disabled) sheets.push(e.sheet);
      const adopted = r.adoptedStyleSheets ?? [];
      for (let i = 0; i < adopted.length; i++) if (!adopted[i].disabled && adopted[i].cssRules[0]?.selectorText?.startsWith("#__darkreader")) sheets.push(adopted[i]);
    }
    const before = new Set(moves()), settle = () => { for (const m of moves()) if (!before.has(m) && "transitionProperty" in m) m.cancel(); };
    try { for (const s of sheets) s.disabled = true; settle(); return look(); } finally { for (const s of sheets) s.disabled = false; settle(); }
  };

  /** `turned`: the engine is on, and is put aside to look. Without it the page is as its site made it, and a look at what is in sight is enough. */
  const areDark = (turned) => {
    if (!document.body || innerWidth * innerHeight < 20000) return false;
    return turned ? withoutEngine(() => inSight() && outOfSight()) : inSight();
  };
  return { areDark, ground };
})();
