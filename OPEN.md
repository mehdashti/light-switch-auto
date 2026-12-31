# Known and open

What is known to be wrong or unexplained, as of version 2.7 (31 December 2026). What is mended goes to [CHANGELOG.md](CHANGELOG.md).

**Wrong**

- **A light part whose letters are turned light.** On the first page of apple.com the ground of the «iPhone» part stays light while its heading is turned light, and is hard to read. Not looked into.
- **A dark wordmark on a dark ground.** On www.wikipedia.org, where the system asks for light pages, the word «Wikipedia» stays dark. `icons.js` looks at `<img>` alone and does not find it; how that page draws it was not looked at.
- **A pause while a page is measured.** `measure.js` puts the engine's sheets off and on again, which makes the browser reckon every style twice. It is done when the browser is idle, mostly once for a page: under 0.3 seconds on most sites tried, some 1.1 on store.steampowered.com. The machine was busy when this was timed.
- **A short sight of the turned page.** A page that is dark by its own colours is seen darkened until it has been measured, after it has loaded.

**Unexplained**

- web.dev once stayed light, before version 2.7, and never in later tries. The fault mended in 2.7 (a colour in a variable, missed when the sheets came in another order) may have been the cause; this was not shown.

**Tried by hand in Brave with 2.7:** Gmail in its dark theme with a message open.

**Not done**

- Versions 2.3 to 2.7 have not been sent to Mozilla; 2.2 is the newest signed one.
- It is in no store.
