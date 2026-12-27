# Site feature map

| Surface | Owner | Entry file | Data and behavior | Verification |
| --- | --- | --- | --- | --- |
| Home and primary navigation at `/` | Landing page | `index.html` | `site.js` changes the palette and preview. The Whitepapers link works without scripts. | `tests/site.test.mjs` |
| Previous paper at `/control-design` | Control design | `control-plane-first/index.html` | Firebase serves the guide and its local media. | `tests/control-plane-first.test.mjs` |
| A Programmer’s Almanac at `/whitepapers` | Whitepapers | `whitepapers/reader.html` | `reader.js` tracks chapters and copies the visible installation prompt. `sections.json` indexes the Markdown files. The PDF and ZIP are direct downloads. | `tests/whitepapers.test.mjs`. Check the menu and both downloads on mobile. Deny clipboard access and verify the selected text matches the prompt exactly. |
| Audio edition at `/whitepapers#listen` | Whitepapers | `whitepapers/reader.html` | The unabridged M4A and WebVTT live in `whitepapers/audio/`. Chapter links work with or without scripts. | `tests/whitepapers.test.mjs`. Verify all nine chapter starts, seeking across the hour mark, and the audio and timed text downloads. |
| Story time and full explainer at `/whitepapers#story` and `/whitepapers#explainer` | Whitepapers | `whitepapers/reader.html` | Each film has its own poster, optional captions and timed transcript. The reader pauses the other players when playback starts. | `tests/whitepapers.test.mjs`. Check all fifteen scene jumps, keyboard access, playback denial and each download. Check the transcripts with scripts off. |
