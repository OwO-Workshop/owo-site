# OwO-Workshop/owo-site

Standalone zero-build HTML, CSS, and JavaScript flagship landing page for **The OwO Line** (`https://owoworkshop.dev/`), hosted on Firebase Hosting (`owo-workshop`).

## Highlights
- **Zero frameworks, zero build step, zero external CDNs** — strict zero-network `Content-Security-Policy` matching `OwO-Workshop/owo-spec` Pillar 2.
- **Full 158-part interactive 3D Digital Twin** (`js/hardware-3d.js`) loading `owo-hardware`'s real Terminal V3 (78 parts) + OwO Pad (80 parts) `.glb` assemblies, real KiCad `F.Cu + F.Silkscreen` copper traces, 4 blowout modes, magnetic dock separation (`0–42mm`), live pulsing RGB LED glow, animated 6-state AMOLED face, and clickable 3D keycaps.
- **Suite-Synced Interactive System Architecture Map** (`js/system-map.js`) covering all 11 OwO Line instruments and 17 typed protocol links.
- **6 Core Tenets & 11 Product Animatic Storyboards** (`js/product-deck.js`), including 10 lazy-loaded 1080p H.264 `.mp4` explainers and `sheet.png` contact sheets.
- **Zero-Server-Leakage Universal Join Bridge** (`room/index.html`, `room/join-logic.js`) for OwO Room invite links (`/room/<id>#<payload>`), decoding and validating host targets strictly client-side in the URL fragment (`#`) with zero server-side join state and fail-closed host validation.
- **All 9 Canonical OwO Themes** (`assets/themes.css` + `assets/tokens.css`).

## Universal Join Bridge (`/room/<id>#<payload>`)
Firebase Hosting rewrites `/room/**` to `/room/index.html` (`firebase.json`). Because browsers never transmit URL fragments (`#...`) in HTTP requests, the join payload and room secret stay strictly client-side and never reach Firebase Hosting or any OwO server. `room/join-logic.js` decodes the base64url fragment in-browser, validates the target HTTPS domain fail-closed, displays the verified host before any navigation, and offers direct **Open in OwO Mux** (`owo://room/join`) and **Join in Browser** actions.

## Local Preview
Static landing page preview:
```sh
python3 -m http.server 4175
```

Testing `/room/<id>` rewrites requires the Firebase Hosting emulator (since `python3 -m http.server` only serves static paths and does not apply `firebase.json` rewrites):
```sh
firebase emulators:start --only hosting
```

## Testing
```sh
node --test tests/*.test.mjs
python3 -m json.tool firebase.json > /dev/null
```

## Deploy (Firebase Hosting)
```sh
firebase deploy --only hosting
```

## Non-Affiliation
The OwO Line (OwO-Workshop) is an independent open-source developer toolset and is not affiliated with, endorsed by, or connected to OWO / OWO Game (Boreal Technology S.L.). See [TRADEMARK.md](TRADEMARK.md).
