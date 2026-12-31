// Small dark drawings on nothing (a logo, an icon) that stand in the page as <img>: the engine leaves every <img> as it is, and on a ground turned dark they are lost.
// Each is looked at once; a photograph, a drawing with light in it, one that fills its box or one that stands on a light ground is left alone. page.js says when the page is turned.

/** A sheet or a picture of another site is not readable from a page; the background fetches it without the reader's cookies. The engine asks by this too. */
const fetchFor = (url) => new Promise((give, refuse) => chrome.runtime.sendMessage({ fetch: url }, (a) => {
  if (chrome.runtime.lastError || !a?.type) return refuse(new Error("not fetched"));
  give(new Response(Uint8Array.from(atob(a.body), (c) => c.charCodeAt(0)), { headers: { "content-type": a.type } }));
}));

const lostIcons = (() => {
  const MARK = "data-light-switch-icon", SIDE = 48, MOST = 200, looked = new Map(); // address → promise of whether it is dark on nothing
  let on = false;

  const picture = (src) => new Promise((give, refuse) => { const i = new Image(); i.onload = () => give(i); i.onerror = refuse; i.src = src; });
  const read = (blob) => new Promise((give) => { const r = new FileReader(); r.onloadend = () => give(r.result); r.readAsDataURL(blob); });
  const pixels = (image) => {
    const canvas = document.createElement("canvas"); canvas.width = canvas.height = SIDE;
    const c = canvas.getContext("2d", { willReadFrequently: true }); c.drawImage(image, 0, 0, SIDE, SIDE);
    return c.getImageData(0, 0, SIDE, SIDE).data; // throws where the picture is of another site
  };
  const darkOnNothing = (d) => {
    let drawn = 0, dark = 0;
    for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 25) { drawn++; if ((0.2126 * d[i] + 0.7152 * d[i + 1] + 0.0722 * d[i + 2]) / 255 < 0.35) dark++; }
    return drawn > 0 && drawn < SIDE * SIDE * 0.7 && dark > drawn * 0.85;
  };
  const look = async (img, src) => {
    try { return darkOnNothing(pixels(img)); } catch { /* of another site */ }
    try { return darkOnNothing(pixels(await picture(await read(await (await fetchFor(src)).blob())))); } catch { return false; }
  };

  const mend = async (img) => {
    const src = img.currentSrc || img.src;
    if (!on || !img.naturalWidth || /^[^?#]*\.jpe?g([?#]|$)/i.test(src)) return;
    const box = img.getBoundingClientRect(), wide = box.width || img.naturalWidth, high = box.height || img.naturalHeight;
    if (wide < 8 || high < 8 || wide > 400 || high > 200) return;
    if (!looked.has(src)) { if (looked.size >= MOST) return; looked.set(src, look(img, src)); }
    const lost = await looked.get(src);
    if (!on || (img.currentSrc || img.src) !== src) return;
    img.removeAttribute(MARK);
    if (lost && getComputedStyle(img).filter === "none" && img.parentElement && ownColours.ground(img.parentElement) < 0.4) img.setAttribute(MARK, "");
  };
  const soon = (img) => requestIdleCallback(() => mend(img), { timeout: 1000 });
  document.addEventListener("load", (e) => { if (on && e.target instanceof HTMLImageElement) { e.target.removeAttribute(MARK); soon(e.target); } }, true);

  const all = () => { for (const img of document.images) if (img.complete) soon(img); };
  addEventListener("load", () => { if (on) all(); }, { once: true }); // the grounds stand by now

  return (turned) => {
    if (on === turned) return;
    on = turned;
    if (!on) { for (const img of document.querySelectorAll(`img[${MARK}]`)) img.removeAttribute(MARK); return; } // the sheet goes with the engine's
    const sheet = document.createElement("style"); sheet.className = "darkreader"; sheet.textContent = `img[${MARK}]{filter:invert(1) hue-rotate(180deg) contrast(.9)!important}`;
    (document.head ?? document.documentElement).append(sheet);
    all();
  };
})();
