import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import vm from "node:vm";

const ROOT = path.resolve(import.meta.dirname, "..");
const read = (rel) => fs.readFileSync(path.join(ROOT, rel), "utf8");
const PNG_MAGIC = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];

const QUIET_BIOMES = ["owo-brass", "slate-dark", "paper-light", "nord-clean"];
const HABITAT_BIOMES = [
  "cozy-studio",
  "deep-ocean",
  "halloween",
  "ancient-temple",
  "space",
  "sakura-shrine",
  "cyber-arcade",
  "enchanted-forest",
  "christmas",
  "fourth-of-july",
];
const ALL_BIOMES = [...QUIET_BIOMES, ...HABITAT_BIOMES];

const REQUIRED_ORNAMENTS = [
  "ancient-temple/side_vine.png",
  "ancient-temple/vine_corner.png",
  "ancient-temple/torch_a.png",
  "ancient-temple/torch_b.png",
  "enchanted-forest/forest_roots.png",
  "enchanted-forest/mushroom_cluster.png",
  "halloween/spiderweb_corner.png",
  "halloween/jack_o_lantern_a.png",
  "halloween/jack_o_lantern_b.png",
  "halloween/bat.png",
  "halloween/spider_0.png",
  "halloween/spider_1.png",
  "deep-ocean/kelp_0.png",
  "deep-ocean/kelp_2.png",
  "deep-ocean/kelp_4.png",
  "deep-ocean/kelp_6.png",
  "deep-ocean/coral_cluster.png",
  "deep-ocean/fish_0.png",
  "deep-ocean/fish_1.png",
  "deep-ocean/jellyfish_0.png",
  "deep-ocean/jellyfish_1.png",
  "christmas/snow_cap.png",
  "christmas/pine_garland_swag.png",
  "fourth-of-july/bunting_swag.png",
  "fourth-of-july/sparkler_a.png",
  "fourth-of-july/sparkler_b.png",
  "cyber-arcade/arcade_strip.png",
  "cyber-arcade/arcade_heart.png",
  "cyber-arcade/arcade_coin.png",
  "cozy-studio/brass_screw.png",
  "cozy-studio/pegboard_tile.png",
  "space/pcb_corner.png",
  "sakura-shrine/shoji_corner.png",
  "sakura-shrine/lantern.png",
];

function createFakeDom({
  storedBiome = null,
  throwOnStorage = false,
  reducedMotion = false,
  initialBiome = null,
  pickerCount = 1,
} = {}) {
  let activeElement = null;
  class FakeNode {
    constructor(tag) {
      this.tagName = tag.toUpperCase();
      this.children = [];
      this.parentNode = null;
      this.attributes = new Map();
      this.dataset = {};
      this.listeners = new Map();
      this.hidden = false;
      this.focused = false;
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
    }

    get className() {
      return [...this._classes].join(" ");
    }

    set className(val) {
      this._classes = new Set(String(val).split(/\s+/).filter(Boolean));
    }

    get textContent() {
      if (this.children.length === 0) return this._textContent;
      return this._textContent + this.children.map((c) => c.textContent).join("");
    }

    set textContent(val) {
      this._textContent = String(val);
      this.children = [];
    }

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

    getAttribute(k) {
      if (k === "class") return this.className;
      return this.attributes.has(k) ? this.attributes.get(k) : null;
    }

    hasAttribute(k) {
      return this.attributes.has(k);
    }

    appendChild(child) {
      child.parentNode = this;
      this.children.push(child);
      return child;
    }

    replaceChildren(...nodes) {
      this.children = [];
      this._textContent = "";
      for (const node of nodes) this.appendChild(node);
    }

    contains(node) {
      let cur = node;
      while (cur) {
        if (cur === this) return true;
        cur = cur.parentNode;
      }
      return false;
    }

    addEventListener(evt, fn) {
      if (!this.listeners.has(evt)) this.listeners.set(evt, []);
      this.listeners.get(evt).push(fn);
    }

    dispatch(evt, eventObj = {}) {
      const e = { target: this, prevented: false, preventDefault() { this.prevented = true; }, ...eventObj };
      for (const fn of this.listeners.get(evt) ?? []) fn(e);
      return e;
    }

    focus() {
      this.focused = true;
      activeElement = this;
    }

    findAll(pred, out = []) {
      if (pred(this)) out.push(this);
      for (const c of this.children) c.findAll(pred, out);
      return out;
    }

    querySelector(sel) {
      return this.querySelectorAll(sel)[0] ?? null;
    }

    querySelectorAll(sel) {
      if (sel.startsWith(".")) {
        const cls = sel.slice(1);
        return this.findAll((n) => n.classList.contains(cls));
      }
      const attrMatch = sel.match(/^\[([a-z-]+)(?:="([^"]*)")?\]$/);
      if (attrMatch) {
        const [, attr, val] = attrMatch;
        return this.findAll((n) => (val === undefined ? n.hasAttribute(attr) : n.getAttribute(attr) === val));
      }
      return [];
    }
  }

  const root = new FakeNode("html");
  if (initialBiome) root.dataset.biome = initialBiome;
  const hosts = Array.from({ length: pickerCount }, () => {
    const h = new FakeNode("div");
    h.setAttribute("data-mux-biome-picker", "");
    return h;
  });
  const host = hosts[0];
  const externalBtn = new FakeNode("button");
  externalBtn.setAttribute("data-biome", "halloween");
  externalBtn.setAttribute("aria-pressed", "false");
  const externalArticle = new FakeNode("article");
  externalArticle.setAttribute("data-biome", "halloween");
  const outsideNode = new FakeNode("main");

  const docListeners = new Map();
  const dispatchedEvents = [];
  const doc = {
    documentElement: root,
    get activeElement() {
      return activeElement;
    },
    set activeElement(el) {
      activeElement = el;
    },
    createElement: (tag) => new FakeNode(tag),
    querySelectorAll: (sel) => {
      if (sel === "[data-mux-biome-picker]") return hosts;
      if (sel === 'button[data-biome], [role="button"][data-biome]') return [externalBtn];
      if (sel === "[data-biome]") return [externalBtn, externalArticle];
      return [];
    },
    addEventListener: (evt, fn) => {
      if (!docListeners.has(evt)) docListeners.set(evt, []);
      docListeners.get(evt).push(fn);
    },
    dispatchEvent: (event) => {
      dispatchedEvents.push(event);
      for (const fn of docListeners.get(event.type) ?? []) fn(event);
      return true;
    },
  };

  const storageMap = new Map();
  if (storedBiome !== null) storageMap.set("owo.biome", storedBiome);
  const localStorage = throwOnStorage
    ? {
        getItem() { throw new Error("SecurityError: storage denied"); },
        setItem() { throw new Error("SecurityError: storage denied"); },
      }
    : {
        getItem: (k) => (storageMap.has(k) ? storageMap.get(k) : null),
        setItem: (k, v) => { storageMap.set(k, String(v)); },
      };

  const intervals = [];
  const timeouts = [];
  class FakeCustomEvent {
    constructor(type, init = {}) {
      this.type = type;
      this.detail = init.detail;
      this.bubbles = Boolean(init.bubbles);
    }
  }

  const context = {
    document: doc,
    localStorage,
    CustomEvent: FakeCustomEvent,
    matchMedia: reducedMotion === null ? undefined : () => ({ matches: Boolean(reducedMotion) }),
    setInterval: (...args) => { intervals.push(args); return intervals.length; },
    setTimeout: (...args) => { timeouts.push(args); return timeouts.length; },
    clearInterval: () => {},
    clearTimeout: () => {},
  };
  context.window = context;
  context.globalThis = context;

  vm.runInNewContext(read("biomes.js"), context);

  return {
    root,
    host,
    hosts,
    externalBtn,
    externalArticle,
    outsideNode,
    doc,
    docListeners,
    dispatchedEvents,
    storageMap,
    intervals,
    timeouts,
    api: context.OwOBiomes,
    fireDoc(evt, eventObj) {
      for (const fn of docListeners.get(evt) ?? []) fn(eventObj);
    },
  };
}

test("AGENTS.md configures Ticket runbook and firebase.json ignores AGENTS.md", () => {
  const agents = read("AGENTS.md");
  assert.match(agents, /## Ticket runbook/);
  assert.match(agents, /Merge level:\s*`?Free rein`?/i);
  assert.match(agents, /Deploy method:\s*`?firebase deploy --only hosting`?/i);
  assert.match(agents, /Merge deploys:\s*`?no`?/i);
  assert.match(agents, /Autonomous deploy:\s*`?no`?/i);
  assert.match(agents, /Shared\/critical-path code:.*biomes\.css.*biomes\.js/i);

  const firebase = JSON.parse(read("firebase.json"));
  assert.ok(firebase.hosting.ignore.includes("AGENTS.md"), "firebase.json must ignore AGENTS.md");
});

test("all 10 habitat biome packs, fonts, and icons exist with valid PNG headers", () => {
  let pngCount = 0;
  for (const id of HABITAT_BIOMES) {
    const dir = path.join(ROOT, "assets", "biomes", id);
    assert.ok(fs.existsSync(dir), `Missing biome directory: assets/biomes/${id}`);
    for (const base of ["habitat_ground.png", "prop_left_a.png", "prop_left_b.png", "prop_right_a.png", "prop_right_b.png"]) {
      assert.ok(fs.existsSync(path.join(dir, base)), `Missing ${id}/${base}`);
    }
    const entries = fs.readdirSync(dir).filter((f) => f.endsWith(".png"));
    for (const entry of entries) {
      const full = path.join(dir, entry);
      const buf = fs.readFileSync(full);
      assert.ok(buf.length > 8, `Empty PNG: ${id}/${entry}`);
      assert.deepEqual([...buf.subarray(0, 8)], PNG_MAGIC, `Invalid PNG magic header: ${id}/${entry}`);
      pngCount += 1;
    }
  }
  assert.equal(pngCount, 84, `Expected 84 biome PNGs, got ${pngCount}`);

  for (const rel of REQUIRED_ORNAMENTS) {
    assert.ok(fs.existsSync(path.join(ROOT, "assets", "biomes", rel)), `Missing ornament: assets/biomes/${rel}`);
  }

  for (const font of [
    "assets/fonts/sub-SpaceGrotesk-700.woff2",
    "assets/fonts/sub-JetBrainsMono-400.woff2",
    "assets/fonts/OFL-SpaceGrotesk.txt",
    "assets/fonts/OFL-JetBrainsMono.txt",
  ]) {
    assert.ok(fs.statSync(path.join(ROOT, font)).size > 0, `Missing font asset: ${font}`);
  }

  const framePng = fs.readFileSync(path.join(ROOT, "assets/icons/owo-frame.png"));
  assert.deepEqual([...framePng.subarray(0, 8)], PNG_MAGIC, "assets/icons/owo-frame.png must be a valid PNG");
  for (const icon of ["owo-mux.svg", "owo-speak.svg", "owo-macros.svg", "owo-harness.svg", "owo-line.svg"]) {
    assert.ok(fs.statSync(path.join(ROOT, "assets/icons", icon)).size > 0, `Missing icon: ${icon}`);
  }
});

test("biomes.css defines all 14 biomes, root-relative local assets, Mux chrome, picker styles, and reduced-motion guard", () => {
  const css = read("biomes.css");
  assert.doesNotMatch(css, /https?:\/\/|url\(\s*['"]?\/\/|@import/i, "biomes.css must not load external resources");
  assert.doesNotMatch(css, /-v2\b/i, "biomes.css must not contain -v2");
  assert.doesNotMatch(css, /\bGPUI\b/i, "biomes.css must not contain GPUI");

  for (const id of ALL_BIOMES.filter((b) => b !== "owo-brass")) {
    assert.ok(css.includes(`html[data-biome="${id}"]`), `Missing biome block in biomes.css: ${id}`);
  }

  const urls = [...css.matchAll(/url\(\s*["']?([^"')]+)["']?\s*\)/g)].map((m) => m[1]);
  assert.ok(urls.length >= 60, `Expected biome & font url() rules, found ${urls.length}`);
  for (const u of urls) {
    assert.ok(u.startsWith("/assets/"), `Asset URL in biomes.css must be root-relative (/assets/...): ${u}`);
    assert.ok(fs.existsSync(path.join(ROOT, u.slice(1))), `Broken asset URL in biomes.css: ${u}`);
  }

  for (const snippet of [
    "image-rendering: pixelated",
    ".topbar",
    ".topbar-swag",
    ".tile",
    ".orn-side-l",
    ".mux-biome-ctrl",
    ".mux-biome-step",
    ".mux-biome-trigger",
    ".mux-biome-pop",
    ".mux-biome-grid",
    ".mux-biome-opt",
    "@keyframes barFlicker",
    "@keyframes kelpPanels",
  ]) {
    assert.ok(css.includes(snippet), `Missing required CSS rule in biomes.css: ${snippet}`);
  }

  const rmBlock = css.match(/@media\s*\(\s*prefers-reduced-motion\s*:\s*reduce\s*\)\s*\{[\s\S]*?\n\}/)?.[0] ?? "";
  assert.match(rmBlock, /animation:\s*none\s*!important/, "biomes.css reduced-motion must disable animations");
  assert.match(rmBlock, /transition:\s*none\s*!important/, "biomes.css reduced-motion must disable transitions");
  assert.doesNotMatch(rmBlock, /transform:\s*none/i, "biomes.css reduced-motion must preserve static scaleX(-1) mirroring");
  assert.match(css, /@media\s*\(\s*max-width\s*:\s*1280px\s*\)\s*\{[\s\S]*?\.topbar::before,\s*\.topbar::after\s*\{\s*display:\s*none;\s*\}/, "Narrow viewports must hide topbar side sprites so they never overlap the picker");
  assert.match(css, /--b-bar-w:\s*0px;\s*--b-bar-h:\s*0px;/, "Default quiet biomes must not allocate empty topbar ornament boxes");
});

test("biomes.js is strict-CSP clean, zero external URLs, zero inline style, and resolves every local icon", () => {
  const js = read("biomes.js");
  assert.doesNotMatch(js, /https?:\/\//i, "biomes.js must not contain external URLs");
  assert.doesNotMatch(js, /\binnerHTML\b|\bouterHTML\b|\binsertAdjacentHTML\b/i, "biomes.js must use DOM APIs instead of innerHTML");
  assert.doesNotMatch(js, /style\s*=|\.style\b|<style\b/i, "biomes.js must not set inline styles");
  assert.doesNotMatch(js, /-v2\b/i, "biomes.js must not contain -v2");
  assert.doesNotMatch(js, /\bGPUI\b/i, "biomes.js must not contain GPUI");

  const assetRefs = [...js.matchAll(/["'](\/assets\/[^"']+)["']/g)].map((m) => m[1]);
  assert.equal(assetRefs.length, ALL_BIOMES.length, "Expected 14 biome pixel-art icon paths in biomes.js");
  for (const ref of assetRefs) {
    assert.ok(fs.existsSync(path.join(ROOT, ref.slice(1))), `Broken icon asset in biomes.js: ${ref}`);
  }
});

test("biomes.js mounts OwO Mux picker, switches all 14 biomes, wraps prev/next, and dispatches owo:biomechange", () => {
  const fx = createFakeDom();
  assert.equal(fx.intervals.length, 0, "biomes.js must not start intervals");
  assert.equal(fx.timeouts.length, 0, "biomes.js must not start timeouts");

  assert.equal(fx.root.dataset.biome, "owo-brass");
  assert.equal(fx.root.dataset.habitat, "false");
  assert.equal(fx.api.BIOMES.length, 14);
  assert.deepEqual(Array.from(fx.api.BIOMES, (b) => b.id), ALL_BIOMES);

  const prevBtn = fx.host.querySelector('[data-mux-step="prev"]');
  const nextBtn = fx.host.querySelector('[data-mux-step="next"]');
  const trigger = fx.host.querySelector(".mux-biome-trigger");
  const pop = fx.host.querySelector(".mux-biome-pop");
  const opts = fx.host.querySelectorAll(".mux-biome-opt");

  assert.ok(prevBtn && nextBtn && trigger && pop, "Picker controls must mount cleanly");
  assert.equal(opts.length, 14, "Popover must render all 14 biome options");
  assert.equal(pop.hidden, true, "Popover starts hidden");
  assert.equal(trigger.getAttribute("aria-expanded"), "false");

  // Verify zero inline style attributes anywhere in mounted subtree
  for (const node of fx.host.findAll(() => true)) {
    assert.equal(node.hasAttribute("style"), false, `Unexpected inline style on <${node.tagName}>`);
  }

  // Wrapping prev from index 0 (owo-brass) -> index 13 (fourth-of-july)
  prevBtn.dispatch("click");
  assert.equal(fx.root.dataset.biome, "fourth-of-july");
  assert.equal(fx.root.dataset.habitat, "true");
  assert.equal(fx.storageMap.get("owo.biome"), "fourth-of-july");

  // Wrapping next from index 13 (fourth-of-july) -> index 0 (owo-brass)
  nextBtn.dispatch("click");
  assert.equal(fx.root.dataset.biome, "owo-brass");
  assert.equal(fx.root.dataset.habitat, "false");

  // Walk all 14 biomes with next button
  const visited = [];
  for (let i = 0; i < 14; i += 1) {
    visited.push(fx.api.getBiome().id);
    nextBtn.dispatch("click");
  }
  assert.deepEqual(visited, ALL_BIOMES);
  assert.equal(fx.api.getBiome().id, "owo-brass");

  // Open popover, select Halloween, verify event + external button sync + popover closes
  trigger.dispatch("click");
  assert.equal(pop.hidden, false);
  assert.equal(trigger.getAttribute("aria-expanded"), "true");

  const halloweenOpt = opts.find((el) => el.getAttribute("data-mux-biome") === "halloween");
  assert.ok(halloweenOpt);
  halloweenOpt.dispatch("click");

  assert.equal(fx.root.dataset.biome, "halloween");
  assert.equal(fx.root.dataset.habitat, "true");
  assert.equal(fx.storageMap.get("owo.biome"), "halloween");
  assert.equal(pop.hidden, true);
  assert.equal(trigger.getAttribute("aria-expanded"), "false");
  assert.equal(trigger.focused, true);
  assert.equal(halloweenOpt.getAttribute("aria-pressed"), "true");
  assert.equal(fx.externalBtn.getAttribute("aria-pressed"), "true");
  assert.equal(fx.externalArticle.hasAttribute("aria-pressed"), false, "Non-button data-biome containers must not receive aria-pressed");

  const lastEvt = fx.dispatchedEvents.at(-1);
  assert.equal(lastEvt.type, "owo:biomechange");
  assert.equal(lastEvt.detail.id, "halloween");
  assert.equal(lastEvt.detail.label, "Halloween");
  assert.equal(lastEvt.detail.habitat, true);
  assert.ok(Array.isArray(lastEvt.detail.quips) && lastEvt.detail.quips.length >= 1);

  // stepBiome handles large negative/positive deltas and rejects non-integer deltas
  assert.equal(fx.api.stepBiome(-15)?.id, "deep-ocean");
  assert.equal(fx.api.stepBiome(15)?.id, "halloween");
  assert.equal(fx.api.stepBiome(1.5), null);
  assert.equal(fx.api.stepBiome("1"), null);
  assert.equal(fx.api.getBiome().id, "halloween");

  // Defensive guards on setBiome(id, null) and invalid mountPicker hosts
  assert.equal(fx.api.setBiome("space", null)?.id, "space");
  assert.equal(fx.api.mountPicker(null), null);
  assert.equal(fx.api.mountPicker({}), null);

  // Switch back to quiet biome
  fx.api.setBiome("paper-light");
  assert.equal(fx.root.dataset.biome, "paper-light");
  assert.equal(fx.root.dataset.habitat, "false");
  assert.equal(fx.externalBtn.getAttribute("aria-pressed"), "false");

  // Re-mounting the same host is idempotent
  fx.api.mountPicker(fx.host);
  assert.equal(fx.host.querySelectorAll(".mux-biome-ctrl").length, 1);
});

test("popover closes on Escape and outside click, and stays open on inside click", () => {
  const fx = createFakeDom();
  const trigger = fx.host.querySelector(".mux-biome-trigger");
  const pop = fx.host.querySelector(".mux-biome-pop");
  const hdr = fx.host.querySelector(".mux-biome-pop-hdr");

  trigger.dispatch("click");
  assert.equal(pop.hidden, false);

  // Clicking inside popover header does not close it
  fx.fireDoc("click", { target: hdr });
  assert.equal(pop.hidden, false);

  // Escape closes popover and returns focus to trigger when focus is inside picker
  assert.equal(fx.doc.activeElement, fx.host.querySelector('[data-mux-biome="owo-brass"]'));
  fx.fireDoc("keydown", { key: "Escape" });
  assert.equal(pop.hidden, true);
  assert.equal(trigger.getAttribute("aria-expanded"), "false");
  assert.equal(trigger.focused, true);

  // Escape does not steal focus when focus is outside the picker
  trigger.dispatch("click");
  trigger.focused = false;
  fx.doc.activeElement = fx.outsideNode;
  fx.fireDoc("keydown", { key: "Escape" });
  assert.equal(pop.hidden, true);
  assert.equal(trigger.focused, false);

  // Reopen and click outside closes it
  trigger.dispatch("click");
  assert.equal(pop.hidden, false);
  fx.fireDoc("click", { target: fx.outsideNode });
  assert.equal(pop.hidden, true);
  assert.equal(trigger.getAttribute("aria-expanded"), "false");
});

test("multiple pickers stay synchronized and respect initial <html data-biome> fallback", () => {
  const fx = createFakeDom({ pickerCount: 2, initialBiome: "nord-clean" });
  assert.equal(fx.root.dataset.biome, "nord-clean");
  assert.equal(fx.root.dataset.habitat, "false");
  const [p1, p2] = fx.hosts;
  assert.equal(p1.querySelector(".mux-biome-trigger-label").textContent, "Nord Clean");
  assert.equal(p2.querySelector(".mux-biome-trigger-label").textContent, "Nord Clean");

  p1.querySelector('[data-mux-step="next"]').dispatch("click");
  assert.equal(fx.root.dataset.biome, "cozy-studio");
  assert.equal(p1.querySelector(".mux-biome-trigger-label").textContent, "Cozy Studio");
  assert.equal(p2.querySelector(".mux-biome-trigger-label").textContent, "Cozy Studio");
});

test("persistence restores valid biomes, ignores unknown IDs, and survives throwing localStorage", () => {
  const restored = createFakeDom({ storedBiome: "deep-ocean" });
  assert.equal(restored.root.dataset.biome, "deep-ocean");
  assert.equal(restored.root.dataset.habitat, "true");

  const corrupt = createFakeDom({ storedBiome: "invalid-biome-id" });
  assert.equal(corrupt.root.dataset.biome, "owo-brass");
  assert.equal(corrupt.root.dataset.habitat, "false");

  const evtCountBefore = restored.dispatchedEvents.length;
  assert.equal(restored.api.setBiome("non-existent"), null);
  assert.equal(restored.root.dataset.biome, "deep-ocean");
  assert.equal(restored.dispatchedEvents.length, evtCountBefore);

  const blocked = createFakeDom({ throwOnStorage: true, reducedMotion: true });
  assert.equal(blocked.root.dataset.biome, "owo-brass");
  assert.equal(blocked.api.reducedMotion(), true);
  blocked.api.setBiome("space");
  assert.equal(blocked.root.dataset.biome, "space");
  assert.equal(blocked.root.dataset.habitat, "true");

  const noMatchMedia = createFakeDom({ reducedMotion: null });
  assert.equal(noMatchMedia.api.reducedMotion(), false);
});
