import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

const page = new URL("../control-plane-first/", import.meta.url);
const file = name => fs.readFileSync(new URL(name, page));
const read = name => file(name).toString("utf8");
const exists = name => fs.existsSync(new URL(name, page));

const REQUIRED_ASSETS = [
  "guide.css",
  "guide.js",
  "WHITEPAPER.md",
  "spec/control_plane.proto",
  "spec/capability_manifest.schema.json",
  "spec/example_service_manifest.json",
  "spec/adoption-templates.md",
  "video/multimodal_agentic_software_walkthrough.mp4",
  "video/multimodal_agentic_software_walkthrough.vtt",
  "video/poster.jpg",
  "video/multimodal_agentic_software_video.py",
];

const LEGACY_ASSETS = [
  "control_plane_first.mp4",
  "control_plane_first.vtt",
  "poster.jpg",
  "transcript.txt",
  "implementation.md",
];

const EXPECTED_CHAPTERS = [
  { scene: "1", time: 0, mmss: "00:00", title: "01 Intro: Convergence" },
  { scene: "2", time: 45.9, mmss: "00:46", title: "02 Sec 1: Executive Thesis" },
  { scene: "3", time: 99.2, mmss: "01:39", title: "03 Sec 2: Hygiene & Stage 1-5" },
  { scene: "4", time: 149.9, mmss: "02:30", title: "04 Sec 3: Ticketing & Runbook" },
  { scene: "5", time: 206.5, mmss: "03:26", title: "05 Sec 4: Supply Chain" },
  { scene: "6", time: 271.1, mmss: "04:31", title: "06 Sec 5: Recursive Modularity" },
  { scene: "7", time: 327.5, mmss: "05:27", title: "07 Sec 6: Brain & Nerves" },
  { scene: "8", time: 384.0, mmss: "06:24", title: "08 Sec 7: DB & Live Config" },
  { scene: "9", time: 440.2, mmss: "07:20", title: "09 Sec 8: Multimodal Parity" },
  { scene: "10", time: 497.9, mmss: "08:18", title: "10 Sec 9: Governance" },
  { scene: "11", time: 561.0, mmss: "09:21", title: "11 Sec 10: Versioning & Metrics" },
  { scene: "12", time: 624.0, mmss: "10:24", title: "12 Sec 11: Worked Case Study" },
];

test("white paper respects strict same-origin CSP and ships all supporting files", () => {
  const html = read("index.html");
  const css = read("guide.css");
  const js = read("guide.js");

  assert.match(html, /<title>How to Design Multimodal Software with and for Agents<\/title>/);
  assert.match(html, /<link\b[^>]*rel="stylesheet"[^>]*href="\/control-plane-first\/guide\.css"/);
  assert.match(html, /<script\b(?=[^>]*\bsrc="\/control-plane-first\/guide\.js")(?=[^>]*\bdefer\b)[^>]*><\/script>/);

  // Strict same-origin CSP: no inline <style>, no inline <script>, no style=/on*=, no remote src=
  assert.doesNotMatch(html, /<script(?![^>]*\bsrc=)|<style\b|\s(?:style|on\w+)\s*=|\ssrc="(?:https?:)?\/\//i);
  assert.doesNotMatch(css, /@import|url\(\s*['"]?(?:https?:)?\/\//i);
  assert.doesNotMatch(js, /\b(fetch|WebSocket|XMLHttpRequest|sendBeacon|localStorage)\b/);
  assert.doesNotMatch(js, /https?:\/\//i);

  // Required root-relative assets exist, are non-empty, and are referenced in index.html
  for (const name of REQUIRED_ASSETS) {
    assert.ok(html.includes(`"/control-plane-first/${name}"`), `Missing asset link: ${name}`);
    assert.ok(file(name).length > 500, `Asset unexpectedly small: ${name}`);
  }

  // Legacy field-guide media/brief assets are removed so dead files are not deployed
  for (const oldName of LEGACY_ASSETS) {
    assert.equal(exists(oldName), false, `Obsolete legacy file still present: ${oldName}`);
  }

  // Video, captions, and poster integrity
  const mp4 = file("video/multimodal_agentic_software_walkthrough.mp4");
  assert.equal(mp4.subarray(4, 8).toString(), "ftyp", "MP4 must begin with ftyp box");

  const vtt = read("video/multimodal_agentic_software_walkthrough.vtt");
  assert.match(vtt, /^WEBVTT/);
  const cueLines = vtt.split(/\r?\n/).filter(line => {
    const [start, end] = line.split(" --> ");
    return /^\d{2}:\d{2}:\d{2}\.\d{3}$/.test(start) && /^\d{2}:\d{2}:\d{2}\.\d{3}$/.test(end ?? "");
  });
  assert.equal(cueLines.length, 48, "WebVTT captions must contain 48 cues");

  const poster = file("video/poster.jpg");
  assert.equal(poster[0], 0xff, "poster.jpg must start with JPEG SOI byte 0xFF");
  assert.equal(poster[1], 0xd8, "poster.jpg must start with JPEG SOI byte 0xD8");

  assert.match(html, /<video\b[^>]*id="explainer-player"[^>]*controls/);
  assert.match(html, /<track\b[^>]*kind="captions"[^>]*src="\/control-plane-first\/video\/multimodal_agentic_software_walkthrough\.vtt"/);
  assert.ok(
    html.includes("11m 34s at 1.0x · 7m 43s at 1.5x · 12 chapters · 48 captions"),
    "Missing synced 12-scene video runtime and caption badge"
  );
});

test("both control-design paths serve the white paper, resolve all assets, and preserve fragment links", () => {
  const { hosting } = JSON.parse(read("../firebase.json"));
  const html = read("index.html");
  const canonical = "https://owoworkshop.dev/control-design";

  assert.ok(html.includes(`<link rel="canonical" href="${canonical}">`));
  assert.doesNotMatch(html, /<base\b/i);

  for (const source of ["/control-design", "/control-design/"]) {
    assert.ok(
      hosting.rewrites.some(
        rule => rule.source === source && rule.destination === "/control-plane-first/index.html"
      ),
      `Missing firebase rewrite for ${source}`
    );
  }

  const ids = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]));
  for (const [, anchor] of html.matchAll(/href="#([^"]+)"/g)) {
    assert.ok(ids.has(anchor), `Missing white paper anchor target #${anchor}`);
  }

  for (const url of [canonical, `${canonical}/`, "https://owoworkshop.dev/control-plane-first/"]) {
    for (const [, path] of html.matchAll(/(?:src|href|poster)="([^"]+)"/g)) {
      if (path.startsWith("#")) {
        assert.equal(new URL(path, url).href, url + path);
      } else if (!/^(?:https:|data:)/.test(path)) {
        assert.ok(path.startsWith("/control-plane-first/"), `Non root-relative local path: ${path}`);
        assert.ok(file(path.slice("/control-plane-first/".length)).length > 0, `Missing file for ${path}`);
      }
    }
  }
});

test("v2 discipline: 11 sections, 10 FigJam SVGs, fixed OPA Rego, generic-first, zero leaks", () => {
  const html = read("index.html");
  const md = read("WHITEPAPER.md");
  const css = read("guide.css");
  const js = read("guide.js");
  const vtt = read("video/multimodal_agentic_software_walkthrough.vtt");

  // Generic-first: zero OwO product names before #sec-11, zero OwO brand inside <main> before #sec-11
  const sec11Idx = html.search(/<section\b[^>]*\bid="sec-11"/);
  assert.ok(sec11Idx > 0, "Missing #sec-11 worked case study section");
  const beforeSec11 = html.slice(0, sec11Idx);
  const sec11AndAfter = html.slice(sec11Idx);

  assert.doesNotMatch(beforeSec11, /\b(?:OwO\s+(?:Mux|Speak|Macros|Harness|Core|Buddy)|owo-mux|owo-speak|owo-macros|owod)\b/i);
  const mainIdx = beforeSec11.search(/<main\b/);
  assert.ok(mainIdx > 0, "Missing <main> element");
  assert.doesNotMatch(beforeSec11.slice(mainIdx), /\bOwO\b/i, "Body text before #sec-11 must stay vendor-neutral");

  // Worked OwO v2 case study present in #sec-11
  for (const term of ["OwO Mux", "owo-speak", "Speak", "owo-macros", "owod", "OwO Harness"]) {
    assert.ok(sec11AndAfter.includes(term), `Missing OwO v2 case study term in #sec-11: ${term}`);
  }

  // #exec-summary, #explainer-video, 11 numbered paper sections (#sec-1..#sec-11), and #references
  assert.match(html, /<section\b[^>]*\bid="exec-summary"/);
  assert.match(html, /<section\b[^>]*\bid="explainer-video"/);
  for (let n = 1; n <= 11; n++) {
    const startIdx = html.search(new RegExp(`<section\\b[^>]*\\bid="sec-${n}"`));
    assert.ok(startIdx > 0, `Missing section #sec-${n}`);
    const endIdx = html.indexOf("</section>", startIdx);
    assert.ok(endIdx > startIdx, `Unclosed section #sec-${n}`);
    assert.match(html.slice(startIdx, endIdx), /<h2>[\s\S]+?<\/h2>/, `Missing <h2> in #sec-${n}`);
  }
  assert.doesNotMatch(html, /\bid="sec-12"/, "v2 white paper must have 11 sections, not #sec-12");
  assert.match(html, /<section\b[^>]*\bid="references"[^>]*>[\s\S]*?<h2>References and Primary Sources<\/h2>/);

  // Exactly 10 bespoke FigJam inline <svg> architectural diagrams (role="img") with valid titles & descriptions
  const figjamSvgs = [...html.matchAll(/<svg\b[^>]*role="img"[^>]*>[\s\S]*?<\/svg>/g)].map(m => m[0]);
  assert.equal(figjamSvgs.length, 10, `Expected 10 FigJam SVGs, got ${figjamSvgs.length}`);
  for (const [i, svg] of figjamSvgs.entries()) {
    assert.match(svg, /\bxmlns="http:\/\/www\.w3\.org\/2000\/svg"/, `Diagram ${i + 1} missing xmlns`);
    assert.match(svg, /\bviewBox="0 0 \d+ \d+"/, `Diagram ${i + 1} missing viewBox`);
    const labelMatch = svg.match(/\baria-labelledby="(d\d+-title) (d\d+-desc)"/);
    assert.ok(labelMatch, `Diagram ${i + 1} missing aria-labelledby`);
    assert.ok(svg.includes(`<title id="${labelMatch[1]}">`), `Diagram ${i + 1} missing <title id="${labelMatch[1]}">`);
    assert.ok(svg.includes(`<desc id="${labelMatch[2]}">`), `Diagram ${i + 1} missing <desc id="${labelMatch[2]}">`);
    assert.doesNotMatch(svg, /\sstyle=/i, `Diagram ${i + 1} must not contain inline style=`);
  }

  // Fixed verbatim OPA Rego policy and retired v1 terminology hygiene across index.html and WHITEPAPER.md
  for (const [label, doc] of [["index.html", html], ["WHITEPAPER.md", md]]) {
    for (const ruleName of ["approved_step_up", "allow_public_read", "approval_floor_valid", "approver_quorum_met"]) {
      assert.ok(doc.includes(ruleName), `Missing fixed OPA Rego rule ${ruleName} in ${label}`);
    }
    assert.doesNotMatch(doc, /\bis_agent\b/, `Found retired Rego helper is_agent in ${label}`);
    assert.doesNotMatch(doc, /\binput\.approval_token\b/, `Found retired Rego input.approval_token in ${label}`);
    assert.doesNotMatch(doc.replaceAll("uv sync --frozen", ""), /\bfrozen\b/i, `Found architectural frozen term in ${label}`);
    assert.doesNotMatch(doc, /\bProfile\s+[123]\b/, `Found retired Scaling Profile label in ${label}`);
    assert.doesNotMatch(doc, /No 6th Primitive/i, `Found retired No 6th Primitive phrase in ${label}`);
    const withoutMetricTiers = doc.replaceAll("Metric Tier 1", "").replaceAll("Metric Tier 2", "");
    assert.doesNotMatch(withoutMetricTiers, /\bTier\s+[1-5]\b/i, `Found Tier [1-5] testing leak in ${label}`);
  }

  // Zero em-dashes or en-dashes in HTML, CSS, JS, or VTT
  for (const [label, content] of [["index.html", html], ["guide.css", css], ["guide.js", js], ["vtt", vtt]]) {
    assert.doesNotMatch(content, /[\u2013\u2014]/, `Found em/en-dash in ${label}`);
  }
  assert.doesNotMatch(html, /&[mn]dash;/i, "Found HTML em/en-dash entity in index.html");

  // Zero leaked local /Users/ paths across published text artifacts
  for (const name of ["index.html", "guide.css", "guide.js", "WHITEPAPER.md", ...REQUIRED_ASSETS.filter(a => !a.endsWith(".mp4") && !a.endsWith(".jpg"))]) {
    assert.doesNotMatch(read(name), /\/Users\//, `Found leaked local path in ${name}`);
  }
});

function createClassList(initial = []) {
  const set = new Set(initial);
  return {
    add(...names) { for (const n of names) set.add(n); },
    remove(...names) { for (const n of names) set.delete(n); },
    contains(name) { return set.has(name); },
    toggle(name, force) {
      if (force === undefined) {
        if (set.has(name)) { set.delete(name); return false; }
        set.add(name); return true;
      }
      if (force) { set.add(name); return true; }
      set.delete(name); return false;
    },
  };
}

function makeEl(attrs = {}, textContent = "", classes = []) {
  const listeners = new Map();
  const attrMap = { ...attrs };
  return {
    id: attrs.id ?? "",
    attrs: attrMap,
    textContent,
    value: 0,
    checked: false,
    classList: createClassList(classes),
    getAttribute(k) { return k in attrMap ? String(attrMap[k]) : null; },
    setAttribute(k, v) { attrMap[k] = String(v); },
    addEventListener(evt, fn) {
      if (!listeners.has(evt)) listeners.set(evt, []);
      listeners.get(evt).push(fn);
    },
    trigger(evt) {
      for (const fn of listeners.get(evt) ?? []) fn();
    },
    querySelector() { return null; },
    querySelectorAll() { return []; },
    closest() { return null; },
  };
}

function bootGuide() {
  const html = read("index.html");

  const speedBtns = [...html.matchAll(/<button[^>]*class="speed-btn"[^>]*data-speed="([^"]+)"[^>]*aria-pressed="([^"]+)"[^>]*>([^<]+)<\/button>/g)]
    .map(([, speed, pressed, label]) => makeEl({ "data-speed": speed, "aria-pressed": pressed }, label, ["speed-btn"]));

  const chapBtns = [...html.matchAll(/<button[^>]*class="chap-btn[^"]*"[^>]*data-scene="(\d+)"[^>]*data-time="([^"]+)"[^>]*><span class="chap-time">([^<]+)<\/span><span class="chap-title">([^<]+)<\/span><\/button>/g)]
    .map(([, scene, time, mmss, rawTitle], idx) => {
      const title = rawTitle.replaceAll("&amp;", "&");
      const titleEl = makeEl({}, title, ["chap-title"]);
      const btn = makeEl(
        { "data-scene": scene, "data-time": time, "aria-current": idx === 0 ? "true" : "false" },
        title,
        idx === 0 ? ["chap-btn", "is-active"] : ["chap-btn"]
      );
      btn.querySelector = sel => (sel === ".chap-title" ? titleEl : null);
      btn._mmss = mmss;
      return btn;
    });

  // Checklist drawer fixture (4 checkboxes)
  const checkboxes = Array.from({ length: 4 }, () => makeEl({ type: "checkbox" }));
  const checkBadge = makeEl({ "data-check-count": "" }, "0 / 4");
  const drawer = makeEl({}, "", ["drawer"]);
  drawer.querySelectorAll = sel => (sel === '.checklist input[type="checkbox"]' ? checkboxes : []);
  drawer.querySelector = sel => (sel === "[data-check-count]" ? checkBadge : null);

  // Copy button fixture
  const preEl = makeEl({}, "service ControlPlane {}");
  const wirePanel = makeEl({}, "", ["wire-panel"]);
  wirePanel.querySelector = sel => (sel === "pre" ? preEl : null);
  const copyBtn = makeEl({}, "Copy", ["copy-btn"]);
  copyBtn.closest = sel => (sel === ".wire-panel" ? wirePanel : null);

  const progress = makeEl({ id: "progress" });
  const tocToggle = makeEl({ id: "tocToggle", "aria-expanded": "false" }, "Sections");
  const sidebarLink = makeEl({ href: "#sec-6" }, "Brain & Nerves");
  const sidebar = makeEl({ id: "sidebarNav" }, "", ["sidebar"]);
  sidebar.querySelectorAll = sel => (sel === "a" ? [sidebarLink] : []);

  const videoNowPlaying = makeEl({ id: "videoNowPlaying" }, "01 Intro: Convergence · 11:34 · 1080p");
  const player = makeEl({ id: "explainer-player" });
  Object.assign(player, {
    readyState: 1,
    currentTime: 0,
    playbackRate: 1,
    defaultPlaybackRate: 1,
    playCalls: 0,
    loadCalls: 0,
    play() { this.playCalls += 1; return Promise.resolve(); },
    load() { this.loadCalls += 1; },
  });

  const byId = new Map([
    ["progress", progress],
    ["tocToggle", tocToggle],
    ["sidebarNav", sidebar],
    ["videoNowPlaying", videoNowPlaying],
    ["explainer-player", player],
  ]);

  let copiedText = "";
  const docEl = { scrollHeight: 2000, clientHeight: 1000, scrollTop: 250 };
  const tocLinks = ["exec-summary", "sec-1", "sec-6", "sec-11"].map(id =>
    makeEl({ "data-toc": id, "aria-current": "false" }, id)
  );
  const mainSections = ["exec-summary", "sec-1", "sec-6", "sec-11"].map(id => makeEl({ id }));
  let ioCallback = null;
  const winListeners = new Map();
  const windowObj = {
    addEventListener(evt, fn) {
      if (!winListeners.has(evt)) winListeners.set(evt, []);
      winListeners.get(evt).push(fn);
    },
    print() {},
    IntersectionObserver: function IntersectionObserver(cb) {
      ioCallback = cb;
      this.observe = () => {};
    },
  };

  const context = {
    window: windowObj,
    IntersectionObserver: windowObj.IntersectionObserver,
    document: {
      documentElement: docEl,
      getElementById: id => byId.get(id) ?? null,
      querySelectorAll: sel => {
        if (sel === "#explainer-video .chap-btn") return chapBtns;
        if (sel === "#explainer-video .speed-btn") return speedBtns;
        if (sel === "main section[id]") return mainSections;
        if (sel === ".toc-list a[data-toc]") return tocLinks;
        if (sel === "details.drawer") return [drawer];
        if (sel === ".copy-btn") return [copyBtn];
        return [];
      },
    },
    navigator: {
      clipboard: {
        writeText: async text => { copiedText = text; },
      },
    },
    setTimeout: () => 1,
  };

  vm.runInNewContext(read("guide.js"), context);
  return {
    player, speedBtns, chapBtns, videoNowPlaying,
    progress, docEl, tocToggle, sidebar, sidebarLink,
    tocLinks, checkboxes, checkBadge, copyBtn,
    getCopied: () => copiedText,
    triggerScroll: () => (winListeners.get("scroll") ?? []).forEach(fn => fn()),
    triggerIntersection: entries => ioCallback(entries),
  };
}

test("guide.js initializes video at 1.5x default speed, handles speed pills and all 12 synced chapter jumps", () => {
  const g = bootGuide();

  assert.equal(g.speedBtns.length, 5, "Expected 5 speed pills");
  assert.equal(g.chapBtns.length, 12, "Expected 12 scene chapter buttons");

  // Exact synced timestamps, MM:SS displays, and labels for all 12 chapters
  for (const [idx, expected] of EXPECTED_CHAPTERS.entries()) {
    const btn = g.chapBtns[idx];
    assert.equal(btn.getAttribute("data-scene"), expected.scene);
    assert.equal(parseFloat(btn.getAttribute("data-time")), expected.time);
    assert.equal(btn._mmss, expected.mmss);
    assert.equal(btn.textContent, expected.title);
  }

  // Default 1.5x playback speed applied immediately on load
  assert.equal(g.player.defaultPlaybackRate, 1.5);
  assert.equal(g.player.playbackRate, 1.5);
  assert.equal(g.speedBtns.find(b => b.getAttribute("data-speed") === "1.5").getAttribute("aria-pressed"), "true");
  assert.equal(g.speedBtns.find(b => b.getAttribute("data-speed") === "1").getAttribute("aria-pressed"), "false");

  // Clicking 2x speed pill updates both playbackRate and defaultPlaybackRate
  const btn2x = g.speedBtns.find(b => b.getAttribute("data-speed") === "2");
  btn2x.trigger("click");
  assert.equal(g.player.playbackRate, 2);
  assert.equal(g.player.defaultPlaybackRate, 2);
  assert.equal(btn2x.getAttribute("aria-pressed"), "true");
  assert.equal(g.speedBtns.find(b => b.getAttribute("data-speed") === "1.5").getAttribute("aria-pressed"), "false");

  // Clicking every chapter pill seeks, plays, and updates active chapter + header
  for (const [idx, expected] of EXPECTED_CHAPTERS.entries()) {
    g.chapBtns[idx].trigger("click");
    assert.equal(g.player.currentTime, expected.time);
    assert.equal(g.chapBtns[idx].getAttribute("aria-current"), "true");
    assert.equal(g.chapBtns[idx].classList.contains("is-active"), true);
    assert.equal(g.videoNowPlaying.textContent, `${expected.title} · 11:34 · 1080p`);
  }
  assert.equal(g.player.playCalls, 12);

  // Deferred seek when readyState === 0 completes on loadedmetadata
  g.player.readyState = 0;
  g.chapBtns[11].trigger("click");
  assert.equal(g.player.loadCalls, 1);
  assert.equal(g.player.playCalls, 13);
  g.player.trigger("loadedmetadata");
  assert.equal(g.player.currentTime, 624.0);

  // timeupdate keeps active chapter synchronized across all 12 scenes
  for (const [idx, expected] of EXPECTED_CHAPTERS.entries()) {
    g.player.currentTime = expected.time + 10;
    g.player.trigger("timeupdate");
    assert.equal(g.chapBtns[idx].getAttribute("aria-current"), "true");
    assert.equal(g.videoNowPlaying.textContent, `${expected.title} · 11:34 · 1080p`);
  }
});

test("guide.js updates reading progress, mobile TOC, IntersectionObserver, checklist counters, and copy buttons", async () => {
  const g = bootGuide();

  // Native <progress> reading bar updates without inline styles
  assert.equal(g.progress.value, 25);
  g.docEl.scrollTop = 800;
  g.triggerScroll();
  assert.equal(g.progress.value, 80);

  // Mobile TOC drawer opens and closes cleanly on navigation
  g.tocToggle.trigger("click");
  assert.equal(g.sidebar.classList.contains("mobile-open"), true);
  assert.equal(g.tocToggle.getAttribute("aria-expanded"), "true");
  g.sidebarLink.trigger("click");
  assert.equal(g.sidebar.classList.contains("mobile-open"), false);
  assert.equal(g.tocToggle.getAttribute("aria-expanded"), "false");

  // Checklist progress counter updates on checkbox toggles
  assert.equal(g.checkBadge.textContent, "0 / 4");
  g.checkboxes[0].checked = true;
  g.checkboxes[0].trigger("change");
  assert.equal(g.checkBadge.textContent, "1 / 4");
  g.checkboxes[2].checked = true;
  g.checkboxes[2].trigger("change");
  assert.equal(g.checkBadge.textContent, "2 / 4");
  g.checkboxes[0].checked = false;
  g.checkboxes[0].trigger("change");
  assert.equal(g.checkBadge.textContent, "1 / 4");

  // Active sidebar TOC starts on exec-summary and follows IntersectionObserver
  assert.equal(g.tocLinks.find(l => l.getAttribute("data-toc") === "exec-summary").getAttribute("aria-current"), "true");
  g.triggerIntersection([
    { isIntersecting: true, target: { id: "sec-6" }, boundingClientRect: { top: 40 } },
    { isIntersecting: true, target: { id: "sec-11" }, boundingClientRect: { top: 400 } },
  ]);
  assert.equal(g.tocLinks.find(l => l.getAttribute("data-toc") === "sec-6").getAttribute("aria-current"), "true");
  assert.equal(g.tocLinks.find(l => l.getAttribute("data-toc") === "exec-summary").getAttribute("aria-current"), "false");

  // Wire panel copy button writes code to clipboard and flashes "Copied"
  g.copyBtn.trigger("click");
  await Promise.resolve();
  assert.equal(g.getCopied(), "service ControlPlane {}");
  assert.equal(g.copyBtn.textContent, "Copied");
});
