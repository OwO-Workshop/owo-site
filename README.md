# owo-site

Zero-build landing page for **The OwO Line** (`owoworkshop.dev`).

## Stack

- Plain static `index.html`, `styles.css`, `site.js`, `board.js`, plus shared `biomes.css` and `biomes.js` (no frameworks, no build step, no external CDNs)
- Unified 14-biome system: 4 quiet color schemes starting with OwO Brass (plus Slate Dark, Paper Light, and Nord Clean) and 10 pixel habitats with OwO Mux artwork via the top-right biome picker
- Strict CSP (`default-src 'self'`, `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer`) configured in `firebase.json`

## Local Preview & Verification

```sh
node --test tests/site.test.mjs
python3 -m http.server 8080
```

## Whitepapers

Firebase serves the Almanac at `/whitepapers`. For the static local preview, open `/whitepapers/reader.html`. The reader, PDF, Markdown, chapter index, plugin ZIP, full audio and captions come from the same edition of `owo-whitepapers`. Stage only the files tracked in this revision. Removed publications should return HTTP 404.

The optional read-along player loads `whitepapers/audio/words.js` as a deferred local script under the existing content security policy. Its `almanacTimes` array contains the measured millisecond pairs from `growing-software-v3/audio/words.json`, in order. Each whitespace-delimited caption token has one pair. Update the timings together with the M4A and VTT. The site tests compare the manuscript, visible words and caption intervals. The [feature map](docs/feature-map.md) lists the playback checks.

## Homebrew release status

The release tile links to the [tap releases](https://github.com/OwO-Workshop/homebrew-owo/releases) while downloads are pending. It works without JavaScript. The installer fixture in `tests/verified-install.html` stays out of Firebase hosting.

Before enabling installation, verify the published Core, Buddy and three app archives against the tap checksums and signing requirements. Smoke-test the install on a clean machine. In a reviewed change, replace the release tile’s entire `.install` block with the fixture, including its optional Buddy note. Replace the pending-state test with an exact comparison against that fixture. Run the site tests and verify the copy button. Keep the `&&` separators so a paste still chains commands when a terminal folds newlines. Revert the promotion if downloads become unavailable.

## Deploy

Hosting targets Firebase project `owo-workshop` (`.firebaserc`). Deploy manually only when ready:

```sh
firebase deploy --only hosting
```

## License & Trademark

Licensed under the [MIT License](LICENSE). See [TRADEMARK.md](TRADEMARK.md) for trademark usage and third-party non-affiliation.
