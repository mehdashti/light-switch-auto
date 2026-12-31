// walk_own_dark.cjs <playwright> <browser> <extension's folder> <profile, made anew> <light|dark: what the system asks for> [site,site …]: pages that are dark by their own colours without saying so are left («own»), all others are turned. With sites it only tells what became of each and lays a picture of it beside the profile.
const [,, pwp, exe, ext, dir, scheme, sites] = process.argv, pw = require(pwp), http = require('http'), fs = require('fs'); fs.rmSync(dir, { recursive: true, force: true });
const T = (css, body) => `<!doctype html><title>t</title><style>body{margin:0}${css}</style>${body}`, P = '<p>words of it</p>'.repeat(60);
const PG = {
 dark: ['own', T('body{background:#1f1f1f;color:#eee}', P)], light: ['turned', T('body{background:#fff}', P)],
 app: ['own', T('body{background:#fff}#a{position:fixed;inset:0;background:#111;color:#ddd}', `<div id=a>${P}</div>`)],
 frame: ['turned', T('body{background:#1f1f1f;color:#eee}#c{margin:60px 200px;background:#fff;color:#111;height:500px}', `<div id=c>${P}</div>`)],
 hero: ['turned', T('.h{height:100vh;background:#101010;color:#fff}.w{height:1500px;background:#fff}', '<div class=h>hero</div><div class=w>white</div>')],
 hero2: ['turned', T('body{background:#fff}.h{height:100vh;background:#101010;color:#fff}', `<div class=h>hero</div>${P}`)],
 slow: ['turned', T('*{transition:all .4s}body{background:#fff}', `<div style="background:#fafafa">${P}</div>`)], slowdark: ['own', T('*{transition:all .4s}body{background:#222;color:#eee}', P)],
 splash: ['turned', T('body{background:#111;color:#eee}', `<div id=s>${P}</div><script>setTimeout(()=>{document.body.style.background="#fff";s.innerHTML="<b>now white</b>".repeat(400)},2500)</script>`)],
 adoptlight: ['turned', T('', `${P}<script>const c=new CSSStyleSheet();c.replaceSync("body{background:#fdfdfd}");document.adoptedStyleSheets=[c]</script>`)],
 adoptdark: ['own', T('', `${P}<script>const c=new CSSStyleSheet();c.replaceSync("body{background:#1a1a2a;color:#eee}");document.adoptedStyleSheets=[c]</script>`)],
 shadowlight: ['turned', T('body{background:#111;color:#eee}', `<x-a></x-a><script>customElements.define("x-a",class extends HTMLElement{constructor(){super();this.attachShadow({mode:"open"}).innerHTML="<style>div{transition:all .4s;background:#fff;height:900px}</style><div>x</div>"}})</script>`)],
 oklch: ['own', T('body{background:oklch(0.2 0.02 260);color:oklch(0.95 0 0)}', P)], inline: ['own', `<!doctype html><title>t</title><body style="margin:0;background:#202124;color:#eee">${P}`],
 media: [scheme === 'dark' ? 'own' : 'turned', T('body{background:#fff}@media(prefers-color-scheme:dark){body{background:#121212;color:#eee}}', P)],
 picture: ['own', T('body{background:#222 url(data:image/gif;base64,R0lGODlhAQABAIAAAP///wAAACwAAAAAAQABAAACAkQBADs=)}', P)],
 smallwhite: ['own', T('body{background:#1f1f1f;color:#eee}#w{position:fixed;right:20px;bottom:20px;width:150px;height:60px;background:#fff}', `${P}<div id=w></div>`)] };
(async () => {
  const srv = http.createServer((q, r) => { r.setHeader('content-type', 'text/html'); r.end((PG[q.url.slice(1)] ?? [0, 'no'])[1]); }).listen(0, '127.0.0.1'); await new Promise(r => srv.once('listening', r));
  const c = await pw.chromium.launchPersistentContext(dir, { executablePath: exe, headless: false, colorScheme: scheme, viewport: { width: 1280, height: 800 }, ignoreDefaultArgs: ['--disable-extensions'], args: ['--headless=new', '--disable-gpu', '--no-first-run', `--disable-extensions-except=${ext}`, `--load-extension=${ext}`, '--disable-features=DisableLoadExtensionCommandLineSwitch'] });
  if (!c.serviceWorkers()[0]) await c.waitForEvent('serviceworker', { timeout: 15000 });
  const state = (g) => g.evaluate(() => [document.querySelectorAll('.darkreader').length, getComputedStyle(document.body).backgroundColor]);
  const names = sites ? sites.split(',') : Object.keys(PG); let bad = 0;
  const one = async (n) => { const g = await c.newPage(); await g.goto(sites ? 'https://' + n : `http://127.0.0.1:${srv.address().port}/${n}`, { timeout: 15000, waitUntil: 'load' }).catch((e) => console.log(n, String(e).slice(0, 70))); await g.waitForTimeout(4000);
    const [k, bg] = await state(g).catch(() => ['?', '?']), got = k ? 'turned' : 'own', ok = sites || got === PG[n][0]; if (!ok) bad++; console.log(sites ? '      ' : ok ? 'HELD  ' : 'FAILED', n.padEnd(26), got.padEnd(6), bg);
    if (sites) await g.screenshot({ path: `${dir}/../shot_${scheme}_${n.replace(/\W+/g, '_')}.png`, timeout: 8000 }).catch(() => {}); await g.close(); };
  const todo = [...names]; await Promise.all(Array.from({ length: sites ? 3 : 6 }, async () => { while (todo.length) await one(todo.shift()); })); console.log('failed:', bad, 'of', names.length);
  await c.close(); srv.close();
})().catch(e => { console.log('FAILED', String(e).slice(0, 400)); process.exit(1); });
