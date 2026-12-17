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

test("white paper respects strict same-origin CSP and ships all supporting files", () => {
  const html = read("index.html");
  const css = read("guide.css");
  const js = read("guide.js");

  assert.match(html, /<title>How to Design Multimodal Software with and for Agents<\/title>/);
  assert.match(html, /<link\b[^>]*rel="stylesheet"[^>]*href="\/control-plane-first\/guide\.css"/);
  assert.match(html, /<script\b[^>]*defer[^>]*src="\/control-plane-first\/guide\.js"/);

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
  assert.equal(cueLines.length, 40, "WebVTT captions must contain 40 cues");

  const poster = file("video/poster.jpg");
  assert.equal(poster[0], 0xff, "poster.jpg must start with JPEG SOI byte 0xFF");
  assert.equal(poster[1], 0xd8, "poster.jpg must start with JPEG SOI byte 0xD8");

  assert.match(html, /<video\b[^>]*id="explainer-player"[^>]*controls/);
  assert.match(html, /<track\b[^>]*kind="captions"[^>]*src="\/control-plane-first\/video\/multimodal_agentic_software_walkthrough\.vtt"/);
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

test("generic-first discipline, 12 sections + References, 10 FigJam SVGs, zero em/en-dashes, zero local paths", () => {
  const html = read("index.html");
  const css = read("guide.css");
  const js = read("guide.js");
  const vtt = read("video/multimodal_agentic_software_walkthrough.vtt");

  // Generic-first: zero OwO product names before #sec-12, zero OwO brand inside <main> before #sec-12
  const sec12Idx = html.search(/<section\b[^>]*\bid="sec-12"/);
  assert.ok(sec12Idx > 0, "Missing #sec-12 worked case study section");
  const beforeSec12 = html.slice(0, sec12Idx);
  const sec12AndAfter = html.slice(sec12Idx);

  assert.doesNotMatch(beforeSec12, /\b(?:OwO\s+(?:Mux|Speak|Macros|Harness|Core|Buddy)|owo-mux|owo-speak|owo-macros|owod)\b/i);
  const mainIdx = beforeSec12.search(/<main\b/);
  assert.ok(mainIdx > 0, "Missing <main> element");
  assert.doesNotMatch(beforeSec12.slice(mainIdx), /\bOwO\b/i, "Body text before #sec-12 must stay vendor-neutral");

  // Worked OwO v2 case study present in #sec-12
  for (const term of ["OwO Mux", "owo-speak", "Speak", "owo-macros", "owod", "OwO Harness"]) {
    assert.ok(sec12AndAfter.includes(term), `Missing OwO v2 case study term in #sec-12: ${term}`);
  }

  // All 12 numbered paper sections plus References carry an <h2>
  for (let n = 1; n <= 12; n++) {
    const secRe = new RegExp(`<section\\b[^>]*\\bid="sec-${n}"[^>]*>[\\s\\S]*?<h2>[^<]+<\\/h2>`);
    assert.match(html, secRe, `Missing section #sec-${n} with <h2>`);
  }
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
    innerHTML: "",
    checked: false,
    style: {},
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

  const speedBtns = [...html.matchAll(/<button[^>]*class="speed-btn"[^>]*data-speed="([^"]+)"[^>]*>([^<]+)<\/button>/g)]
    .map(([, speed, label]) => makeEl({ "data-speed": speed, "aria-pressed": speed === "1.5" ? "true" : "false" }, label, ["speed-btn"]));

  const chapBtns = [...html.matchAll(/<button[^>]*class="chap-btn[^"]*"[^>]*data-time="([^"]+)"[^>]*><span class="chap-time">[^<]+<\/span><span class="chap-title">([^<]+)<\/span><\/button>/g)]
    .map(([, time, rawTitle], idx) => {
      const title = rawTitle.replaceAll("&amp;", "&");
      const titleEl = makeEl({}, title, ["chap-title"]);
      const btn = makeEl({ "data-time": time, "aria-current": idx === 0 ? "true" : "false" }, title, idx === 0 ? ["chap-btn", "is-active"] : ["chap-btn"]);
      btn.querySelector = sel => (sel === ".chap-title" ? titleEl : null);
      return btn;
    });

  const profileBtns = [...html.matchAll(/<button[^>]*class="p-btn"[^>]*data-profile="([^"]+)"[^>]*>([^<]+)<\/button>/g)]
    .map(([, profile, label]) => makeEl({ "data-profile": profile, "aria-pressed": profile === "all" ? "true" : "false" }, label, ["p-btn"]));

  const paperSecs = [...html.matchAll(/<section class="paper-sec" id="([^"]+)" data-p1="([^"]+)" data-p2="([^"]+)" data-p3="([^"]+)"/g)]
    .map(([, id, p1, p2, p3]) => {
      const pill = makeEl({ "data-scope-pill": "" }, `Default scope for ${id}`, ["scope-pill"]);
      const sec = makeEl({ id, "data-p1": p1, "data-p2": p2, "data-p3": p3 }, "", ["paper-sec"]);
      sec.querySelector = sel => (sel === "[data-scope-pill]" ? pill : null);
      sec._pill = pill;
      return sec;
    });

  const tocBadges = paperSecs.map(sec =>
    makeEl({ "data-p1": sec.getAttribute("data-p1"), "data-p2": sec.getAttribute("data-p2"), "data-p3": sec.getAttribute("data-p3") }, "", ["toc-badge"])
  );

  const pcolCells = ["1", "2", "3"].map(p => makeEl({ "data-pcol": p }, `P${p}`));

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
  const profileGuide = makeEl({ id: "profileGuide" });
  const videoNowPlaying = makeEl({ id: "videoNowPlaying" }, "01 Thesis · 8:38 · 1080p");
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

  const body = makeEl({ "data-active-profile": "all" });
  const byId = new Map([
    ["progress", progress],
    ["profileGuide", profileGuide],
    ["videoNowPlaying", videoNowPlaying],
    ["explainer-player", player],
  ]);

  let copiedText = "";
  const tocLinks = ["exec-summary", "sec-1", "sec-6", "sec-12"].map(id =>
    makeEl({ "data-toc": id, "aria-current": "false" }, id)
  );
  let ioCallback = null;
  const windowObj = {
    addEventListener() {},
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
      body,
      documentElement: { scrollHeight: 2000, clientHeight: 1000, scrollTop: 250 },
      getElementById: id => byId.get(id) ?? null,
      querySelectorAll: sel => {
        if (sel === "#explainer-video .chap-btn") return chapBtns;
        if (sel === "#explainer-video .speed-btn") return speedBtns;
        if (sel === ".p-btn") return profileBtns;
        if (sel === ".paper-sec[data-p1]") return paperSecs;
        if (sel === "main section[id]") return paperSecs;
        if (sel === ".toc-list a[data-toc]") return tocLinks;
        if (sel === ".toc-badge") return tocBadges;
        if (sel === "[data-pcol]") return pcolCells;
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
    profileBtns, profileGuide, paperSecs, tocLinks, tocBadges, pcolCells, body,
    checkboxes, checkBadge, copyBtn, getCopied: () => copiedText,
    triggerIntersection: entries => ioCallback(entries),
  };
}

test("guide.js initializes video at 1.5x default speed, handles speed pills and 10 chapter jumps", () => {
  const g = bootGuide();

  assert.equal(g.speedBtns.length, 5, "Expected 5 speed pills");
  assert.equal(g.chapBtns.length, 10, "Expected 10 scene chapter buttons");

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

  // Clicking chapter 7 (07 Control Plane, 295.40s) seeks, plays, and updates active chapter + header
  const ch7 = g.chapBtns[6];
  ch7.trigger("click");
  assert.equal(g.player.currentTime, 295.4);
  assert.equal(g.player.playCalls, 1);
  assert.equal(ch7.getAttribute("aria-current"), "true");
  assert.equal(ch7.classList.contains("is-active"), true);
  assert.equal(g.chapBtns[0].getAttribute("aria-current"), "false");
  assert.equal(g.videoNowPlaying.textContent, "07 Control Plane · 8:38 · 1080p");

  // Deferred seek when readyState === 0 completes on loadedmetadata
  g.player.readyState = 0;
  g.chapBtns[9].trigger("click");
  assert.equal(g.player.loadCalls, 1);
  assert.equal(g.player.playCalls, 2);
  g.player.trigger("loadedmetadata");
  assert.equal(g.player.currentTime, 462.38);

  // timeupdate keeps active chapter synchronized with currentTime
  g.player.currentTime = 145;
  g.player.trigger("timeupdate");
  assert.equal(g.chapBtns[3].getAttribute("aria-current"), "true");
  assert.equal(g.videoNowPlaying.textContent, "04 Five-Stage Testing · 8:38 · 1080p");
});

test("guide.js filters Scaling Profiles, updates checklist counters, and copies wire panels", async () => {
  const g = bootGuide();

  // Click Profile 1 filter
  const p1Btn = g.profileBtns.find(b => b.getAttribute("data-profile") === "1");
  p1Btn.trigger("click");
  assert.equal(g.body.getAttribute("data-active-profile"), "1");
  assert.equal(p1Btn.getAttribute("aria-pressed"), "true");
  assert.equal(g.profileGuide.classList.contains("open"), true);
  assert.match(g.profileGuide.innerHTML, /Profile 1: Local \/ Solo/);

  // Section 5 is deferred for Profile 1 while Section 1 stays core
  const sec1 = g.paperSecs.find(s => s.id === "sec-1");
  const sec5 = g.paperSecs.find(s => s.id === "sec-5");
  assert.equal(sec1.classList.contains("profile-deferred"), false);
  assert.equal(sec5.classList.contains("profile-deferred"), true);
  assert.match(sec5._pill.textContent, /Deferred for Profile 1/);
  assert.equal(g.pcolCells[0].classList.contains("col-hl"), true);
  assert.equal(g.pcolCells[1].classList.contains("col-hl"), false);

  // Reset to All Profiles
  g.profileBtns.find(b => b.getAttribute("data-profile") === "all").trigger("click");
  assert.equal(g.body.getAttribute("data-active-profile"), "all");
  assert.equal(g.profileGuide.classList.contains("open"), false);
  assert.equal(sec5.classList.contains("profile-deferred"), false);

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
    { isIntersecting: true, target: { id: "sec-12" }, boundingClientRect: { top: 400 } },
  ]);
  assert.equal(g.tocLinks.find(l => l.getAttribute("data-toc") === "sec-6").getAttribute("aria-current"), "true");
  assert.equal(g.tocLinks.find(l => l.getAttribute("data-toc") === "exec-summary").getAttribute("aria-current"), "false");

  // Wire panel copy button writes code to clipboard and flashes "Copied"
  g.copyBtn.trigger("click");
  await Promise.resolve();
  assert.equal(g.getCopied(), "service ControlPlane {}");
  assert.equal(g.copyBtn.textContent, "Copied");
});
