# Light Switch `<version>`: how the add-on is made again from its source

**Operating system:** any with Python 3 (made on Debian GNU/Linux, x86_64). **Programs:** Python 3.9 or newer (made with 3.14), its standard library alone; https://www.python.org/downloads/ or, on Debian, `apt install python3`. No node, no npm, no network, no minifier and no bundler are used.

**Steps:**

1. Unpack the source archive (or clone the repository, and go on from step 3 in it).
2. `cd light-switch`
3. `python3 make.py`

This is the whole build script. It writes `engine/` and `dist/light-switch-firefox-<version>.zip`; the files in that archive are the submitted ones byte for byte.

**What is what:**

- `vendor/darkreader-4.9.135.tgz`: the open-source library `darkreader` 4.9.135 (MIT) as published at npm, https://registry.npmjs.org/darkreader/-/darkreader-4.9.135.tgz . Its `darkreader.js` is that project's own build of its TypeScript source, https://github.com/darkreader/darkreader ; it is not minified.
- `make.py` turns eleven small things in that one file. Each is named with its reason at the head of `make.py` and marked in `engine/darkreader.js` by «turned by make.py». `engine/in_page.js` holds the library's function `injectProxy` word for word.
- `page.js`, `measure.js`, `icons.js`, `background.js`, the icons and `manifest.json` are written by hand and stand here as they are delivered; Firefox's manifest is written by `make.py` out of `manifest.json`.
