#!/usr/bin/env python3
"""make.py [<darkreader-*.tgz of npm>; without it the one in vendor/]: lays the engine into this folder and packs into dist/ the add-on for Firefox
and the source that Mozilla's reviewers build it from (BUILD.md is its README). tests/rebuild.py proves that the second gives the first.

The engine is Dark Reader's own (MIT). Nine places of it are turned, the first six because an extension is not the page that the npm package is made for,
the last three for icons that were lost:
  1. it lays a script into the page to hear of what the page's own programs change; Chrome refuses that to an extension. The same function stands in engine/in_page.js
     instead, which the manifest runs in the page's own world, and the engine calls it by an event;
  2. and 3. a rule that is to be built again before it was built once is left alone: it is built with the newest colours in any case;
  4. and 5. a page's own list of sheets is copied before it is searched: Firefox lets no list of a page call a function of an extension;
  6. a sheet that may not be fetched is passed over in silence: it stays as it is, which is no error to show to anybody;
  7. a dark icon that the site itself turns light by a filter is left to it, and a light one that the site turns dark is turned beforehand: turned twice, either was lost;
  8. the picture is told of that filter, looked for on the first element that has the icon; the engine's own filter, known by its contrast, is not taken for the site's;
  9. a dark icon of another site that may be repeated or stretched, and so may not be turned by a filter on its element, is turned as a picture, as one of the page's own site is.
A place that is not found word for word once stops the work, so that a newer engine is looked at and not turned blindly."""
import json, pathlib, re, sys, tarfile, zipfile
HERE = pathlib.Path(__file__).resolve().parent
NPM = pathlib.Path(sys.argv[1]) if len(sys.argv) > 1 else next((HERE / "vendor").glob("darkreader-*.tgz")); t = tarfile.open(NPM); read = lambda n: t.extractfile("package/" + n).read().decode("utf-8").replace("\r\n", "\n")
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
turn("                const {\n                    isDark,\n                    isLight,\n                    isTransparent,\n                    isLarge,\n                    solidColor,\n                    width\n                } = imageDetails;\n                let result = null;\n", """                const {
                    isDark,
                    isLight,
                    isTransparent,
                    isLarge,
                    solidColor,
                    width
                } = imageDetails;
                let result = null;
                if (siteInverts && isTransparent && theme.mode === 1) { // turned by make.py, 7
                    if (isDark) return null;
                    if (isLight && imageDetails.dataURL) return `url("${getFilteredImageURL(imageDetails, theme)}")`;
                }
""")
turn("            const getBgImageValue = (imageDetails, theme) => {\n", "            const getBgImageValue = (imageDetails, theme, siteInverts) => {\n")
turn("""                        const bgImageValue = getBgImageValue(
                            imageDetails,
                            theme
                        );
""", """                        const iconOf = selector && scope.querySelector(selector); // turned by make.py, 8
                        const siteFilter = iconOf ? getComputedStyle(iconOf, rule.selectorText.match(/::(before|after)/)?.[0]).filter : "";
                        const bgImageValue = getBgImageValue(
                            imageDetails,
                            theme,
                            /invert\\((1|100%)\\)/.test(siteFilter) && !/contrast\\(/.test(siteFilter)
                        );
""")
turn("""                        result = `url("${inverted}")`;
                    } else if (isSafeToInvert()) {
                        pushFilter?.("invert");
                    }
                } else if (isLight && !isTransparent && theme.mode === 1) {
""", """                        result = `url("${inverted}")`;
                    } else if (isSafeToInvert()) {
                        pushFilter?.("invert");
                    } else if (imageDetails.dataURL) { // turned by make.py, 9
                        result = `url("${getFilteredImageURL(imageDetails, {...theme, sepia: clamp(theme.sepia + 10, 0, 100)})}")`;
                    }
                } else if (isLight && !isTransparent && theme.mode === 1) {
""")
E = HERE / "engine"; (E / "darkreader.js").write_text(s, encoding="utf-8"); (E / "LICENSE").write_text(read("LICENSE"), encoding="utf-8")
(E / "in_page.js").write_text("// Dark Reader %s, its function injectProxy word for word (MIT, LICENSE beside this), run in the page's own world as the engine asks for it; written by make.py.\n(() => {\n%s    document.addEventListener(\"__lightSwitch__inPage\", () => injectProxy(true, true));\n})();\n" % (version, in_page), encoding="utf-8")
m = json.loads((HERE / "manifest.json").read_text(encoding="utf-8")); m["background"] = {"scripts": [m["background"]["service_worker"]]}; m.pop("minimum_chrome_version")
m["browser_specific_settings"] = {"gecko": {"id": "light-switch@light-switch.example", "strict_min_version": "140.0", "data_collection_permissions": {"required": ["none"]}}}
FIREFOX = json.dumps(m, indent=2, ensure_ascii=False) + "\n"
GOES = [HERE / x for x in ("LICENSE", "README.md", "background.js", "icons.js", "measure.js", "page.js")] + sorted((HERE / "engine").iterdir()) + sorted((HERE / "icons").iterdir())      # what a browser gets, and nothing else of this folder
def pack(kind, files):
    """One archive in dist/, with one fixed date in it, so that the same files give the same archive."""
    out = HERE / "dist" / ("light-switch-%s-%s.zip" % (kind, m["version"])); out.parent.mkdir(exist_ok=True)
    with zipfile.ZipFile(out, "w", zipfile.ZIP_DEFLATED, compresslevel=9) as z:
        for name, data in files:
            i = zipfile.ZipInfo(name, (2026, 1, 1, 0, 0, 0)); i.compress_type = zipfile.ZIP_DEFLATED; i.external_attr = 0o644 << 16
            z.writestr(i, data)
    return out
own = [(f.relative_to(HERE).as_posix(), f.read_bytes()) for f in GOES]
addon = pack("firefox", [("manifest.json", FIREFOX)] + own)
build = [(x, (HERE / x).read_bytes()) for x in ("BUILD.md", "make.py", "manifest.json")] + [("vendor/" + NPM.name, NPM.read_bytes())]
source = pack("source", [("README.md", (HERE / "BUILD.md").read_text(encoding="utf-8").replace("<version>", m["version"]))] + [("light-switch/" + n, d) for n, d in own + build])
print("engine %s, version %s of the add-on, Firefox's in %s, its source in %s" % (version, m["version"], addon.relative_to(HERE), source.relative_to(HERE)))
