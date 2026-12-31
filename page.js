// Runs in every page and frame, before it is drawn: dark at once, and light again where the reader said so or where the page is dark by itself.
// The engine (engine/, Dark Reader's own, MIT) turns the colours. The engine lays a wrapper over sendMessage that gives no promise back, so the answers here come by a callback.
(() => {
  const root = document.documentElement;
  if (!root || !(document instanceof HTMLDocument)) return;
  const top = window === window.top;
  let light = false; // the reader's word for this site
  let host = top ? location.hostname : null; // a frame goes by the site of its tab

  /** Whether the page says of itself that it stands in dark: by its one scheme, or by the word that themes put at the root. */
  const darkByItself = () => {
    const said = document.querySelector('meta[name="color-scheme"]')?.content.trim().toLowerCase();
    if (said === "dark" || said === "only dark" || said === "dark only") return true;
    return [root, document.body].some((e) => e && [e.className, e.dataset.theme, e.dataset.colorScheme, e.dataset.colorMode, e.dataset.bsTheme, e.dataset.look, e.getAttribute("theme")]
      .some((said) => {
        const words = typeof said === "string" ? said.toLowerCase().split(/\s+/) : [];
        return words.some((w) => /^((theme|mode|is|scheme|color-scheme|colorscheme)[_-]{1,2})?dark([_-]?(mode|theme|scheme))?$/.test(w)) && !words.some((w) => /^(light|auto|system)$/.test(w)); // «light dark» can be either
      }));
  };
  let measured = false, turns = 0, seen = -1; // measured: dark by its own colours, though it does not say so (measure.js)
  const draw = () => {
    const dark = !light && !darkByItself() && !measured;
    if (dark !== DarkReader.isEnabled()) dark ? DarkReader.enable({ brightness: 100, contrast: 95, sepia: 0 }) : DarkReader.disable();
  };
  const measure = () => {
    if (light || document.hidden || darkByItself()) return;
    const turned = DarkReader.isEnabled(), size = document.getElementsByTagName("*").length;
    if (turned && (turns > 1 || Math.abs(size - seen) <= seen * 0.1)) return; // looked at already, and little has come since; or it goes to and fro, and stays turned
    if (turned) seen = size;
    const now = standsInDark(turned);
    if (now !== measured) { measured = now; if (now) turns++; draw(); }
  };
  const heard = (sites) => { const was = light; light = Boolean(host && sites?.[host]); draw(); if (was && !light) setTimeout(measure, 300); if (top) chrome.runtime.sendMessage({ light }, () => void chrome.runtime.lastError); };
  const read = () => chrome.storage.local.get("sites", ({ sites }) => heard(sites));

  // A sheet or a picture of another site is not readable from a page; the background fetches it without the reader's cookies.
  DarkReader.setFetchMethod((url) => new Promise((give, refuse) => chrome.runtime.sendMessage({ fetch: url }, (a) => {
    if (chrome.runtime.lastError || !a?.type) return refuse(new Error("not fetched"));
    give(new Response(Uint8Array.from(atob(a.body), (c) => c.charCodeAt(0)), { headers: { "content-type": a.type } }));
  })));

  draw();
  if (top) read(); else chrome.runtime.sendMessage({ host: true }, (a) => { void chrome.runtime.lastError; host = a?.host ?? location.hostname; read(); });
  if (top) chrome.runtime.onMessage.addListener((m, from, answer) => { if (m?.here && answer) answer(true); }); // the button asks whether this tab hears it
  chrome.storage.onChanged.addListener((change) => change.sites && heard(change.sites.newValue));
  document.addEventListener("DOMContentLoaded", () => {
    draw();
    // Measured once the page stands, and again as it grows. A page that was left as it is and shows light after all is turned at once.
    let due = 0; const soon = () => { if (measured) due ||= setTimeout(() => { due = 0; measure(); }, 300); };
    new MutationObserver(soon).observe(root, { childList: true, subtree: true });
    addEventListener("scroll", soon, { passive: true, capture: true });
    const idle = () => requestIdleCallback(measure, { timeout: 1000 }), look = () => [300, 2000, 6000].forEach((ms) => setTimeout(idle, ms));
    document.readyState === "complete" ? look() : addEventListener("load", look, { once: true });
    document.addEventListener("visibilitychange", () => { if (!document.hidden) idle(); });
    const watch = new MutationObserver(() => { draw(); soon(); }), what = { attributes: true, attributeFilter: ["class", "data-theme", "data-color-scheme", "data-color-mode", "data-bs-theme", "data-look", "theme"] };
    watch.observe(root, what); if (document.body) watch.observe(document.body, what);
  }, { once: true });
})();
