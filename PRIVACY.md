# Privacy

Light Switch collects nothing. It has no server, no account, no statistics and no advertisement, and its makers learn nothing about you or the pages you read.

**What it keeps.** One list: the names of the sites that you asked to see in light. It stands in the browser's own storage for the extension, on your computer, and goes when you remove the extension. If you allow the extension in private windows, a site where you press the button there comes into the same list.

For speed, the engine also puts what it has worked out about a site's style sheets and pictures into the session storage of that site's own tab. The site itself can see it, it holds nothing about you, and the browser drops it when the tab is closed.

**What it reads.** The styles and pictures of the pages you open, to work out their dark colours. This is done inside your browser and nothing of it is sent to anybody.

**What it asks of the network.** Only style sheets and pictures that a page uses, each from the site where it already stands, and out of the browser's own cache where it can.

- A file of the page's own site is read again from inside the page, as the page itself would read it.
- A file of another site cannot be read inside the page, so the extension asks that site for it: without your cookies and without naming the page. That site sees an ordinary request from your browser, as it did when the page itself loaded the file.

**The permissions, one by one.**

| Permission | Why |
|---|---|
| to read and change all sites (`<all_urls>`) | the colours of a page are changed inside the page, and the files named above are asked for again |
| storage (`storage`) | the one list named above |
