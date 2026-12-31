# Changes

## 2.3 (not sent to Mozilla)

- Nothing in how a page is turned: the same scripts and the same engine as 2.2.
- `make.py` packs the source archive for Mozilla's reviewers too, and `tests/rebuild.py` proves that the add-on made from it is the same byte for byte.
- `README.md` written again for a reader who meets this for the first time; `BUILD.md`, `PRIVACY.md`, `CONTRIBUTING.md` and this file are new.

## 2.2 (31 December 2026, signed by Mozilla, unlisted)

- A tab that was open before the extension was installed or updated had no living script in it, so the button did nothing there. Now the first press loads that tab again, and it comes back dark.

## 2.1 (31 December 2026, signed by Mozilla, unlisted)

- The first version signed for Firefox. Every site in dark by itself; one press on the button, or Alt+Shift+L, shows the site as it was made, and that is remembered.
