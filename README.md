# Light Switch

Every site in dark, by itself, from the moment it is installed. One press on the button (or Alt+Shift+L) shows the site in front as it was made, and that is remembered; one more press, and it is dark again.

- Works in Chrome, Brave, Edge and other browsers of Chromium (121 or newer), and in Firefox (140 or newer).
- A page that says of itself that it is dark is left as it is.
- Nothing is sent anywhere. The one thing kept, on your own computer, is the list of the sites that you want in light.
- No account, no payment, no advertisement.

## Install it from this folder

**Chrome, Brave, Edge:** open `chrome://extensions` (`brave://extensions`), turn «Developer mode» on, press «Load unpacked» and choose this folder. If the browser's own `enable-force-dark` flag is on, put it back to «Default»: the two would darken a page twice.

**Firefox:** open `about:debugging#/runtime/this-firefox`, press «Load Temporary Add-on» and choose `light-switch-firefox-<version>.zip`, which `make.py` writes beside this folder (Firefox asks another manifest than Chrome). It stays until Firefox is closed; to stay for good an add-on has to be signed by Mozilla.

## Why it asks to read every site

The colours of a page are turned inside the page, so the script has to run in it. It reads the page's styles and pictures to reckon the new colours. A sheet or a picture that stands at another site is fetched again without your cookies, and nothing but a sheet or a picture is.

## What it does not do

- A tab that was open before it was installed or updated is dark only once it is loaded again; the first press on the button does that.
- Photographs, maps and videos stay as they are.
- The browser's own pages and its store take no extension.
- It has no corrections for single sites: where one looks wrong, press the button there.

## What it is made of

The colours are reckoned by the engine of [Dark Reader](https://darkreader.org) (`engine/`, the npm package `darkreader`, version 4.9.135, MIT, its licence beside it). `make.py` lays it here and turns six small places of it, each with its reason at the head of that file, since the package is made for a page and not for an extension. The rest, some eighty lines, is `page.js` and `background.js`. This is not Dark Reader and is not made or backed by its authors.
