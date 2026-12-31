#!/usr/bin/env python3
"""make.py [<darkreader-*.tgz of npm>; without it the one in vendor/]: lays the engine into this folder and packs the add-on for Firefox into dist/.

The engine is Dark Reader's own (MIT). Six places of it are turned, each because an extension is not the page that the npm package is made for:
  1. it lays a script into the page to hear of what the page's own programs change; Chrome refuses that to an extension. The same function stands in engine/in_page.js
     instead, which the manifest runs in the page's own world, and the engine calls it by an event;
  2. and 3. a rule that is to be built again before it was built once is left alone: it is built with the newest colours in any case;
  4. and 5. a page's own list of sheets is copied before it is searched: Firefox lets no list of a page call a function of an extension;
  6. a sheet that may not be fetched is passed over in silence: it stays as it is, which is no error to show to anybody.
A place that is not found word for word once stops the work, so that a newer engine is looked at and not turned blindly."""
import json, pathlib, re, sys, tarfile, zipfile
HERE = pathlib.Path(__file__).resolve().parent
t = tarfile.open(sys.argv[1] if len(sys.argv) > 1 else next((HERE / "vendor").glob("darkreader-*.tgz"))); read = lambda n: t.extractfile("package/" + n).read().decode("utf-8").replace("\r\n", "\n")
s, version = read("darkreader.js"), json.loads(read("package.json"))["version"]
def turn(old, new):
    global s
    if s.count(old) != 1: sys.exit("not found once in darkreader %s: %s" % (version, old[:90]))
    s = s.replace(old, new)
a = s.index("    function injectProxy(\n"); b = s.index("\n    }\n", a) + 7; in_page = s[a:b]
turn('''            const proxyScript = createOrUpdateScript("darkreader--proxy");
            proxyScript.append(
                `(${injectProxy})(${enableStyleSheetsProxy}, ${enableCustomElementRegistryProxy})`
            );
            document.head.insertBefore(
                proxyScript,
                document.head.querySelector(".darkreader")?.nextSibling ??
                    document.head.firstElementChild
            );
            proxyScript.remove();
''', '''            document.dispatchEvent(new CustomEvent("__lightSwitch__inPage")); // turned by make.py, 1
''')
for i, m in ((2, "asyncDeclarations"), (3, "varDeclarations")):
    turn("                const {rule, target, index} = %s.get(key);\n" % m, "                if (!%s.has(key)) return; // turned by make.py, %d\n                const {rule, target, index} = %s.get(key);\n" % (m, i, m))
turn("                const sheets = getAdoptedSheets(node).filter(\n", "                const sheets = Array.from(getAdoptedSheets(node)).filter( // turned by make.py, 4\n")
turn("                const sourceSheet = getAdoptedSheets(node).find(\n", "                const sourceSheet = Array.from(getAdoptedSheets(node)).find( // turned by make.py, 5\n")
turn("                console.error(error);\n                messageListeners.forEach((cb) =>\n", "                messageListeners.forEach((cb) => // turned by make.py, 6\n")
E = HERE / "engine"; (E / "darkreader.js").write_text(s, encoding="utf-8"); (E / "LICENSE").write_text(read("LICENSE"), encoding="utf-8")
(E / "in_page.js").write_text("// Dark Reader %s, its function injectProxy word for word (MIT, LICENSE beside this), run in the page's own world as the engine asks for it; written by make.py.\n(() => {\n%s    document.addEventListener(\"__lightSwitch__inPage\", () => injectProxy(true, true));\n})();\n" % (version, in_page), encoding="utf-8")
m = json.loads((HERE / "manifest.json").read_text(encoding="utf-8")); m["background"] = {"scripts": [m["background"]["service_worker"]]}; m.pop("minimum_chrome_version")
m["browser_specific_settings"] = {"gecko": {"id": "light-switch@light-switch.example", "strict_min_version": "140.0", "data_collection_permissions": {"required": ["none"]}}}
(HERE / "dist").mkdir(exist_ok=True); OUT = HERE / "dist" / ("light-switch-firefox-%s.zip" % m["version"])
GOES = [HERE / x for x in ("LICENSE", "README.md", "background.js", "page.js")] + sorted((HERE / "engine").iterdir()) + sorted((HERE / "icons").iterdir())      # what a browser gets, and nothing else of this folder
with zipfile.ZipFile(OUT, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as z:
    z.writestr("manifest.json", json.dumps(m, indent=2, ensure_ascii=False) + "\n")
    for f in GOES: z.write(f, f.relative_to(HERE).as_posix())
print("engine %s, version %s of the add-on, Firefox's in %s" % (version, m["version"], OUT))
