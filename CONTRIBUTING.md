# Reporting and changing

**A site looks wrong?** See first whether it stands in [OPEN.md](OPEN.md). If not, open an [issue](https://github.com/mehdashti/light-switch-auto/issues) with the address of the page, the browser and its version, the version of Light Switch, and what looks wrong. A picture helps; look first that nothing private is in it. Until it is mended, one press on the button shows that site as it was made.

**Changing the code.** The extension is `page.js`, `measure.js`, `icons.js` and `background.js`. Files in `engine/` are written by `make.py` and are not changed by hand: a change of the engine goes into `make.py`, with its reason at the head of that file. A fault in the colours of the engine itself is best taken to [Dark Reader](https://github.com/darkreader/darkreader), after you have seen it there too.

**Trying it.** The walks open a real browser. Each makes a browser profile of its own in the folder that you name, and empties that folder first, so name a new one and never your own profile.

```
python3 make.py
python3 tests/rebuild.py
node tests/walk_firefox.cjs dist/light-switch-firefox-<version>.zip <new profile folder>
node tests/walk_chrome.cjs <path to Chrome> <this folder> <new profile folder>
node tests/walk.cjs <path to playwright-core> <path to Chromium or Brave> <this folder> <new profile folder> <a name for the output>
node tests/walk_own_dark.cjs <path to playwright-core> <path to Chromium or Brave> <this folder> <new profile folder> <light or dark>
node tests/walk_icons.cjs <path to playwright-core> <path to Chromium or Brave> <this folder> <new profile folder>
```

Or all of them at once, after `make.py`:

```
tests/all.sh <path to playwright-core> <path to Chromium> <new folder> [<path to Brave>]
```

To see what becomes of real sites, give `walk_own_dark.cjs` a last word more, the sites with commas between them; it lays a picture of each beside the profile. Look at the pictures: the fault mended in version 2.7 was found by nothing else.

Give full paths. Read the lines, since the exit code alone does not tell: every line of `rebuild.py`, `walk_firefox.cjs`, `walk.cjs`, `walk_own_dark.cjs` and `walk_icons.cjs` should say `HELD`, and `walk_chrome.cjs` should show a dark ground and an empty list of errors. Only the last three need something installed: the npm package `playwright-core`, kept outside this folder, and for `walk_icons.cjs` the program `openssl`. The branded Chrome does not take the extension that way, so `walk_chrome.cjs` is the one for it.
