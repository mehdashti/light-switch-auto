// The button, and what a page may not fetch by itself. It keeps one list, on this computer alone: the sites that the reader wants in light.
const icons = (light) => ({ 16: `icons/${light ? "light" : "dark"}-16.png`, 32: `icons/${light ? "light" : "dark"}-32.png` });
const hostOf = (url) => { try { const u = new URL(url); return /^(https?|file):$/.test(u.protocol) ? u.hostname : null; } catch { return null; } };

chrome.action.onClicked.addListener(async (tab) => {
  const host = hostOf(tab.url ?? "");
  if (!host) return; // a page of the browser's own
  // A tab that was open before this extension came, or came anew, has no script of ours that lives: it is loaded again and so gets one, and nothing is turned.
  if (!await chrome.tabs.sendMessage(tab.id, { here: true }, { frameId: 0 }).catch(() => false)) return chrome.tabs.reload(tab.id);
  const { sites = {} } = await chrome.storage.local.get("sites");
  if (sites[host]) delete sites[host]; else sites[host] = true;
  await chrome.storage.local.set({ sites }); // every open page of that site hears it and turns by itself
});

const MOST = 5 * 2 ** 20;
/** A sheet or a picture and nothing else, without cookies, so that no page learns through us what it could not have asked for itself. */
async function fetched(url) {
  if (!/^https?:/.test(url)) return null;
  const r = await fetch(url, { credentials: "omit", referrerPolicy: "no-referrer", cache: "force-cache", signal: AbortSignal.timeout(15000) });
  const type = r.headers.get("content-type") ?? "";
  if (!r.ok || !/^(text\/css|image\/)/i.test(type) || Number(r.headers.get("content-length") ?? 0) > MOST) return null;
  const bytes = new Uint8Array(await r.arrayBuffer());
  if (bytes.length > MOST) return null;
  let body = "";
  for (let i = 0; i < bytes.length; i += 32768) body += String.fromCharCode(...bytes.subarray(i, i + 32768));
  return { type, body: btoa(body) };
}

chrome.runtime.onMessage.addListener((m, from, answer) => {
  if (from.id !== chrome.runtime.id || !from.tab) return false;
  if (typeof m.fetch === "string") { fetched(m.fetch).then(answer, () => answer(null)); return true; }
  if (m.host) { answer({ host: hostOf(from.tab.url ?? "") }); return false; }
  if (typeof m.light === "boolean") {
    const tabId = from.tab.id, gone = () => {}; // the tab may have closed
    chrome.action.setIcon({ tabId, path: icons(m.light) }).catch(gone);
    chrome.action.setTitle({ tabId, title: m.light ? "Dark again on this site" : "Show this site in light" }).catch(gone);
  }
  return false;
});
