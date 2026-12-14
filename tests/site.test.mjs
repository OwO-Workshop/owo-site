import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

const ROOT = path.resolve(import.meta.dirname, "..");
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), "utf8");
const size = (rel) => fs.statSync(path.join(ROOT, rel)).size;

test("firebase config preserves owo-workshop project and strict security headers", () => {
  const firebaserc = JSON.parse(read(".firebaserc"));
  assert.equal(firebaserc.projects?.default, "owo-workshop");

  const firebase = JSON.parse(read("firebase.json"));
  assert.equal(firebase.hosting?.public, ".");
  assert.ok(Array.isArray(firebase.hosting?.ignore));
  assert.ok(firebase.hosting.ignore.includes("tests/**"));
  assert.ok(
    !firebase.hosting.ignore.some((p) => /^assets(?:\/|$)/.test(p)),
    "firebase.json must not ignore assets/**"
  );

  const globalHeaders = firebase.hosting?.headers?.find((h) => h.source === "**")?.headers ?? [];
  const headerMap = Object.fromEntries(globalHeaders.map((h) => [h.key, h.value]));

  assert.equal(headerMap["X-Frame-Options"], "DENY");
  assert.equal(headerMap["Referrer-Policy"], "no-referrer");
  assert.equal(headerMap["X-Content-Type-Options"], "nosniff");

  const csp = headerMap["Content-Security-Policy"] ?? "";
  assert.match(csp, /default-src 'self'/);
  assert.doesNotMatch(csp, /https?:\/\//i);
  assert.doesNotMatch(csp, /'unsafe-inline'|'unsafe-eval'/);
});

test("zero external CDN or remote asset URLs in HTML, CSS, and JS", () => {
  const html = read("index.html");
  const css = read("styles.css");
  const js = read("site.js");

  assert.doesNotMatch(css, /https?:\/\/|url\(\s*['"]?\/\/|@import/i);
  assert.doesNotMatch(js, /https?:\/\//i);
  assert.doesNotMatch(html, /<(?:script|link|img|video|audio|source|iframe)\b[^>]*(?:src|href)\s*=\s*["'](?:https?:)?\/\//i);
  assert.doesNotMatch(html, /<style\b|style\s*=/i);
});

test("all canonical public OwO-Workshop links and Homebrew commands are present", () => {
  const html = read("index.html");
  const requiredLinks = [
    "https://github.com/OwO-Workshop",
    "https://github.com/OwO-Workshop/homebrew-owo",
    "https://github.com/OwO-Workshop/owo-core",
    "https://github.com/OwO-Workshop/owo-speak",
    "https://github.com/OwO-Workshop/owo-macros",
    "https://github.com/OwO-Workshop/owo-harness",
  ];
  for (const url of requiredLinks) {
    assert.ok(html.includes(`href="${url}"`), `Missing canonical link: ${url}`);
  }
  assert.doesNotMatch(html, /github\.com\/OwO-Workshop\/owo-hardware/i, "Must not link to private owo-hardware repo");
  assert.match(html, /OwO Hardware\s*(?:&mdash;|—)\s*coming later/);
  assert.ok(html.includes("brew tap OwO-Workshop/owo"));
  assert.ok(html.includes("brew install owo-core"));
  assert.ok(html.includes("brew install --cask owo-mux owo-speak owo-macros"));
});

test("zero legacy -v2 or GPUI strings across site and legal files", () => {
  const files = ["index.html", "styles.css", "site.js", "README.md", "TRADEMARK.md", "firebase.json"];
  for (const file of files) {
    const text = read(file);
    assert.doesNotMatch(text, /-v2\b/i, `Found -v2 reference in ${file}`);
    assert.doesNotMatch(text, /\bGPUI\b/i, `Found GPUI reference in ${file}`);
  }
});

test("total site weight is under 45 KB and site.js stays under 45 LOC", () => {
  const totalBytes = size("index.html") + size("styles.css") + size("site.js");
  assert.ok(totalBytes < 45 * 1024, `Expected total site < 45 KB, got ${totalBytes} bytes`);

  const jsLines = read("site.js").trimEnd().split("\n").length;
  assert.ok(jsLines < 45, `Expected site.js < 45 LOC, got ${jsLines} lines`);
});

test("Boring preview is visible by default and Fun preview is hidden until toggled", () => {
  const html = read("index.html");
  const boringTag = html.match(/<article\b[^>]*id="preview-boring"[^>]*>/)?.[0];
  const funTag = html.match(/<article\b[^>]*id="preview-fun"[^>]*>/)?.[0];
  assert.ok(boringTag, "Missing #preview-boring panel");
  assert.ok(funTag, "Missing #preview-fun panel");
  assert.doesNotMatch(boringTag, /\bhidden\b/, "#preview-boring must be visible by default");
  assert.match(funTag, /\bhidden\b/, "#preview-fun must be hidden by default");

  const boringBtnTag = html.match(/<button\b[^>]*id="mode-boring"[^>]*>/)?.[0];
  const funBtnTag = html.match(/<button\b[^>]*id="mode-fun"[^>]*>/)?.[0];
  assert.ok(boringBtnTag, "Missing #mode-boring button");
  assert.ok(funBtnTag, "Missing #mode-fun button");
  assert.match(boringBtnTag, /aria-pressed="true"/);
  assert.match(funBtnTag, /aria-pressed="false"/);
});

test("site.js toggles Boring/Fun mode, preview visibility, and copies Homebrew command", async () => {
  const listeners = new Map();
  const makeEl = (id, textContent = "", hidden = false) => ({
    id,
    textContent,
    hidden,
    attrs: {},
    setAttribute(k, v) { this.attrs[k] = String(v); },
    addEventListener(evt, fn) { listeners.set(`${id}:${evt}`, fn); },
  });

  const boringBtn = makeEl("mode-boring", "Boring");
  const funBtn = makeEl("mode-fun", "Fun");
  const previewBoring = makeEl("preview-boring", "", false);
  const previewFun = makeEl("preview-fun", "", true);
  const copyBtn = makeEl("copy-btn", "Copy");
  const installCmd = makeEl("install-cmd", "brew tap OwO-Workshop/owo\nbrew install owo-core");
  const byId = new Map([
    ["mode-boring", boringBtn],
    ["mode-fun", funBtn],
    ["preview-boring", previewBoring],
    ["preview-fun", previewFun],
    ["copy-btn", copyBtn],
    ["install-cmd", installCmd],
  ]);

  let copied = "";
  const rootEl = { dataset: {} };
  const context = {
    document: {
      documentElement: rootEl,
      getElementById: (id) => byId.get(id) ?? null,
    },
    navigator: {
      clipboard: {
        writeText: async (txt) => { copied = txt; },
      },
    },
    setTimeout: (fn) => fn,
    clearTimeout: () => {},
  };

  vm.runInNewContext(read("site.js"), context);

  listeners.get("mode-fun:click")();
  assert.equal(rootEl.dataset.mode, "fun");
  assert.equal(funBtn.attrs["aria-pressed"], "true");
  assert.equal(boringBtn.attrs["aria-pressed"], "false");
  assert.equal(previewFun.hidden, false);
  assert.equal(previewBoring.hidden, true);

  listeners.get("mode-boring:click")();
  assert.equal(rootEl.dataset.mode, undefined);
  assert.equal(boringBtn.attrs["aria-pressed"], "true");
  assert.equal(funBtn.attrs["aria-pressed"], "false");
  assert.equal(previewFun.hidden, true);
  assert.equal(previewBoring.hidden, false);

  await listeners.get("copy-btn:click")();
  assert.equal(copied, installCmd.textContent);
  assert.equal(copyBtn.textContent, "Copied");

  context.navigator.clipboard.writeText = async () => { throw new Error("denied"); };
  await listeners.get("copy-btn:click")();
  assert.equal(copyBtn.textContent, "Copy failed");
});

test("landing hero, Boring/Fun showcase panels, instrument line, and trust strip are present", () => {
  const html = read("index.html");
  for (const snippet of [
    "Playfully Powerful.",
    "Enterprise Boring",
    "Fun Mode",
    "THE INSTRUMENT LINE",
    "OwO Core &amp; Mux",
    "OwO Speak",
    "OwO Macros",
    "OwO Harness",
    "Zero Network (Zone B1)",
    "Apple Silicon Native (Metal + CoreML/ANE)",
    "Apache-2.0 / MIT Open Source (~/.owo/)",
    "MIT License",
    "TRADEMARK.md",
  ]) {
    assert.ok(html.includes(snippet), `Missing landing page snippet: ${snippet}`);
  }
});

test("legal files include MIT license and Boreal Technology S.L. non-affiliation", () => {
  assert.match(read("LICENSE"), /MIT License/);
  const tm = read("TRADEMARK.md");
  assert.match(tm, /OWO Game/);
  assert.match(tm, /Boreal Technology S\.L\./);
});

test("showcase takes full .page width without narrower max-width cap", () => {
  const css = read("styles.css");
  const showcaseMatch = css.match(/\.showcase\s*\{([^}]*)\}/);
  assert.ok(showcaseMatch, "Missing .showcase rule in styles.css");
  assert.doesNotMatch(
    showcaseMatch[1],
    /max-width\s*:/i,
    ".showcase must not cap width below .page (1020px)"
  );
});

test("Fun mode uses real local OwO Buddy sprite sheet with CSS roam animation and reduced-motion guard", () => {
  const assetPath = path.join(ROOT, "assets", "owo-buddy.png");
  assert.ok(fs.existsSync(assetPath), "Missing assets/owo-buddy.png");
  const header = fs.readFileSync(assetPath).subarray(0, 8);
  assert.deepEqual(
    [...header],
    [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a],
    "assets/owo-buddy.png must be a valid PNG"
  );

  const html = read("index.html");
  assert.doesNotMatch(html, /class="bsvg"/, "Placeholder inline SVG buddy must be removed");
  assert.match(html, /class="bsprite"/, "Fun mode must render .bsprite element");

  const css = read("styles.css");
  assert.match(css, /url\(\s*["']?assets\/owo-buddy\.png["']?\s*\)/, "styles.css must reference local assets/owo-buddy.png");
  assert.match(css, /image-rendering\s*:\s*pixelated/, "Buddy sprite must use crisp pixelated rendering");
  assert.match(css, /@keyframes\s+buddyFrames\b/, "Missing buddyFrames sprite @keyframes");
  assert.match(css, /steps\(\s*8\s*\)/, "Buddy sprite must step through 8 frames");
  assert.match(css, /@keyframes\s+buddyRoam\b/, "Missing buddyRoam patrol @keyframes");
  assert.match(css, /@media\s*\(\s*prefers-reduced-motion\s*:\s*reduce\s*\)/, "Missing prefers-reduced-motion guard");
});

test("Core Tenets section exists with 4 tenets and icons above THE INSTRUMENT LINE", () => {
  const html = read("index.html");
  const tenetsIdx = html.indexOf("CORE TENETS");
  const lineIdx = html.indexOf("THE INSTRUMENT LINE");
  assert.ok(tenetsIdx !== -1, "Missing CORE TENETS section");
  assert.ok(lineIdx !== -1, "Missing THE INSTRUMENT LINE section");
  assert.ok(tenetsIdx < lineIdx, "CORE TENETS must appear before THE INSTRUMENT LINE");

  const tenetsSection = html.match(/<section\b[^>]*class="tenets"[^>]*>[\s\S]*?<\/section>/)?.[0];
  assert.ok(tenetsSection, "Missing <section class=\"tenets\">");
  for (const tenet of [
    "One Local Control Plane",
    "~/.owo/global/run/owod.sock",
    "Zero Network (Zone B1)",
    "Boring First, Fun by Choice",
    "Apple Silicon Native",
  ]) {
    assert.ok(tenetsSection.includes(tenet), `Missing tenet text: ${tenet}`);
  }

  const icons = tenetsSection.match(/<svg\b[^>]*class="ticon"[^>]*>/g) ?? [];
  assert.equal(icons.length, 4, `Expected 4 tenet SVG icons, got ${icons.length}`);
});

test("each of the 4 product cards includes a bespoke inline SVG schematic diagram", () => {
  const html = read("index.html");
  const lineSection = html.match(/<section\b[^>]*class="line"[^>]*>[\s\S]*?<\/section>/)?.[0];
  assert.ok(lineSection, "Missing <section class=\"line\">");

  const cards = lineSection.match(/<a\b[^>]*class="card\b[\s\S]*?<\/a>/g) ?? [];
  assert.equal(cards.length, 4, `Expected 4 product cards, got ${cards.length}`);

  for (const [i, card] of cards.entries()) {
    const diags = card.match(/<svg\b[^>]*class="pdiag"[^>]*viewBox="0 0 420 132"[^>]*>[\s\S]*?<\/svg>/g) ?? [];
    assert.equal(diags.length, 1, `Product card #${i + 1} must contain exactly 1 inline SVG diagram`);
  }

  for (const label of [
    "owod.sock",
    "CoreML / ANE",
    "Speak",
    "Ticket",
    "Parallel",
    "Verified",
    "0 open debt",
  ]) {
    assert.ok(lineSection.includes(label), `Missing product diagram label: ${label}`);
  }
});
