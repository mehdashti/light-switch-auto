# Changes

## 2.7 (not sent to Mozilla)

- Part of a page could stay light on one visit and be dark on the next: a colour that a site keeps in a variable was missed when another value of that variable was met first. Every value is looked at now.

## 2.6 (not sent to Mozilla)

- An icon that two rules of its site speak of could be turned twice, and was lost: a fault of 2.5. It is turned once.
- A thin white veil on a dark ground, such as a search box or the chosen row of a list, is seen again.

## 2.5 (not sent to Mozilla)

- Icons that were lost on a page turned dark are seen: small dark logos that stand in the page as pictures, dark icons of another site that may be repeated or stretched, and icons that the site itself turns by a filter. Photographs, large pictures and pictures without transparent parts are left as they are.
- `tests/walk_icons.cjs` holds that against its kinds of icons and pictures.

## 2.4 (not sent to Mozilla)

- A page that is dark by its own colours without saying so at its root is now left as its site made it. Its colours are measured once it has loaded, at points of what is in sight and in the large parts below; a dark frame about a light page, and a dark head above a light page, are still darkened. If such a page turns light later, it is darkened again.
- `tests/walk_own_dark.cjs` holds that rule against 17 pages.

## 2.3 (not sent to Mozilla)

- Nothing in how a page is turned: the same scripts and the same engine as 2.2.
- `make.py` packs the source archive for Mozilla's reviewers too, and `tests/rebuild.py` proves that the add-on made from it is the same byte for byte.
- `README.md` written again for a reader who meets this for the first time; `BUILD.md`, `PRIVACY.md`, `CONTRIBUTING.md` and this file are new.

## 2.2 (31 December 2026, signed by Mozilla, unlisted)

- A tab that was open before the extension was installed or updated had no living script in it, so the button did nothing there. Now the first press loads that tab again, and it comes back dark.

## 2.1 (31 December 2026, signed by Mozilla, unlisted)

- The first version signed for Firefox. Every site in dark by itself; one press on the button, or Alt+Shift+L, shows the site as it was made, and that is remembered.
