# owo-site

Zero-build landing page for **The OwO Line** (`owoworkshop.dev`).

## Stack

- Plain static `index.html`, `styles.css`, and `site.js` (no frameworks, no build step, no external CDNs)
- Enterprise Boring palette by default (`prefers-color-scheme` dark/light), with an instant **Fun** palette toggle
- Strict CSP (`default-src 'self'`, `X-Frame-Options: DENY`, `Referrer-Policy: no-referrer`) configured in `firebase.json`

## Local Preview & Verification

```sh
node --test tests/site.test.mjs
python3 -m http.server 8080
```

## Homebrew release status

The hero links to the [tap releases](https://github.com/OwO-Workshop/homebrew-owo/releases) while downloads are pending. It works without JavaScript. The installer fixture in `tests/verified-install.html` stays out of Firebase hosting.

Before enabling installation, verify the published Core, Buddy and three app archives against the tap checksums and signing requirements. Smoke-test the install on a clean machine. In a reviewed change, replace the hero’s entire `.install` block with the fixture, including its optional Buddy note. Replace the pending-state test with an exact comparison against that fixture. Run the site tests and verify the copy button. Keep the `&&` separators so a paste still chains commands when a terminal folds newlines. Revert the promotion if downloads become unavailable.

## Deploy

Hosting targets Firebase project `owo-workshop` (`.firebaserc`). Deploy manually only when ready:

```sh
firebase deploy --only hosting
```

## License & Trademark

Licensed under the [MIT License](LICENSE). See [TRADEMARK.md](TRADEMARK.md) for trademark usage and third-party non-affiliation.
