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
  for (const file of ["index.html", "site.js", "board.js", "whitepapers/reader.html", "whitepapers/reader.js", "whitepapers/WHITEPAPER.md", "whitepapers/reading-guide.md"]) {
    assert.doesNotMatch(read(file), retired, file);
  }
});

test("zero external CDN or remote asset URLs in HTML, CSS, JS, and product SVGs", () => {
  const html = read("index.html");
  const css = read("styles.css");
  const js = read("site.js");
  const board = read("board.js");

  assert.doesNotMatch(css, /https?:\/\/|url\(\s*['"]?\/\/|@import/i);
  assert.doesNotMatch(js, /https?:\/\//i);
  assert.doesNotMatch(board, /https?:\/\//i);
  assert.doesNotMatch(html, /<(?:script|link|img|video|audio|source|iframe)\b[^>]*(?:src|href)\s*=\s*["'](?:https?:)?\/\//i);
  assert.doesNotMatch(html, /<style\b|style\s*=/i);
  assert.doesNotMatch(js, /\binnerHTML\b|\bouterHTML\b|\binsertAdjacentHTML\b|style\s*=|\.style\b/i);
  assert.doesNotMatch(board, /\binnerHTML\b|\bouterHTML\b|\binsertAdjacentHTML\b|style\s*=|\.style\b/i);
});

test("all canonical public OwO-Workshop links including OwO Frame and Whitepapers are present", () => {
  const html = read("index.html");
  const requiredLinks = [
    "/whitepapers",
    "https://github.com/OwO-Workshop",
    "https://github.com/OwO-Workshop/homebrew-owo",
    "https://github.com/OwO-Workshop/owo-core",
    "https://github.com/OwO-Workshop/owo-speak",
    "https://github.com/OwO-Workshop/owo-macros",
    "https://github.com/OwO-Workshop/owo-frame",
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

  // Without an installer or OwOBiomes, site.js still initializes fail-safely without clipboard API.
  vm.runInNewContext(read("site.js"), {
    document: {
      documentElement: { dataset: {} },
      getElementById: () => null,
      querySelectorAll: () => [],
      addEventListener: () => {},
    },
    matchMedia: () => ({ matches: false }),
  });
});

test("verified installer preserves separate commands even when pasted on one line", () => {
  const html = read("tests/verified-install.html");
  const preview = read("index.html").replace(/  <div class="install">[^]*?(?=<\/section>)/, html);
  assert.ok(preview.includes(html), "index.html must support exact tests/verified-install.html drop-in swap");
  assert.ok(Buffer.byteLength(preview) + size("styles.css") + size("site.js") + size("board.js") < 80 * 1024);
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

test("zero legacy -v2, GPUI, or retired Fun/Boring copy across site and docs", () => {
  const files = ["index.html", "styles.css", "site.js", "board.js", "README.md", "TRADEMARK.md", "firebase.json"];
  for (const file of files) {
    const text = read(file);
    assert.doesNotMatch(text, /-v2\b/i, `Found -v2 reference in ${file}`);
    assert.doesNotMatch(text, /\bGPUI\b/i, `Found GPUI reference in ${file}`);
  }
  const retiredCopy = /Fun Mode|Boring Enterprise|Enterprise Boring|display\.mode/;
  for (const file of ["README.md", "index.html"]) {
    assert.doesNotMatch(read(file), retiredCopy, `Found retired Fun/Boring copy in ${file}`);
  }
});

test("total site weight stays lean and site.js stays under 95 LOC", () => {
  const landingBytes = size("index.html") + size("styles.css") + size("site.js") + size("board.js");
  assert.ok(landingBytes < 80 * 1024, `Expected landing payload < 80 KB, got ${landingBytes} bytes`);
  const fullBytes = landingBytes + size("biomes.css") + size("biomes.js");
  assert.ok(fullBytes < 105 * 1024, `Expected full landing+biomes payload < 105 KB, got ${fullBytes} bytes`);

  const jsLines = read("site.js").trimEnd().split("\n").length;
  assert.ok(jsLines < 95, `Expected site.js < 95 LOC, got ${jsLines} lines`);
});

test("landing page reuses shared biomes.css and biomes.js with top-right OwO Mux picker", () => {
  const html = read("index.html");
  assert.match(html, /<html\b[^>]*data-biome="owo-brass"[^>]*data-habitat="false"/);
  assert.doesNotMatch(html, /id="mode-boring"|id="mode-fun"/);

  const biomesCssIdx = html.indexOf('<link rel="stylesheet" href="/biomes.css">');
  const stylesCssIdx = html.indexOf('<link rel="stylesheet" href="styles.css">');
  assert.ok(biomesCssIdx !== -1 && stylesCssIdx > biomesCssIdx, "index.html must load /biomes.css before styles.css");

  const biomesJsIdx = html.indexOf('<script src="/biomes.js" defer></script>');
  const siteJsIdx = html.indexOf('<script src="site.js" defer></script>');
  const boardJsIdx = html.indexOf('<script src="board.js" defer></script>');
  assert.ok(biomesJsIdx !== -1 && siteJsIdx > biomesJsIdx && boardJsIdx > biomesJsIdx, "index.html must load /biomes.js before site.js and board.js");

  const topbar = html.match(/<header\b[^>]*class="topbar"[^>]*>[\s\S]*?<\/header>/)?.[0] ?? "";
  assert.ok(topbar.includes("data-mux-biome-picker"), "Topbar must mount top-right [data-mux-biome-picker]");
  assert.ok(topbar.includes('class="topbar-swag"'), "Topbar must include .topbar-swag for biome bunting/garland");

  const brassBtn = html.match(/<button\b[^>]*data-biome="owo-brass"[^>]*>/)?.[0];
  assert.ok(brassBtn, "Missing owo-brass inline biome swatch button");
  assert.match(brassBtn, /aria-pressed="true"/);

  // styles.css must not duplicate biome definitions or top-right picker rules owned by biomes.css
  const css = read("styles.css");
  assert.doesNotMatch(css, /@font-face\b/, "styles.css must reuse @font-face from biomes.css");
  assert.doesNotMatch(css, /html\[data-biome="halloween"\]/, "styles.css must reuse biome tokens from biomes.css");
  assert.doesNotMatch(css, /\.mux-biome-ctrl\b/, "styles.css must reuse picker styles from biomes.css");
});

function createLandingBiomeRig({ storedBiome = null, reducedMotion = false } = {}) {
  class FakeNode {
    constructor(tag, id = "", dataset = {}) {
      this.tagName = tag.toUpperCase();
      this.id = id;
      this.children = [];
      this.parentNode = null;
      this.attributes = new Map();
      this.dataset = { ...dataset };
      this.listeners = new Map();
      this.hidden = false;
      this._textContent = "";
      this._classes = new Set();
      this.classList = {
        add: (...names) => names.forEach((n) => this._classes.add(n)),
        remove: (...names) => names.forEach((n) => this._classes.delete(n)),
        toggle: (n, force) => {
          const on = force === undefined ? !this._classes.has(n) : Boolean(force);
          if (on) this._classes.add(n);
          else this._classes.delete(n);
          return on;
        },
        contains: (n) => this._classes.has(n),
      };
      for (const [k, v] of Object.entries(dataset)) {
        this.attributes.set(`data-${k.replace(/[A-Z]/g, (m) => "-" + m.toLowerCase())}`, String(v));
      }
    }
    get className() { return [...this._classes].join(" "); }
    set className(val) { this._classes = new Set(String(val).split(/\s+/).filter(Boolean)); }
    get textContent() { return this.children.length ? this._textContent + this.children.map((c) => c.textContent).join("") : this._textContent; }
    set textContent(val) { this._textContent = String(val); this.children = []; }
    setAttribute(k, v) {
      const val = String(v);
      this.attributes.set(k, val);
      if (k === "class") this.className = val;
      if (k === "hidden") this.hidden = true;
      if (k.startsWith("data-")) {
        const key = k.slice(5).replace(/-([a-z])/g, (_, ch) => ch.toUpperCase());
        this.dataset[key] = val;
      }
    }
    getAttribute(k) { return k === "class" ? this.className : (this.attributes.has(k) ? this.attributes.get(k) : null); }
    hasAttribute(k) { return this.attributes.has(k); }
    appendChild(child) { child.parentNode = this; this.children.push(child); return child; }
    replaceChildren(...nodes) { this.children = []; this._textContent = ""; nodes.forEach((n) => this.appendChild(n)); }
    contains(node) { let cur = node; while (cur) { if (cur === this) return true; cur = cur.parentNode; } return false; }
    addEventListener(evt, fn) { if (!this.listeners.has(evt)) this.listeners.set(evt, []); this.listeners.get(evt).push(fn); }
    async dispatch(evt, eventObj = {}) {
      const e = { target: this, preventDefault() {}, ...eventObj };
      for (const fn of this.listeners.get(evt) ?? []) await fn(e);
      return e;
    }
    focus() {}
    findAll(pred, out = []) { if (pred(this)) out.push(this); for (const c of this.children) c.findAll(pred, out); return out; }
    querySelector(sel) { return this.querySelectorAll(sel)[0] ?? null; }
    querySelectorAll(sel) {
      if (sel.startsWith(".")) return this.findAll((n) => n.classList.contains(sel.slice(1)));
      const m = sel.match(/^\[([a-z-]+)(?:="([^"]*)")?\]$/);
      if (m) return this.findAll((n) => (m[2] === undefined ? n.hasAttribute(m[1]) : n.getAttribute(m[1]) === m[2]));
      return [];
    }
  }

  const root = new FakeNode("html", "", { biome: "owo-brass", habitat: "false" });
  const pickerHost = new FakeNode("div");
  pickerHost.setAttribute("data-mux-biome-picker", "");

  const biomeName = new FakeNode("strong", "biome-name");
  biomeName.textContent = "OwO Brass";
  const biomeTag = new FakeNode("span", "biome-tag");
  biomeTag.textContent = "Quiet default";
  const buddyStage = new FakeNode("div", "buddy-stage");
  const buddyQuip = new FakeNode("span", "buddy-quip");
  const copyBtn = new FakeNode("button", "copy-btn");
  copyBtn.textContent = "Copy";

  const expectedCommands = [
    "brew tap OwO-Workshop/owo",
    "brew install owo-core && owo doctor --fix && owo daemon install",
    "brew install --cask owo-mux owo-speak owo-macros",
  ].join(" &&\n");
  const encodedCmds = read("tests/verified-install.html").match(/<code id="install-cmd">([^<]*)<\/code>/)?.[1];
  assert.equal(encodedCmds, expectedCommands.replaceAll("&", "&amp;"));
  const installCmd = new FakeNode("code", "install-cmd");
  installCmd.textContent = encodedCmds.replaceAll("&amp;", "&");

  const biomeBtns = ["owo-brass", "paper-light", "cozy-studio", "deep-ocean", "halloween", "ancient-temple"].map(
    (id) => new FakeNode("button", `b-${id}`, { biome: id })
  );

  const byId = new Map([
    ["biome-name", biomeName],
    ["biome-tag", biomeTag],
    ["buddy-stage", buddyStage],
    ["buddy-quip", buddyQuip],
    ["copy-btn", copyBtn],
    ["install-cmd", installCmd],
  ]);

  const docListeners = new Map();
  const storageMap = new Map();
  if (storedBiome !== null) storageMap.set("owo.biome", storedBiome);
  let copied = "";
  let nextId = 1;
  const activeIntervals = new Map();
  const activeTimeouts = new Map();

  class FakeCustomEvent {
    constructor(type, init = {}) {
      this.type = type;
      this.detail = init.detail;
      this.bubbles = Boolean(init.bubbles);
    }
  }

  const context = {
    document: {
      documentElement: root,
      createElement: (tag) => new FakeNode(tag),
      getElementById: (id) => byId.get(id) ?? null,
      querySelectorAll: (sel) => {
        if (sel === "[data-mux-biome-picker]") return [pickerHost];
        if (sel === 'button[data-biome], [role="button"][data-biome]') return biomeBtns;
        if (sel === "button[data-biome]") return biomeBtns;
        return [];
      },
      addEventListener: (evt, fn) => {
        if (!docListeners.has(evt)) docListeners.set(evt, []);
        docListeners.get(evt).push(fn);
      },
      dispatchEvent: (event) => {
        for (const fn of docListeners.get(event.type) ?? []) fn(event);
        return true;
      },
    },
    localStorage: {
      getItem: (k) => (storageMap.has(k) ? storageMap.get(k) : null),
      setItem: (k, v) => { storageMap.set(k, String(v)); },
    },
    navigator: { clipboard: { writeText: async (txt) => { copied = txt; } } },
    CustomEvent: FakeCustomEvent,
    matchMedia: () => ({ matches: Boolean(reducedMotion) }),
    setInterval: (fn, ms) => { const id = nextId++; activeIntervals.set(id, { fn, ms }); return id; },
    clearInterval: (id) => { activeIntervals.delete(id); },
    setTimeout: (fn, ms) => { const id = nextId++; activeTimeouts.set(id, { fn, ms }); return id; },
    clearTimeout: (id) => { activeTimeouts.delete(id); },
  };
  context.window = context;
  context.globalThis = context;

  vm.runInNewContext(read("biomes.js"), context);
  vm.runInNewContext(read("site.js"), context);

  return {
    root,
    pickerHost,
    biomeName,
    biomeTag,
    buddyStage,
    buddyQuip,
    copyBtn,
    biomeBtns,
    storageMap,
    activeIntervals,
    activeTimeouts,
    expectedCommands,
    context,
    getCopied: () => copied,
  };
}

test("site.js and biomes.js sync bidirectionally between top-right picker, inline swatches, Buddy diorama, and copy button", async () => {
  const rig = createLandingBiomeRig();

  // Quiet default OwO Brass runs zero intervals
  assert.equal(rig.root.dataset.biome, "owo-brass");
  assert.equal(rig.root.dataset.habitat, "false");
  assert.equal(rig.activeIntervals.size, 0, "No intervals may run on quiet default biome");

  // Selecting Halloween via top-right Mux picker syncs Buddy diorama + inline swatches + storage
  const halloweenOpt = rig.pickerHost.querySelector('[data-mux-biome="halloween"]');
  assert.ok(halloweenOpt);
  await halloweenOpt.dispatch("click");
  assert.equal(rig.root.dataset.biome, "halloween");
  assert.equal(rig.root.dataset.habitat, "true");
  assert.equal(rig.storageMap.get("owo.biome"), "halloween");
  assert.equal(rig.biomeName.textContent, "Halloween");
  assert.equal(rig.biomeTag.textContent, "Pumpkins + Bats");
  assert.match(rig.buddyStage.getAttribute("aria-label"), /Halloween/);
  assert.equal(rig.biomeBtns.find((b) => b.dataset.biome === "halloween").getAttribute("aria-pressed"), "true");
  assert.equal(rig.activeIntervals.size, 1, "Habitat biome starts quip rotation interval");
  const firstHalloweenQuip = rig.buddyQuip.textContent;
  assert.ok(firstHalloweenQuip.length > 0);

  // Interval rotates quip cleanly
  const [{ fn: tickQuip }] = [...rig.activeIntervals.values()];
  tickQuip();
  assert.notEqual(rig.buddyQuip.textContent, firstHalloweenQuip);

  // Clicking inline Deep Ocean swatch updates top-right picker trigger + diorama + storage
  const oceanBtn = rig.biomeBtns.find((b) => b.dataset.biome === "deep-ocean");
  await oceanBtn.dispatch("click");
  assert.equal(rig.root.dataset.biome, "deep-ocean");
  assert.equal(rig.storageMap.get("owo.biome"), "deep-ocean");
  assert.equal(rig.pickerHost.querySelector(".mux-biome-trigger-label").textContent, "Deep Ocean");
  assert.equal(rig.biomeName.textContent, "Deep Ocean");
  assert.equal(rig.biomeTag.textContent, "Kelp + Sonar");
  assert.equal(rig.activeIntervals.size, 1);

  // Clicking quiet Paper Light clears habitat intervals
  const paperBtn = rig.biomeBtns.find((b) => b.dataset.biome === "paper-light");
  await paperBtn.dispatch("click");
  assert.equal(rig.root.dataset.biome, "paper-light");
  assert.equal(rig.root.dataset.habitat, "false");
  assert.equal(rig.pickerHost.querySelector(".mux-biome-trigger-label").textContent, "Paper Light");
  assert.equal(rig.biomeName.textContent, "Paper Light");
  assert.match(rig.buddyStage.getAttribute("aria-label"), /Paper Light quiet biome/);
  assert.equal(rig.activeIntervals.size, 0, "Quiet biome must clear habitat intervals");

  // Copy button works and handles clipboard denial
  await rig.copyBtn.dispatch("click");
  assert.equal(rig.getCopied(), rig.expectedCommands);
  assert.equal(rig.copyBtn.textContent, "Copied");

  rig.context.navigator.clipboard.writeText = async () => { throw new Error("denied"); };
  await rig.copyBtn.dispatch("click");
  assert.equal(rig.copyBtn.textContent, "Copy failed");

  // Persisted habitat biome from /whitepapers restores immediately on load, respecting reduced-motion
  const restored = createLandingBiomeRig({ storedBiome: "ancient-temple", reducedMotion: false });
  assert.equal(restored.biomeName.textContent, "Ancient Temple");
  assert.equal(restored.biomeTag.textContent, "Torch + Moss");
  assert.equal(restored.activeIntervals.size, 1);

  const reduced = createLandingBiomeRig({ storedBiome: "ancient-temple", reducedMotion: true });
  assert.equal(reduced.biomeName.textContent, "Ancient Temple");
  assert.equal(reduced.activeIntervals.size, 0, "prefers-reduced-motion must suppress quip interval");
});

test("all 6 product logos are crisp 8-bit pixel cat SVGs with distinct colors and square frames", () => {
  const logos = [
    ["assets/icons/owo-line.svg", "#c8a86b"],
    ["assets/icons/owo-mux.svg", "#8b6fff"],
    ["assets/icons/owo-speak.svg", "#38d0d8"],
    ["assets/icons/owo-macros.svg", "#2ed49e"],
    ["assets/icons/owo-frame.svg", "#8db4ff"],
    ["assets/icons/owo-harness.svg", "#52d86a"],
  ];

  for (const [rel, color] of logos) {
    const svg = read(rel);
    assert.match(svg, /<svg\b[^>]*shape-rendering="crispEdges"/, `${rel} must set shape-rendering="crispEdges"`);
    assert.ok(svg.toLowerCase().includes(color), `${rel} must use signature color ${color}`);
    assert.doesNotMatch(svg, /<filter\b|<linearGradient\b|xlink:href|(?:href|src)\s*=\s*["'](?:https?:)?\/\/|url\(\s*["']?(?:https?:)?\/\//i, `${rel} must be pure crisp pixel SVG without gradients/filters or remote URLs`);
    assert.doesNotMatch(svg, /\brx\s*=\s*["']?[1-9]/i, `${rel} must stay square with no rounded corners`);
  }

  const html = read("index.html");
  assert.match(html, /class="bmark"[\s\S]*?<img class="bmark-img px" src="assets\/icons\/owo-line\.svg"/, "Topbar brand must use crisp 8-bit owo-line.svg with .px");
  for (const icon of ["owo-mux.svg", "owo-speak.svg", "owo-macros.svg", "owo-frame.svg", "owo-harness.svg"]) {
    assert.match(
      html,
      new RegExp(`<span class="pbox"><img class="picon px" src="assets/icons/${icon.replace(".", "\\.")}"`),
      `index.html must render ${icon} with .picon.px inside square .pbox`
    );
  }

  const css = read("styles.css");
  assert.match(css, /\.bmark\s*\{[^}]*border-radius:\s*0/s, ".bmark must use square 0px frame");
  assert.match(css, /\.pbox\s*\{[^}]*border-radius:\s*0/s, ".pbox must use square 0px frames");
  assert.match(css, /\.px\s*\{[^}]*image-rendering:\s*pixelated/s, ".px must enforce pixelated rendering");
});

test("landing hero, all 5 instruments, guarantees, and local canonical assets are present", () => {
  const html = read("index.html");
  for (const snippet of [
    "Playfully Powerful.",
    "The instrument line",
    "How we build OwO",
    "OwO Core &amp; Mux",
    "OwO Speak",
    "OwO Macros",
    "OwO Frame",
    "OwO Harness",
    "Zero Network (Zone B1)",
    "Apple Silicon Native (Metal + CoreML/ANE)",
    "Apache-2.0 / MIT Open Source (~/.owo/)",
    "MIT License",
    "TRADEMARK.md",
  ]) {
    assert.ok(html.includes(snippet), `Missing landing page snippet: ${snippet}`);
  }

  for (const rel of [
    "assets/owo-buddy.png",
    "assets/icons/owo-line.svg",
    "assets/icons/owo-mux.svg",
    "assets/icons/owo-speak.svg",
    "assets/icons/owo-macros.svg",
    "assets/icons/owo-frame.svg",
    "assets/icons/owo-harness.svg",
    "assets/fonts/sub-SpaceGrotesk-700.woff2",
    "assets/fonts/sub-JetBrainsMono-400.woff2",
  ]) {
    assert.ok(fs.existsSync(path.join(ROOT, rel)), `Missing canonical local asset: ${rel}`);
  }
});

test("legal files include MIT license and Boreal Technology S.L. non-affiliation", () => {
  assert.match(read("LICENSE"), /MIT License/);
  const tm = read("TRADEMARK.md");
  assert.match(tm, /OWO Game/);
  assert.match(tm, /Boreal Technology S\.L\./);
});

test("OwO Mux square/pixelated design uses 0px tile radius, pixelated sprites, 14 inline swatches, and safe reduced-motion guard", () => {
  const css = read("styles.css");
  assert.match(css, /url\(\s*["']?(?:\/)?assets\/owo-buddy\.png["']?\s*\)/);
  assert.match(css, /image-rendering\s*:\s*pixelated/);
  assert.match(css, /@keyframes\s+buddyFrames\b/);
  assert.match(css, /steps\(\s*8\s*\)/);
  assert.match(css, /@keyframes\s+buddyRoam\b/);

  const rmBlock = css.match(/@media\s*\(\s*prefers-reduced-motion\s*:\s*reduce\s*\)\s*\{[\s\S]*?\n\}/)?.[0] ?? "";
  assert.match(rmBlock, /animation:\s*none\s*!important/);
  assert.doesNotMatch(rmBlock, /\*[\s\S]*transform:\s*none/i, "Reduced-motion must not wildcard-clobber static scaleX(-1) or translateX(-50%) transforms");

  const html = read("index.html");
  const allBiomes = [
    "owo-brass", "slate-dark", "paper-light", "nord-clean",
    "cozy-studio", "deep-ocean", "halloween", "ancient-temple", "space",
    "sakura-shrine", "cyber-arcade", "enchanted-forest", "christmas", "fourth-of-july",
  ];
  for (const id of allBiomes) {
    assert.match(html, new RegExp(`<button[^>]*data-biome="${id}"`), `Missing inline biome swatch button for ${id}`);
  }
});

test("The six tenets explain customer benefits and end with open source licensing", () => {
  const html = read("index.html");
  const tenetsSection = html.match(/<section\b[^>]*class="[^"]*\btenets\b[^"]*"[^>]*>[\s\S]*?<\/section>/)?.[0];
  assert.ok(tenetsSection, "Missing tenets section");
  const entries = [...tenetsSection.matchAll(/<li\b[^>]*>([\s\S]*?)<\/li>/g)].map((m) => m[1]);
  const principles = [
    /Local and secure by design.*on your Mac.*telemetry/s,
    /Apple silicon.*Metal.*Neural Engine/s,
    /Supply-chain security.*by hand.*pin.*dependency versions.*risk/s,
    /One control interface.*OwO Control.*app.*command line.*coding agent/s,
    /Use any coding agent.*Codex.*Claude Code.*Antigravity.*shell/s,
    /Free and open source.*Apache-2.0.*MIT.*no subscription/s,
  ];
  assert.equal(entries.length, principles.length);
  for (const [i, entry] of entries.entries()) {
    assert.match(entry, principles[i]);
    assert.match(entry, /<h3>.+<\/h3>/);
    assert.match(entry, /<svg class="ticon"[^>]*viewBox="0 0 16 16"[^>]*shape-rendering="crispEdges"/);
  }
});

test("each of the 5 product cards includes a bespoke square inline SVG schematic diagram", () => {
  const html = read("index.html");
  const lineSection = html.match(/<section\b[^>]*class="[^"]*\bline\b[^"]*"[^>]*>[\s\S]*?<\/section>/)?.[0];
  assert.ok(lineSection, "Missing instrument line section");

  const cards = lineSection.match(/<a\b[^>]*class="[^"]*\bcard\b[\s\S]*?<\/a>/g) ?? [];
  assert.equal(cards.length, 5, `Expected 5 product cards, got ${cards.length}`);

  for (const [i, card] of cards.entries()) {
    const diags = card.match(/<svg\b[^>]*class="pdiag"[^>]*viewBox="0 0 420 132"[^>]*>[\s\S]*?<\/svg>/g) ?? [];
    assert.equal(diags.length, 1, `Product card #${i + 1} must contain exactly 1 inline SVG diagram`);
    assert.doesNotMatch(diags[0], /\brx=/i, `Product schematic #${i + 1} must keep square corners`);
  }

  for (const label of ["owod.sock", "CoreML / ANE", "Speak", "Ticket", "AXUIElement", "Parallel", "Verified", "0 open debt"]) {
    assert.ok(lineSection.includes(label), `Missing product diagram label: ${label}`);
  }
});

test("biome switcher buttons use real pixel icons including Halloween pumpkin art", () => {
  const html = read("index.html");
  assert.match(html, /data-biome="halloween"[^>]*><img[^>]*src="assets\/biomes\/halloween\/jack_o_lantern_a\.png"/);
  assert.match(html, /data-biome="cozy-studio"[^>]*><img[^>]*src="assets\/biomes\/cozy-studio\/prop_left_a\.png"/);
  assert.match(html, /data-biome="deep-ocean"[^>]*><img[^>]*src="assets\/biomes\/deep-ocean\/jellyfish_0\.png"/);
  assert.match(html, /data-biome="ancient-temple"[^>]*><img[^>]*src="assets\/biomes\/ancient-temple\/torch_a\.png"/);
  assert.match(html, /data-biome="sakura-shrine"[^>]*><img[^>]*src="assets\/biomes\/sakura-shrine\/lantern\.png"/);
  assert.match(html, /data-biome="enchanted-forest"[^>]*><img[^>]*src="assets\/biomes\/enchanted-forest\/mushroom_cluster\.png"/);
  assert.match(html, /data-biome="fourth-of-july"[^>]*><img[^>]*src="assets\/biomes\/fourth-of-july\/sparkler_a\.png"/);
});

test("FigJam system & product map sits under How we build OwO, links to /whitepapers, frames all 5 viewpoints without clipping, and supports pan, zoom, and node inspection", () => {
  const html = read("index.html");
  const tenetsIdx = html.indexOf("How we build OwO");
  const boardIdx = html.indexOf("System &amp; product map");
  assert.ok(tenetsIdx !== -1 && boardIdx !== -1 && boardIdx > tenetsIdx, "System map must appear under How we build OwO");
  const boardSection = html.match(/<section\b[^>]*class="[^"]*\bboard-tile\b[^"]*"[^>]*>[\s\S]*?<\/section>/)?.[0] ?? "";
  assert.match(boardSection, /class="board-link"[^>]*href="\/whitepapers"/, "FigJam board footer CTA must link to /whitepapers");
  assert.match(boardSection, /id="board-note"[^>]*aria-live="polite"/, "#board-note must announce updates politely");
  assert.doesNotMatch(boardSection, /id="board-canvas"[^>]*tabindex="0"/, "#board-canvas must not be a dead Tab stop");
  const fjNodes = boardSection.match(/<g class="fj-node[^"]*"[^>]*>/g) ?? [];
  assert.equal(fjNodes.length, 14);
  for (const tag of fjNodes) {
    assert.match(tag, /role="button"/);
    assert.match(tag, /aria-pressed="(?:true|false)"/);
  }

  const listeners = new Map();
  const makeNode = (id, dataset = {}) => ({
    id,
    dataset,
    attrs: {},
    textContent: "",
    children: [],
    classList: { set: new Set(), add(c) { this.set.add(c); }, remove(c) { this.set.delete(c); }, toggle(c, v) { v ? this.set.add(c) : this.set.delete(c); } },
    setAttribute(k, v) { this.attrs[k] = String(v); },
    addEventListener(evt, fn) { listeners.set(`${id}:${evt}`, fn); },
    getBoundingClientRect: () => ({ left: 0, top: 0, width: 1000, height: 500 }),
    setPointerCapture() { throw new Error("synthetic pointer"); },
    releasePointerCapture() { throw new Error("already released"); },
    append(...items) { this.children.push(...items); this.textContent = this.children.map((x) => typeof x === "string" ? x : x.textContent).join(""); },
  });

  const canvas = makeNode("board-canvas");
  const svg = makeNode("board-svg");
  const pct = makeNode("z-pct");
  const note = makeNode("board-note");
  const zIn = makeNode("z-in"), zOut = makeNode("z-out"), zFit = makeNode("z-fit");
  const presets = {
    all: { x: 0, y: 0, w: 1200, h: 660 },
    control: { x: 16, y: 18, w: 784, h: 312 },
    silicon: { x: 24, y: 332, w: 416, h: 306 },
    input: { x: 404, y: 332, w: 392, h: 306 },
    harness: { x: 804, y: 18, w: 380, h: 622 },
  };
  const viewNodes = Object.keys(presets).map((k) => makeNode(`v-${k}`, { view: k }));
  const nBus = makeNode("n-bus", { node: "bus" });
  const nFrame = makeNode("n-frame", { node: "frame" });
  svg.querySelectorAll = () => [nBus, nFrame];
  const byId = new Map([["board-canvas", canvas], ["board-svg", svg], ["z-pct", pct], ["board-note", note], ["z-in", zIn], ["z-out", zOut], ["z-fit", zFit]]);

  vm.runInNewContext(read("board.js"), {
    document: {
      getElementById: (id) => byId.get(id) ?? null,
      querySelectorAll: (sel) => (sel === "[data-view]" ? viewNodes : []),
      createElement: (tag) => ({ tag, textContent: "" }),
    },
  });

  const parseVB = () => svg.attrs.viewBox.split(" ").map(Number);

  assert.equal(pct.textContent, "100%");
  // Every focus viewpoint must fully enclose its target bounds without clipping
  for (const [name, target] of Object.entries(presets)) {
    listeners.get(`v-${name}:click`)();
    const [vx, vy, vw, vh] = parseVB();
    assert.ok(vx <= target.x + 0.5 && vy <= target.y + 0.5, `${name} clipped top/left: ${svg.attrs.viewBox}`);
    assert.ok(vx + vw >= target.x + target.w - 0.5 && vy + vh >= target.y + target.h - 0.5, `${name} clipped bottom/right: ${svg.attrs.viewBox}`);
    assert.equal(viewNodes.find((v) => v.dataset.view === name).attrs["aria-pressed"], "true");
  }

  // Zoom in, zoom out, wheel zoom, and fit
  listeners.get("v-control:click")();
  const beforeZoom = parseInt(pct.textContent, 10);
  listeners.get("z-in:click")();
  assert.ok(parseInt(pct.textContent, 10) > beforeZoom);
  listeners.get("z-out:click")();
  assert.equal(parseInt(pct.textContent, 10), beforeZoom);

  let wheelPrevented = false;
  listeners.get("board-canvas:wheel")({ ctrlKey: true, deltaY: -100, clientX: 500, clientY: 250, preventDefault() { wheelPrevented = true; } });
  assert.equal(wheelPrevented, true);
  assert.ok(parseInt(pct.textContent, 10) > beforeZoom);

  listeners.get("z-fit:click")();
  assert.equal(pct.textContent, "100%");

  // Pointer drag pans cleanly, handles throwing capture, clears active view, and suppresses trailing click
  const [x0, y0] = parseVB();
  listeners.get("board-canvas:pointerdown")({ button: 0, pointerId: 1, clientX: 200, clientY: 200 });
  listeners.get("board-canvas:pointermove")({ pointerId: 1, pointerType: "mouse", buttons: 1, clientX: 250, clientY: 230 });
  assert.ok(canvas.classList.set.has("dragging"));
  assert.equal(viewNodes[0].attrs["aria-pressed"], "false");
  const [x1, y1] = parseVB();
  assert.ok(x1 < x0 && y1 < y0, "Dragging right/down must pan viewBox left/up");
  listeners.get("board-canvas:pointerup")({ pointerId: 1 });
  assert.equal(canvas.classList.set.has("dragging"), false);
  listeners.get("n-frame:click")();
  assert.equal(note.textContent, "", "Click immediately following drag must be suppressed");

  // pointercancel does not select a node; stuck mouse drag with buttons=0 resets cleanly
  listeners.get("board-canvas:pointerdown")({ button: 0, pointerId: 2, clientX: 100, clientY: 100 });
  listeners.get("board-canvas:pointercancel")({ pointerId: 2 });
  assert.equal(note.textContent, "");

  listeners.get("board-canvas:pointerdown")({ button: 0, pointerId: 3, clientX: 100, clientY: 100 });
  listeners.get("board-canvas:pointermove")({ pointerId: 3, pointerType: "mouse", buttons: 0, clientX: 180, clientY: 180 });
  assert.equal(canvas.classList.set.has("dragging"), false);

  // Direct click and keyboard Enter both inspect nodes and sync aria-pressed
  listeners.get("n-frame:click")();
  assert.match(note.textContent, /OwO Frame/);
  assert.equal(nFrame.attrs["aria-pressed"], "true");
  assert.equal(nBus.attrs["aria-pressed"], "false");

  listeners.get("n-bus:keydown")({ key: "Enter", preventDefault() {} });
  assert.match(note.textContent, /OwO Control Brain/);
  assert.equal(nBus.attrs["aria-pressed"], "true");
  assert.equal(nFrame.attrs["aria-pressed"], "false");
});

test("/dont-do-that static page renders exact message under strict CSP", () => {
  const html = read("dont-do-that/index.html");
  const css = read("dont-do-that/style.css");
  const firebase = JSON.parse(read("firebase.json"));
  const head = html.match(/<head>[\s\S]*?<\/head>/i)?.[0] ?? "";
  const previewTags = (head.match(/<(?:title>[\s\S]*?<\/title>|meta\b[^>]*>)/gi) ?? []).join("\n");

  assert.ok(html.includes("<h1>WHY DID YOU CLICK ON THIS ALLI BEAR??!?</h1>"));
  assert.match(previewTags, /<title>OwO Workshop<\/title>/);
  assert.match(previewTags, /<meta\s+property="og:title"\s+content="OwO Workshop">/);
  assert.match(previewTags, /<meta\s+property="og:description"\s+content="[^"]+">/);
  assert.doesNotMatch(previewTags, /don'?t[\s-]?do[\s-]?that|alli\s*bear/i);
  assert.match(html, /<meta\s+name="robots"\s+content="noindex,\s*nofollow">/i);
  assert.ok(html.includes('<link rel="stylesheet" href="/biomes.css">'));
  assert.ok(html.includes('<link rel="stylesheet" href="/dont-do-that/style.css">'));
  assert.doesNotMatch(html, /<style\b|style\s*=|<script\b/i);
  assert.doesNotMatch(html, /<(?:link|img|video|audio|source|iframe)\b[^>]*(?:src|href)\s*=\s*["'](?:https?:)?\/\//i);
  assert.doesNotMatch(css, /https?:\/\/|url\(\s*['"]?\/\/|@import/i);
  assert.ok(!firebase.hosting.ignore.some((p) => /^dont-do-that(?:\/|$)/.test(p)));
});
