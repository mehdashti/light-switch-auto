# Light Switch

A browser extension that shows every site in dark, by itself, from the moment it is installed. One press on its button (or Alt+Shift+L) shows the site in front as it was made, and that is remembered. One more press, and it is dark again. There is nothing else to set.

- Free, with no account and no advertisement.
- Nothing is sent to us or to anybody else about you. What is kept about you is one list, on your own computer: the sites that you want in light.
- A page that is dark by itself is left as it is, whether it says so or only looks so.

It is tried in Chrome, Brave and Firefox. It asks for Chromium 121 or Firefox 140, or newer; other browsers of Chromium, such as Edge, should take it but are not tried.

## Install it

It is in no store yet. Get this folder first: `git clone https://github.com/mehdashti/light-switch-auto.git`, or «Code», «Download ZIP» on its page, unpacked to a place where it can stay.

**Chrome and Brave**

1. Open `chrome://extensions` (in Brave `brave://extensions`).
2. Turn «Developer mode» on.
3. Press «Load unpacked» and choose this folder. The browser loads it from there each time, so do not move or delete it.

If you turned on the browser's own flag `enable-force-dark`, put it back to «Default»: the two would darken a page twice.

**Firefox**

1. Run `python3 make.py` in this folder (Python 3.9 or newer, nothing else). It writes `dist/light-switch-firefox-<version>.zip`, since Firefox asks for another manifest than Chrome.
2. Open `about:debugging#/runtime/this-firefox`.
3. Press «Load Temporary Add-on» and choose that file.

It stays until Firefox is closed. To stay for good an add-on has to be signed by Mozilla, and no signed file is offered here yet.

## Why it asks to read every site

The colours of a page are changed inside the page, so the script has to run in every page that is to be dark. It reads the page's styles and pictures to work out the new colours, and it does that on your computer.

Some pages use a style sheet or a picture from another site, which a page may not read by itself. The extension asks that site for it again, without your cookies and without saying which page asked, and takes nothing but style sheets and pictures. [PRIVACY.md](PRIVACY.md) says it all in one page.

## What it does not do

- It has no corrections for single sites. Where one looks wrong, press the button there.
- A page that is dark by its own colours without saying so is measured once it has loaded, so for a moment it may be seen darkened before it is left as its site made it. Where the measure is in doubt, the page is darkened.
- Photographs, maps and videos stay as they are. Small dark logos and icons on nothing are turned light, so that they are not lost.
- A tab that was open before the extension was installed or updated turns dark only when it is loaded again; the first press on the button does that.
- The browser's own pages and its extension store let no extension in.

## What it is made of

The new colours are worked out by the open-source engine of [Dark Reader](https://github.com/darkreader/darkreader): the npm package `darkreader`, version 4.9.135, MIT licence, © Dark Reader Ltd. It stands in `engine/` with its licence beside it. Light Switch is a separate project, not made or backed by the authors of Dark Reader.

| | |
|---|---|
| `page.js`, `measure.js`, `icons.js`, `background.js` | the extension itself, some two hundred and fifty lines; `measure.js` tells whether a page is dark by its own colours, `icons.js` finds the dark logos that would be lost on a dark ground |
| `engine/` | the engine, written by `make.py`; not to be changed by hand |
| `make.py` | takes the engine out of `vendor/`, changes eleven small things in it (each with its reason at the head of the file) and packs the add-on for Firefox; [BUILD.md](BUILD.md) tells more |
| `tests/` | `rebuild.py` proves the build; the walks open real browsers, and the first line of each says how it is run |

Where a site looks wrong, or you want to change something, see [CONTRIBUTING.md](CONTRIBUTING.md). What changed from version to version is in [CHANGELOG.md](CHANGELOG.md). The licence is [MIT](LICENSE).
