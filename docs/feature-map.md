# Site feature map

| Surface | Owner | Entry file | Data and behavior | Verification |
| --- | --- | --- | --- | --- |
| Home and primary navigation at `/` | Landing page | `index.html` | `site.js` changes the palette and preview. The Whitepapers link works without scripts. | `tests/site.test.mjs` |
| Previous paper at `/control-design` | Control design | `control-plane-first/index.html` | Firebase serves the guide and its local media. | `tests/control-plane-first.test.mjs` |
| A Programmer’s Almanac at `/whitepapers` | Whitepapers | `whitepapers/reader.html` | `reader.js` tracks chapters and copies the visible installation prompt. `sections.json` indexes the Markdown files. The PDF and ZIP are direct downloads. | `tests/whitepapers.test.mjs`. Check the menu and both downloads on mobile. Deny clipboard access and verify the selected text matches the prompt exactly. |
