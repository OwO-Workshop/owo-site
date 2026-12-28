# OwO Site (`owoworkshop.dev`)

Static, zero-dependency HTML/CSS/JS site hosted on Firebase Hosting with strict CSP (`default-src 'self'`, no external URLs, no inline `<style>` or `style=`).

## Ticket runbook
- Merge level: `Free rein`
- Deploy method: `firebase deploy --only hosting`
- Merge deploys: `no`
- Autonomous deploy: `no`
- Shared/critical-path code: `firebase.json, .firebaserc, biomes.css, biomes.js`
- Deploy window/freeze: `none`
- Confirmed expected outages: `none`
- Step 13 review override: `none`

## Checks
- `node --test tests/site.test.mjs` (runs `site.test.mjs`, `whitepapers.test.mjs`, and `biomes.test.mjs`)
- `node --test tests/whitepapers.test.mjs`
