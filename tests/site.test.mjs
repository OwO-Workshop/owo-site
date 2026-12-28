import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";
import "./whitepapers.test.mjs";
import "./biomes.test.mjs";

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

test("retired papers have no files, rewrites, redirects or public links", () => {
  const { hosting } = JSON.parse(read("firebase.json"));
  const retired = /\bcontrol-(?:design|plane-first)\b/i;
  for (const name of ["control-design", "control-plane-first"]) {
    assert.equal(fs.existsSync(path.join(ROOT, name)), false, name);
    assert.equal(fs.existsSync(path.join(ROOT, name + ".html")), false, name);
  }
  for (const rule of [...hosting.rewrites, ...(hosting.redirects ?? [])]) {
    assert.doesNotMatch(JSON.stringify(rule), retired);
    assert.ok(!["*", "**", "/*", "/**"].includes(rule.source), "Global routing would serve retired paths.");
  }
  for (const file of ["index.html", "site.js", "whitepapers/reader.html", "whitepapers/reader.js", "whitepapers/WHITEPAPER.md", "whitepapers/reading-guide.md"]) {
    assert.doesNotMatch(read(file), retired, file);
  }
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

test("all canonical public OwO-Workshop links are present", () => {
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
});

test("pending releases offer a release link and no copy or installation action", () => {
  const html = read("index.html");
  assert.match(html, /Homebrew · Release pending/);
  assert.match(html, /href="https:\/\/github\.com\/OwO-Workshop\/homebrew-owo\/releases"/);
  assert.doesNotMatch(html, /copy-btn|install-cmd|brew (tap|install) /);

  // Without an installer, the site script must also initialize without any clipboard API.
  vm.runInNewContext(read("site.js"), {
    document: { documentElement: { dataset: {} }, getElementById: () => null, querySelectorAll: () => [] },
    matchMedia: () => ({ matches: false }),
  });
});

test("verified installer preserves separate commands even when pasted on one line", () => {
  const html = read("tests/verified-install.html");
  const preview = read("index.html").replace(/  <div class="install">[^]*?(?=<\/section>)/, html);
  assert.ok(preview.includes(html));
  assert.ok(Buffer.byteLength(preview) + size("styles.css") + size("site.js") < 55 * 1024);
  assert.match(html, /Optional[^<]*<code>brew install owo-buddy<\/code>/i);
  assert.match(html, /id="copy-btn"/);
  const encoded = html.match(/<code id="install-cmd">([^<]*)<\/code>/)?.[1];
  assert.ok(encoded);
  const folded = encoded.replaceAll("&amp;", "&").replace(/\s+/g, " ").trim();
  assert.deepEqual(folded.split(" && "), [
    "brew tap OwO-Workshop/owo", "brew install owo-core", "owo doctor --fix",
    "owo daemon install", "brew install --cask owo-mux owo-speak owo-macros",
  ]);
});

test("zero legacy -v2 or GPUI strings across site and legal files", () => {
  const files = ["index.html", "styles.css", "site.js", "README.md", "TRADEMARK.md", "firebase.json"];
  for (const file of files) {
    const text = read(file);
    assert.doesNotMatch(text, /-v2\b/i, `Found -v2 reference in ${file}`);
    assert.doesNotMatch(text, /\bGPUI\b/i, `Found GPUI reference in ${file}`);
  }
});

test("total site weight is under 55 KB and site.js stays under 95 LOC", () => {
  const totalBytes = size("index.html") + size("styles.css") + size("site.js");
  assert.ok(totalBytes < 55 * 1024, `Expected total site < 55 KB, got ${totalBytes} bytes`);

  const jsLines = read("site.js").trimEnd().split("\n").length;
  assert.ok(jsLines < 95, `Expected site.js < 95 LOC, got ${jsLines} lines`);
});

test("Boring starts with a short mode hint and no simulated dashboard", () => {
  const html = read("index.html");
  const boringTag = html.match(/<span\b[^>]*id="preview-boring"[^>]*>/)?.[0];
  const funTag = html.match(/<article\b[^>]*id="preview-fun"[^>]*>/)?.[0];
  assert.ok(boringTag, "Missing compact preview hint");
  assert.match(html, /aria-describedby="preview-boring"/);
  assert.doesNotMatch(html, /Enterprise Boring|owo-core status --local|class="tbar"/);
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

test("site.js toggles Boring/Fun mode, switches biomes, updates buddy quips, clears timers, and copies Homebrew command", async () => {
  const listeners = new Map();
  const makeEl = (id, textContent = "", hidden = false, dataset = {}) => ({
    id,
    textContent,
    hidden,
    dataset: { ...dataset },
    attrs: {},
    setAttribute(k, v) { this.attrs[k] = String(v); },
    addEventListener(evt, fn) { listeners.set(`${id}:${evt}`, fn); },
  });

  const boringBtn = makeEl("mode-boring", "Boring");
  const funBtn = makeEl("mode-fun", "Fun");
  const previewBoring = makeEl("preview-boring", "", false);
  const previewFun = makeEl("preview-fun", "", true, { biome: "cozy" });
  const buddyStage = makeEl("buddy-stage", "");
  const buddyQuip = makeEl("buddy-quip", "");
  const camTheme = makeEl("cam-theme", "Cozy Studio Theme");
  const copyBtn = makeEl("copy-btn", "Copy");
  const expectedCommands = [
    "brew tap OwO-Workshop/owo",
    "brew install owo-core && owo doctor --fix && owo daemon install",
    "brew install --cask owo-mux owo-speak owo-macros",
  ].join(" &&\n");
  const commands = read("tests/verified-install.html").match(/<code id="install-cmd">([^<]*)<\/code>/)?.[1];
  assert.equal(commands, expectedCommands.replaceAll("&", "&amp;"));
  const installCmd = makeEl("install-cmd", commands.replaceAll("&amp;", "&"));

  const biomeBtns = [
    makeEl("biome-cozy", "Cozy Studio", false, { biome: "cozy" }),
    makeEl("biome-ocean", "Deep Ocean", false, { biome: "ocean" }),
    makeEl("biome-spooky", "Spooky", false, { biome: "spooky" }),
  ];

  const byId = new Map([
    ["mode-boring", boringBtn],
    ["mode-fun", funBtn],
    ["preview-boring", previewBoring],
    ["preview-fun", previewFun],
    ["buddy-stage", buddyStage],
    ["buddy-quip", buddyQuip],
    ["cam-theme", camTheme],
    ["copy-btn", copyBtn],
    ["install-cmd", installCmd],
  ]);

  let copied = "";
  let nextId = 1;
  const activeIntervals = new Map();
  const activeTimeouts = new Map();
  const rootEl = { dataset: {} };
  const context = {
    document: {
      documentElement: rootEl,
      getElementById: (id) => byId.get(id) ?? null,
      querySelectorAll: (sel) => (sel === "[data-biome]" ? biomeBtns : []),
    },
    navigator: {
      clipboard: {
        writeText: async (txt) => { copied = txt; },
      },
    },
    matchMedia: () => ({ matches: false }),
    setInterval: (fn, ms) => {
      const id = nextId++;
      activeIntervals.set(id, { fn, ms });
      return id;
    },
    clearInterval: (id) => { activeIntervals.delete(id); },
    setTimeout: (fn, ms) => {
      const id = nextId++;
      activeTimeouts.set(id, { fn, ms });
      return id;
    },
    clearTimeout: (id) => { activeTimeouts.delete(id); },
  };

  vm.runInNewContext(read("site.js"), context);

  // Zero timers should run on initial load (Boring mode default)
  assert.equal(activeIntervals.size, 0, "No intervals may run in default Boring mode");
  assert.equal(activeTimeouts.size, 0, "No timeouts may run in default Boring mode");

  // Toggle Fun mode on
  listeners.get("mode-fun:click")();
  assert.equal(rootEl.dataset.mode, "fun");
  assert.equal(funBtn.attrs["aria-pressed"], "true");
  assert.equal(boringBtn.attrs["aria-pressed"], "false");
  assert.equal(previewFun.hidden, false);
  assert.equal(previewBoring.hidden, true);
  assert.equal(previewFun.dataset.biome, "cozy");
  assert.ok(buddyQuip.textContent.length > 0, "Buddy quip must be populated in Fun mode");
  assert.equal(activeIntervals.size, 2, "Fun mode should start quip and biome auto-swap intervals");

  const cozyQuip = buddyQuip.textContent;

  // Click Deep Ocean biome button
  listeners.get("biome-ocean:click")();
  assert.equal(previewFun.dataset.biome, "ocean");
  assert.equal(biomeBtns[0].attrs["aria-pressed"], "false");
  assert.equal(biomeBtns[1].attrs["aria-pressed"], "true");
  assert.equal(biomeBtns[2].attrs["aria-pressed"], "false");
  assert.match(camTheme.textContent, /Deep Ocean/);
  assert.notEqual(buddyQuip.textContent, cozyQuip, "Switching biome must update buddy quip");
  const oceanQuip = buddyQuip.textContent;

  // Click Spooky biome button
  listeners.get("biome-spooky:click")();
  assert.equal(previewFun.dataset.biome, "spooky");
  assert.equal(biomeBtns[2].attrs["aria-pressed"], "true");
  assert.equal(biomeBtns[1].attrs["aria-pressed"], "false");
  assert.match(camTheme.textContent, /Spooky/);
  assert.notEqual(buddyQuip.textContent, oceanQuip, "Switching to Spooky must update buddy quip");

  // Click Cozy Studio biome button
  listeners.get("biome-cozy:click")();
  assert.equal(previewFun.dataset.biome, "cozy");
  assert.equal(biomeBtns[0].attrs["aria-pressed"], "true");
  assert.match(camTheme.textContent, /Cozy Studio/);

  // Toggle Boring mode back on -> clears all Fun timers cleanly
  listeners.get("mode-boring:click")();
  assert.equal(rootEl.dataset.mode, undefined);
  assert.equal(boringBtn.attrs["aria-pressed"], "true");
  assert.equal(funBtn.attrs["aria-pressed"], "false");
  assert.equal(previewFun.hidden, true);
  assert.equal(previewBoring.hidden, false);
  assert.equal(activeIntervals.size, 0, "Switching to Boring mode must clear all intervals");
  assert.equal(activeTimeouts.size, 0, "Switching to Boring mode must clear pending resume timeouts");

  await listeners.get("copy-btn:click")();
  assert.equal(copied, expectedCommands);
  assert.equal(copyBtn.textContent, "Copied");

  context.navigator.clipboard.writeText = async () => { throw new Error("denied"); };
  await listeners.get("copy-btn:click")();
  assert.equal(copyBtn.textContent, "Copy failed");
});

test("landing hero, mode chooser, instrument line, and trust strip are present", () => {
  const html = read("index.html");
  for (const snippet of [
    "Playfully Powerful.",
    "Boring is the default.",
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

test("The six tenets explain customer benefits and end with open source licensing", () => {
  const html = read("index.html");
  const tenetsIdx = html.indexOf("CORE TENETS");
  const lineIdx = html.indexOf("THE INSTRUMENT LINE");
  assert.ok(tenetsIdx !== -1, "Missing CORE TENETS section");
  assert.ok(lineIdx !== -1, "Missing THE INSTRUMENT LINE section");
  assert.ok(tenetsIdx < lineIdx, "CORE TENETS must appear before THE INSTRUMENT LINE");

  const tenetsSection = html.match(/<section\b[^>]*class="tenets"[^>]*>[\s\S]*?<\/section>/)?.[0];
  assert.ok(tenetsSection, "Missing <section class=\"tenets\">");
  const entries = [...tenetsSection.matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/g)].map(m => m[1]);
  const principles = [
    /Local and secure by design.*on your Mac.*telemetry/s,
    /Apple silicon.*Metal.*Neural Engine/s,
    /Supply-chain security.*by hand.*pin.*dependency versions.*risk/s,
    /One control interface.*OwO Control.*app.*command line.*coding agent/s,
    /Use any coding agent.*Codex.*Claude Code.*Antigravity.*shell/s,
    /Free and open source.*Apache-2.0.*MIT.*no subscription/s,
  ];
  assert.doesNotMatch(tenetsSection, /Command line first/i);
  assert.equal(entries.length, principles.length);
  for (const [i, entry] of entries.entries()) {
    assert.match(entry, principles[i]);
    assert.match(entry, /<h3>.+<\/h3>/);
    assert.match(entry, /<svg class="ticon"/);
  }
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

test("Fun preview has 3 interactive biome buttons, talking buddy bubble, and living biome scenes with reduced-motion fallback", () => {
  const html = read("index.html");
  const funPanel = html.match(/<article\b[^>]*id="preview-fun"[^>]*>[\s\S]*?<\/article>/)?.[0];
  assert.ok(funPanel, "Missing #preview-fun article");
  assert.match(funPanel, /\bdata-biome="cozy"/, "#preview-fun must default to data-biome=\"cozy\"");
  assert.match(funPanel, /\bid="buddy-quip"/, "Missing #buddy-quip speech bubble");

  for (const [biome, pressed, label] of [
    ["cozy", "true", "Cozy Studio"],
    ["ocean", "false", "Deep Ocean"],
    ["spooky", "false", "Spooky"],
  ]) {
    const btnRe = new RegExp(`<button\\b[^>]*data-biome="${biome}"[^>]*aria-pressed="${pressed}"[^>]*>[\\s\\S]*?${label}[\\s\\S]*?<\\/button>`);
    assert.match(funPanel, btnRe, `Missing interactive ${label} biome button with aria-pressed="${pressed}"`);
  }

  for (const cls of ["sc-cozy", "sc-ocean", "sc-spooky", "kelp", "sea-fish", "sea-jelly", "spider-rig", "pumpkin"]) {
    assert.ok(funPanel.includes(cls), `Missing Fun biome scene element class: ${cls}`);
  }

  const css = read("styles.css");
  for (const kf of ["kelpSway", "fishGlide", "jellyDrift", "spiderCrawl", "steamRise"]) {
    assert.match(css, new RegExp(`@keyframes\\s+${kf}\\b`), `Missing @keyframes ${kf} in styles.css`);
  }
  const rmBlock = css.match(/@media\s*\(\s*prefers-reduced-motion\s*:\s*reduce\s*\)\s*\{[\s\S]*?\n\}/)?.[0] ?? "";
  assert.match(rmBlock, /animation:\s*none\s*!important/, "Reduced-motion block must disable animations");
});
