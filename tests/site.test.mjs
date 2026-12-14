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

test("total site weight is under 30 KB and site.js stays under 40 LOC", () => {
  const totalBytes = size("index.html") + size("styles.css") + size("site.js");
  assert.ok(totalBytes < 30 * 1024, `Expected total site < 30 KB, got ${totalBytes} bytes`);

  const jsLines = read("site.js").trimEnd().split("\n").length;
  assert.ok(jsLines < 40, `Expected site.js < 40 LOC, got ${jsLines} lines`);
});

test("site.js toggles Fun/Boring mode and copies Homebrew command", async () => {
  const listeners = new Map();
  const makeEl = (id, textContent = "") => ({
    id,
    textContent,
    attrs: {},
    setAttribute(k, v) { this.attrs[k] = String(v); },
    addEventListener(evt, fn) { listeners.set(`${id}:${evt}`, fn); },
  });

  const modeBtn = makeEl("mode-toggle", "Fun");
  const copyBtn = makeEl("copy-btn", "Copy");
  const installCmd = makeEl("install-cmd", "brew tap OwO-Workshop/owo\nbrew install owo-core");
  const byId = new Map([
    ["mode-toggle", modeBtn],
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

  listeners.get("mode-toggle:click")();
  assert.equal(rootEl.dataset.mode, "fun");
  assert.equal(modeBtn.attrs["aria-pressed"], "true");

  listeners.get("mode-toggle:click")();
  assert.equal(rootEl.dataset.mode, undefined);
  assert.equal(modeBtn.attrs["aria-pressed"], "false");

  await listeners.get("copy-btn:click")();
  assert.equal(copied, installCmd.textContent);
  assert.equal(copyBtn.textContent, "Copied");

  context.navigator.clipboard.writeText = async () => { throw new Error("denied"); };
  await listeners.get("copy-btn:click")();
  assert.equal(copyBtn.textContent, "Copy failed");
});

test("Direction C duality hero, preview strip, instrument line, and trust strip are present", () => {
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
    "MIT Open Source (~/.owo/)",
    "Boring",
    "Fun &#10022;",
  ]) {
    assert.ok(html.includes(snippet), `Missing Direction C snippet: ${snippet}`);
  }
});

test("legal files include MIT license and Boreal Technology S.L. non-affiliation", () => {
  assert.match(read("LICENSE"), /MIT License/);
  const tm = read("TRADEMARK.md");
  assert.match(tm, /OWO Game/);
  assert.match(tm, /Boreal Technology S\.L\./);
});
