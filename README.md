# OwO-Workshop/owo-site

Standalone zero-build HTML, CSS, and JavaScript flagship landing page for **The OwO Line** (`https://owoworkshop.dev/`), hosted on Firebase Hosting (`owo-workshop`).

## Highlights
- **Zero frameworks, zero build step, zero external CDNs** — strict zero-network `Content-Security-Policy` matching `OwO-Workshop/owo-spec` Pillar 2.
- **Full 158-part interactive 3D Digital Twin** (`js/hardware-3d.js`) loading `owo-hardware`'s real Terminal V3 (78 parts) + OwO Pad (80 parts) `.glb` assemblies, real KiCad `F.Cu + F.Silkscreen` copper traces, 4 blowout modes, magnetic dock separation (`0–42mm`), live pulsing RGB LED glow, animated 6-state AMOLED face, and clickable 3D keycaps.
- **Suite-Synced Interactive System Architecture Map** (`js/system-map.js`) covering all 10 OwO Line instruments and 14 typed protocol links.
- **6 Core Tenets & 10 Branded Product Animatics** (`js/product-deck.js`) with lazy-loaded 1080p H.264 `.mp4` explainers and `sheet.png` contact sheets.
- **All 9 Canonical OwO Themes** (`assets/themes.css` + `assets/tokens.css`).

## Local Preview
```sh
python3 -m http.server 4175
```

## Deploy (Firebase Hosting)
```sh
firebase deploy --only hosting
```

## Non-Affiliation
The OwO Line (OwO-Workshop) is an independent open-source developer toolset and is not affiliated with, endorsed by, or connected to OWO / OWO Game (Boreal Technology S.L.). See [TRADEMARK.md](TRADEMARK.md).
