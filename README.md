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

## Deploy

Hosting targets Firebase project `owo-workshop` (`.firebaserc`). Deploy manually only when ready:

```sh
firebase deploy --only hosting
```

## License & Trademark

Licensed under the [MIT License](LICENSE). See [TRADEMARK.md](TRADEMARK.md) for trademark usage and third-party non-affiliation.
