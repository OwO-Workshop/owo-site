# Site feature map

| Surface | Owner | Entry file | Data and behavior | Verification |
| --- | --- | --- | --- | --- |
| Home and primary navigation at `/` | Landing page | `index.html` | `site.js` changes the palette and preview. The Whitepapers link works without scripts. | `tests/site.test.mjs` |
| Previous paper at `/control-design` | Control design | `control-plane-first/index.html` | Firebase serves the guide and its local media. | `tests/control-plane-first.test.mjs` |
| A Programmer’s Almanac at `/whitepapers` | Whitepapers | `whitepapers/reader.html` | `reader.js` tracks chapters and copies the visible installation prompt. `sections.json` indexes the Markdown files. The PDF and ZIP are direct downloads. | `tests/whitepapers.test.mjs`. Check the menu and both downloads on mobile. Deny clipboard access and verify the selected text matches the prompt exactly. |
| Narrated walkthrough at `/whitepapers#explainer` | Whitepapers | `whitepapers/reader.html` | Native video and captions come from `whitepapers/video/`. The transcript links to each scene. `reader.js` plays the selected scene on the page. | `tests/whitepapers.test.mjs`. Open the film without starting playback. Check each timestamp, the caption track and the three downloads. Read the transcript without scripts. |
