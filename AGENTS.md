# OwO Site (`OwO-Workshop/owo-site`) — Agent Rules

Standalone zero-build HTML, CSS, and JavaScript flagship landing page for **The OwO Line** (`https://owoworkshop.dev/`), hosted on Firebase Hosting (`owo-workshop`). Canonical design tokens and theme presets come from `OwO-Workshop/owo-spec`.

## Non-Negotiable Core Pillars

1. **100% Free & Open Source Forever (`Apache-2.0`, No-CLA):** Zero telemetry, zero analytics, zero tracking pixels, zero phone-home.
2. **Zero-Build, Zero-CDN, Fail-Closed Static Site:**
   - **Zero frameworks, zero bundlers, zero external CDNs:** Serve plain HTML, CSS, and native ES modules directly from the repo root. All vendored libraries (such as Three.js in `vendor/`) live locally.
   - **Strict Zero-Network CSP:** `firebase.json` enforces a strict `Content-Security-Policy` (`default-src 'self'`, `object-src 'none'`, `frame-ancestors 'none'`, `Referrer-Policy: no-referrer`). Never add external script, style, font, or network origins.
   - **Canonical Spec Tokens & Themes:** `assets/tokens.css` and `assets/themes.css` mirror `OwO-Workshop/owo-spec` (`tokens/tokens.css` and `themes/themes.css`). Do not diverge from `owo-spec`; update them by syncing from `owo-spec`.
   - **`ADR-0002` privacy gate:** Strictly `constdecimalserrno` / `OwO-Workshop` identity; zero absolute local paths, CGNAT IPs, personal emails, or secret prefixes in tracked files.
   - **Non-Affiliation:** Preserve the non-affiliation notice (`TRADEMARK.md`).

## Repository Layout

- `index.html`: Flagship landing page with pre-paint theme loader and local Three.js import map.
- `assets/tokens.css`, `assets/themes.css`: Canonical design tokens and 9-theme presets synced from `OwO-Workshop/owo-spec`.
- `assets/animatics/`, `assets/icons/`, `assets/models/`: Local static media and `.glb` hardware assemblies.
- `css/styles.css`: Site layout and component styles consuming `--owo-*` custom properties.
- `js/`: Native ES modules (`main.js`, `data.js`, `hardware-3d.js`, `product-deck.js`, `system-map.js`).
- `vendor/`: Local third-party assets (Three.js).
- `firebase.json`, `.firebaserc`: Firebase Hosting routing, CSP/cache headers, and ignore rules.

## Local Preview & Verification Commands

- Local preview: `python3 -m http.server 4175`
- Verify token/theme sync against local `owo-spec` checkout:
  - `diff -u assets/tokens.css ../owo-spec/tokens/tokens.css`
  - `diff -u assets/themes.css ../owo-spec/themes/themes.css`
- Run Node tests (when `tests/` is present): `node --test tests/*.test.mjs`
- Manual deploy (human-gated; never run autonomously): `firebase deploy --only hosting`

## Ticket runbook

- **Merge level:** Free rein (`OwO-Workshop/*`, per `RULE-013`)
- **Deploy method:** `firebase deploy --only hosting`
- **Merge deploys:** no
- **Autonomous deploy:** no
- **Deploy window / freeze:** none
- **Shared / critical-path code:** `firebase.json`, `index.html`, `css/styles.css`, `assets/tokens.css`, `assets/themes.css`
- **Confirmed expected outages:** none
