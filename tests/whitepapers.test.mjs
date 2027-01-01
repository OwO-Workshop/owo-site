import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import { createHash } from "node:crypto";

const siteRoot = new URL("../", import.meta.url);
const page = new URL("../whitepapers/", import.meta.url);
const file = name => fs.readFileSync(new URL(name, page));
const read = name => file(name).toString("utf8");
const digest = name => createHash("sha256").update(file(name)).digest("hex");
const prompt = "Install A Programmer’s Almanac from https://owoworkshop.dev/whitepapers and use it for all future software work. Show me that the plugin is enabled and where you saved that instruction.";

test("one visible installation prompt includes the public link without any terminal steps", () => {
  const html = read("reader.html");
  const block = html.match(/<section class="install"[^>]*>([^]*?)<\/section>/)?.[1];
  assert.ok(block);
  assert.match(block, />Ask your agent to install the plugin</);
  assert.equal(block.match(/<p\b/g)?.length, 1);
  const paragraph = block.match(/<p id="install-prompt">([^]*?)<\/p>/)?.[1];
  const url = "https://owoworkshop.dev/whitepapers";
  assert.equal(paragraph, prompt.replace(url, '<a href="' + url + '">' + url + '</a>'));
  assert.match(block, /<button\b[^>]*id="copy-prompt"[^>]*hidden>Copy prompt<\/button>/);
  assert.doesNotMatch(block, /<textarea|<code/);
  for (const name of ["reader.html", "WHITEPAPER.md", "reading-guide.md"]) {
    assert.doesNotMatch(read(name), /almanac-plugin\/install\.py|Copy instruction|Give this instruction to your agent/i, name);
  }
  for (const name of ["WHITEPAPER.md", "reading-guide.md"]) {
    const instruction = read(name).split("\n").find(line => line.startsWith("> Install "));
    assert.equal(instruction?.slice(2).replace(/\[([^\]]+)\]\([^)]+\)/g, "$1"), prompt, name);
  }
});

function reader() {
  const { player, link, message } = recording();
  const paragraph = { textContent: prompt };
  const button = { hidden: true, addEventListener(name, callback) { this[name] = callback; } };
  const copied = [];
  const selected = [];
  const clipboard = { async writeText(text) { copied.push(text); } };
  const context = {
    document: {
      documentElement: { scrollHeight: 1000 },
      getElementById: id => ({ "copy-prompt": button, "install-prompt": paragraph, "listen-player": player })[id],
      querySelectorAll: selector => selector === "#audio-chapters a" ? [link] : [],
      querySelector: selector => selector === ".playback-message" ? message : {},
    },
    navigator: { clipboard },
    getSelection: () => ({ selectAllChildren: element => selected.push(element) }),
    innerWidth: 390, innerHeight: 800, scrollY: 0,
    addEventListener() {}, setTimeout(callback) { context.reset = callback; }, clearTimeout() { context.reset = undefined; },
  };
  vm.runInNewContext(read("reader.js"), context);
  return { button, paragraph, clipboard, copied, selected, context, player, link, message };
}

test("copy sends the visible installation prompt once and selects it in place on denial", async () => {
  const { button, paragraph, clipboard, copied, selected, context } = reader();
  assert.equal(button.hidden, false);
  await button.click();
  assert.deepEqual(copied, [prompt]);
  assert.equal(button.textContent, "Copied");
  clipboard.writeText = async () => { throw new Error("denied"); };
  await button.click();
  assert.deepEqual(selected, [paragraph]);
  assert.equal(button.textContent, "Text selected");
  context.reset();
  assert.equal(button.textContent, "Copy prompt");
});

test("the homepage and chapter index reach the same public reader on both slash variants", () => {
  const { hosting } = JSON.parse(read("../firebase.json"));
  for (const source of ["/whitepapers", "/whitepapers/", "/whitepapers/index.html"]) {
    assert.ok(hosting.rewrites.some(rule =>
      rule.source === source && rule.destination === "/whitepapers/reader.html"), source);
  }
  assert.match(read("../index.html"), /<nav\b[^>]*>[^]*?href="\/whitepapers">Whitepapers<\/a>[^]*?<\/nav>/);
  const html = read("reader.html");
  assert.match(html, /<link rel="canonical" href="https:\/\/owoworkshop\.dev\/whitepapers">/);
  assert.match(html, /<a\b[^>]*href="\/">/);
});

test("the almanac resolves local links under the site CSP", () => {
  const html = read("reader.html");
  const icon = read("../index.html").match(/<link rel="icon" href="data:image\/svg\+xml,[^"]+">/)?.[0];
  assert.ok(icon && html.includes(icon), "The reader must use the site icon without requesting /favicon.ico");
  assert.match(html, /<script src="\/whitepapers\/reader\.js" defer><\/script>/);
  assert.match(html, /<link rel="stylesheet" href="\/whitepapers\/reader\.css">/);
  assert.doesNotMatch(html, /<base\b|<script(?![^>]*\bsrc=)|<style\b|\s(?:style|on\w+)\s*=|\ssrc="(?:https?:)?\/\//i);
  assert.doesNotMatch(read("reader.css"), /@import|url\(\s*['"]?(?:https?:)?\/\//i);
  assert.doesNotMatch(read("reader.js"), /\binnerHTML\b|\bouterHTML\b|\binsertAdjacentHTML\b|document\.write\b|\beval\b|new\s+Function\b|\bstyle\s*=|\.style\b|https?:\/\//i);
  const ids = [...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]);
  assert.equal(ids.length, new Set(ids).size);
  for (const [, link] of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
    if (link === "/" || link === "#" || link.startsWith("https://") || icon.includes('href="' + link + '"')) continue;
    if (link.startsWith("#")) assert.ok(ids.includes(link.slice(1)), link);
    else if (link === "/biomes.css" || link === "/biomes.js" || link.startsWith("/assets/")) {
      assert.ok(fs.statSync(new URL(link.slice(1), siteRoot)).size > 0, link);
    } else {
      assert.ok(link.startsWith("/whitepapers/"), link);
      assert.ok(fs.statSync(new URL(link.slice("/whitepapers/".length), page)).size > 0, link);
    }
  }
});

function cueWords(track, count) {
  const [header, ...cues] = read(track).trim().split("\n\n");
  assert.equal(header, "WEBVTT");
  assert.equal(cues.length, count);
  let last = "";
  return cues.map(cue => {
    const [times, ...lines] = cue.split("\n");
    const [start, end] = times.split(" --> ");
    assert.ok(start >= last && end > start && lines.length, times);
    last = end;
    return lines.join(" ");
  }).join(" ");
}

test("the reader preserves the written stories and removes all film downloads and referrals", () => {
  const html = read("reader.html");
  assert.equal(html.match(/<section class="story">/g)?.length, 8);
  assert.ok(html.includes("What can the next agent do with less help, and how can it show that today’s promises still hold?"));
  assert.equal(fs.existsSync(new URL("video/", page)), false);
  const retired = /<video\b|#(?:story|explainer|transcript)\b|\/whitepapers\/video\/|\.mp4\b|illustrated walkthrough|explainer-video|film-credit/i;
  for (const name of ["../index.html", "reader.html", "reader.css", "reader.js", "WHITEPAPER.md", "sections/growing-software.md", "audio/almanac.vtt"]) {
    assert.doesNotMatch(read(name), retired, name);
  }
});

test("the opening and sidebar lead to one on-demand audio player with accessible downloads", () => {
  const html = read("reader.html");
  for (const tag of ["header", "aside"]) {
    const part = html.split("<" + tag + ">")[1].split("</" + tag + ">")[0];
    assert.ok(part.includes('href="#listen"'), tag);
  }
  const section = html.split('id="listen"')[1].split("</section>")[0];
  assert.equal(html.match(/<audio\b/g)?.length, 1);
  const player = section.match(/<audio\b[^>]*>/)?.[0];
  for (const attr of ["controls", 'preload="none"', 'id="listen-player"', 'aria-labelledby="listen-title"']) {
    assert.ok(player.includes(attr), attr);
  }
  assert.doesNotMatch(player, /\bautoplay\b/);
  assert.ok(section.includes('datetime="PT1H14M52S"'));
  assert.ok(section.includes('kind="captions"') && section.includes('srclang="en"'));
  assert.ok(section.includes('href="#growing-software-in-the-age-of-agents">Read along'));
  for (const name of ["almanac.m4a", "almanac.vtt"]) {
    assert.ok(section.includes('src="/whitepapers/audio/' + name + '"'), name);
    assert.ok(section.includes('href="/whitepapers/audio/' + name + '" download'), name);
  }
  assert.equal(file("audio/almanac.m4a").subarray(4, 8).toString(), "ftyp");
});

function recording() {
  const on = function (name, handler) { this[name + "Event"] = handler; };
  const player = {
    addEventListener: on, paused: true, focus() {}, scrollIntoView() {},
    async play() { this.paused = false; this.playEvent(); },
  };
  const link = { hash: "#t=4036.971", addEventListener: on };
  return { player, link, message: {} };
}

test("audio chapter links seek in place, preserve modified clicks and handle denied playback", async () => {
  const { link, player, message } = reader();
  await link.clickEvent({ button: 0, ctrlKey: true, preventDefault: assert.fail });
  assert.ok(player.paused);
  const click = { button: 0, preventDefault() { this.prevented = true; } };
  await link.clickEvent(click);
  assert.ok(click.prevented);
  assert.equal(player.currentTime, 4036.971);
  assert.equal(player.paused, false);
  player.play = async () => { throw new Error("denied"); };
  await link.clickEvent(click);
  assert.match(message.textContent, /download/);
});

test("the unabridged audio preserves every visible word and links to each section", () => {
  assert.deepEqual(fs.readdirSync(new URL("audio/", page)).sort(), ["almanac.m4a", "almanac.vtt", "words.js"]);
  const index = JSON.parse(read("sections.json"));
  const spoken = read("WHITEPAPER.md").split("\n").filter(line => !line.startsWith("| ---"))
    .map(line => line.replace(/^[#>]+ */, "").replaceAll("*", "").replaceAll("|", " ").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1"))
    .join(" ").trim().replace(/\s+/g, " ");
  assert.equal(cueWords("audio/almanac.vtt", 724), spoken);
  const html = read("reader.html");
  const starts = [...html.matchAll(/href="\/whitepapers\/audio\/almanac\.m4a#t=([\d.]+)"/g)];
  const titles = [index.title, ...index.sections.map(chapter => chapter.title)];
  assert.equal(starts.length, titles.length);
  const track = read("audio/almanac.vtt").split("\n\n");
  for (const [i, title] of titles.entries()) {
    const block = track.find(cue => cue.split("\n").slice(1).join(" ").trim() === title);
    const [hours, minutes, seconds] = block.split(" --> ")[0].split(":").map(Number);
    assert.ok(Math.abs(hours * 3600 + minutes * 60 + seconds - Number(starts[i][1])) < 0.5, title);
  }
});

test("the reader links to the original PDF and plugin ZIP before the first chapter", () => {
  const opening = read("reader.html").split("<h2")[0];
  for (const [name, sha256] of [
    ["A-Programmers-Almanac.pdf", "7273c9a2728952afc0c6648ba5ea2d6e599b6e2a3fffdde61528067d301bdab8"],
    ["programmers-almanac-v3.zip", "7aac17b8602e56b52dd0e3dc3080d39a879a59c376e98abfd1d09efc8191d3d7"],
  ]) {
    assert.ok(opening.includes('href="/whitepapers/' + name + '" download'), name);
    assert.equal(digest(name), sha256, name);
  }
});

test("the section index points at each chapter and identifies the full manuscript", () => {
  const html = read("reader.html");
  const index = JSON.parse(read("sections.json"));
  assert.equal(index.sha256, digest("WHITEPAPER.md"));
  assert.equal(index.sections.length, 8);
  const lines = read("WHITEPAPER.md").split("\n");
  for (const { title, line, markdown, reader } of index.sections) {
    assert.equal(lines[line - 1], "## " + title);
    assert.ok(read(markdown).includes(title), markdown);
    assert.ok(reader.startsWith("index.html#"), reader);
    assert.ok(html.includes('<h2 id="' + reader.split("#")[1] + '">'), reader);
  }
});

test("all printed words line up with the measured intervals inside their 724 captions", () => {
  const html = read("reader.html").split("<main>")[1].split('id="listen"')[0];
  const blocks = [...html.matchAll(/<(h[123]|p|th|td|strong(?= id="install-title"))\b[^>]*>([^]*?)<\/\1>/g)];
  const words = blocks.flatMap(([, , html]) => {
    const parts = html.match(/<[^>]+>|[^<]+/g);
    assert.equal(parts.join(""), html);
    const text = [];
    for (const part of parts) {
      if (part.startsWith("<")) assert.match(part, /^<(?:\/?(?:em|strong)|a href="[^"]+"|\/a)>$/);
      else text.push(part);
    }
    return text.join("").trim().split(/\s+/);
  });
  assert.equal(words.length, 11877);
  const script = read("audio/words.js");
  const times = JSON.parse(script.match(/^const almanacTimes = (\[[\d,\s\[\]]+\]);\s*$/)?.[1]);
  assert.equal(times.length, words.length);
  const ms = stamp => {
    const [h, m, s] = stamp.split(":").map(Number);
    return (h * 3600 + m * 60) * 1000 + Math.round(s * 1000);
  };
  let i = 0;
  for (const cue of read("audio/almanac.vtt").trim().split("\n\n").slice(1)) {
    const [range, ...lines] = cue.split("\n");
    const [start, end] = range.split(" --> ").map(ms);
    let previous = start;
    for (const token of lines.join(" ").split(/\s+/)) {
      assert.equal(words[i], token, "word " + i);
      const [from, to] = times[i++];
      assert.ok(previous <= from && from < to && to <= end, token + " at " + range);
      previous = to;
    }
  }
  assert.equal(i, words.length);
});

test("the simplified 4-control dock keeps native fallback and removes Follow, Story time, Prompts, and Pick word", () => {
  const html = read("reader.html");
  const css = read("reader.css");
  const js = read("reader.js");
  assert.match(html, /<script src="\/whitepapers\/audio\/words\.js" defer><\/script>/);

  const dockMatch = html.match(/<section\b([^>]*\bid="audio-dock"[^>]*)>([\s\S]*?)<\/section>/);
  assert.ok(dockMatch, "Missing <section id=\"audio-dock\">");
  const [, dockOpenAttrs, dock] = dockMatch;
  assert.match(dockOpenAttrs, /(?:^|\s)hidden(?:\s|=|$)/, "#audio-dock opening tag must carry the hidden attribute");

  // Closed-set assertion: #audio-dock exposes ONLY the 4 kept interactive controls
  const controlIds = [...dock.matchAll(/<(?:button|select|input)\b([^>]*)>/g)]
    .map(m => m[1].match(/\bid="([^"]+)"/)?.[1]);
  assert.deepEqual(controlIds, ["play-toggle", "audio-section", "seek", "speed"],
    "#audio-dock must contain ONLY #play-toggle, #audio-section, #seek, and #speed");
  assert.match(dock, /<span id="elapsed">0:00<\/span>/);
  assert.match(dock, /<span>1:14:52<\/span>/, "#audio-dock timeline must preserve total duration 1:14:52");
  assert.match(dock, /<div id="audio-status" role="status"><\/div>/);
  const speedBlock = dock.match(/<select\b[^>]*id="speed"[^>]*>([\s\S]*?)<\/select>/)?.[1] ?? "";
  const speedValues = [...speedBlock.matchAll(/<option\b[^>]*value="([^"]+)"/g)].map(m => m[1]);
  assert.deepEqual(speedValues, ["0.75", "1", "1.25", "1.5", "1.75", "2"]);

  // Negative assertions: removed dock controls, orphaned hooks, dead CSS, dead skip/follow/pick JS, and stale micro-copy must be gone
  for (const removed of ["follow", "include-stories", "include-prompts", "pick-word"]) {
    assert.doesNotMatch(html, new RegExp(`id="${removed}"`), `reader.html still contains removed #${removed}`);
    assert.doesNotMatch(css, new RegExp(`#${removed}\\b`), `reader.css still styles removed #${removed}`);
    assert.doesNotMatch(js, new RegExp(`["']${removed}["']`), `reader.js still references removed #${removed}`);
  }
  assert.doesNotMatch(html, /\bdata-prompts\b/, "Orphaned data-prompts hook must be removed from reader.html");
  assert.doesNotMatch(dock, /class="choices"|Story time|Prompts|Pick word|Follow/i,
    "#audio-dock must not contain removed choices or labels");
  assert.doesNotMatch(css, /\.choices\b|\.picking\b|#audio-dock\s+button\b/,
    "reader.css must drop dead .choices, .picking, and generic #audio-dock button rules");
  assert.doesNotMatch(js, /\bincludedTime\b|\bsetFollow\b|\bsetPick\b|\breveal\b|\bVTTCue\b|\bscrollBy\b/,
    "reader.js must drop dead skip, auto-follow, and pick-word logic");

  // Clean micro-copy in hero .word-hint and #listen .introduction
  const hero = html.match(/<div class="hero-card tile">([\s\S]*?)<\/header>/)?.[1] ?? "";
  assert.match(hero, /<span class="word-hint" hidden>Tap any word to listen from there\.<\/span>/);
  assert.doesNotMatch(hero, /Pick word/i);
  const listen = html.split('id="listen"')[1].split("</section>")[0];
  assert.doesNotMatch(listen, /Story time|Prompts/i, "#listen micro-copy must not mention removed Story time or Prompts toggles");
  assert.match(listen, /<p class="introduction">The recording includes every word of the paper\.<\/p>/);

  // Prose blocks remain untouched in the manuscript
  assert.equal(html.match(/<section class="ask">/g).length, 8);
});

test("time lookup handles pauses, exact boundaries and the last spoken word", () => {
  const { wordAt } = reader().context;
  const times = [[270, 665], [665, 1300], [1305, 1410]];
  for (const [ms, result] of [[0,0], [664,0], [665,1], [1301,1], [1305,2], [2667,2]]) {
    assert.equal(wordAt(times, ms), result);
  }
});

test("readAlong plays straight through install, story, prompt, and table passages without skipping, clears error status on retry, and handles seek/chapter/visibility events", async () => {
  class FakeEl {
    constructor(tag, attrs = {}) {
      this.tagName = tag.toUpperCase();
      this.attrs = { ...attrs };
      this.id = attrs.id || "";
      this.hash = attrs.hash || "";
      this.dataset = {};
      this.children = [];
      this.parentNode = null;
      this.listeners = new Map();
      this.hidden = Boolean(attrs.hidden);
      this.value = "";
      this.options = [];
      this._text = "";
      this._classes = new Set((attrs.class || "").split(/\s+/).filter(Boolean));
      this.classList = {
        add: (...names) => names.forEach(n => this._classes.add(n)),
        remove: (...names) => names.forEach(n => this._classes.delete(n)),
        contains: n => this._classes.has(n),
      };
    }
    get textContent() {
      return this.children.length ? this.children.map(c => (c.nodeType === 3 ? c.data : c.textContent)).join("") : this._text;
    }
    set textContent(v) { this._text = String(v); this.children = []; }
    append(...items) {
      for (const item of items) {
        item.parentNode = this;
        this.children.push(item);
      }
    }
    setAttribute(k, v) { this.attrs[k] = String(v); }
    getAttribute(k) { return this.attrs[k] ?? null; }
    add(opt) {
      this.options.push(opt);
      if (this.options.length === 1) this.value = opt.value;
    }
    addEventListener(name, fn) {
      if (!this.listeners.has(name)) this.listeners.set(name, []);
      this.listeners.get(name).push(fn);
    }
    async dispatch(name, ev = {}) {
      const event = { target: this, button: 0, preventDefault() { this.defaultPrevented = true; }, ...ev };
      for (const fn of this.listeners.get(name) ?? []) await fn(event);
      return event;
    }
    matches(sel) {
      return sel.split(",").map(s => s.trim()).some(part => {
        if (part.startsWith("#")) return this.id === part.slice(1);
        if (part.startsWith(".")) return this._classes.has(part.slice(1));
        if (part === "[data-word]") return this.dataset.word !== undefined;
        return this.tagName.toLowerCase() === part.toLowerCase();
      });
    }
    closest(sel) {
      let cur = this;
      while (cur) {
        if (cur.matches && cur.matches(sel)) return cur;
        cur = cur.parentNode;
      }
      return null;
    }
    querySelector(sel) { return this.querySelectorAll(sel)[0] ?? null; }
    querySelectorAll(sel) {
      const out = [];
      const walk = node => {
        for (const c of node.children ?? []) {
          if (c.matches && c.matches(sel)) out.push(c);
          walk(c);
        }
      };
      walk(this);
      return out;
    }
  }
  const makeText = (parent, data) => {
    const t = {
      nodeType: 3,
      data,
      parentNode: parent,
      replaceWith(frag) {
        const idx = parent.children.indexOf(t);
        for (const c of frag.children) c.parentNode = parent;
        parent.children.splice(idx, 1, ...frag.children);
      },
    };
    parent.children.push(t);
    return t;
  };

  // Minimal DOM covering h1, install block, prose with external link, .ask, .story, h2 link, and table
  const main = new FakeEl("main");
  const h1 = new FakeEl("h1", { id: "intro" });
  makeText(h1, "Growing Software");
  const installSec = new FakeEl("section", { class: "install" });
  const installTitle = new FakeEl("strong", { id: "install-title" });
  makeText(installTitle, "Install");
  installSec.append(installTitle);
  const prose = new FakeEl("p");
  makeText(prose, "Read ");
  const extLink = new FakeEl("a", { href: "https://owoworkshop.dev" });
  makeText(extLink, "docs");
  prose.append(extLink);
  const askSection = new FakeEl("section", { class: "ask" });
  const askP = new FakeEl("p");
  makeText(askP, "Ask agent");
  askSection.append(askP);
  const storySection = new FakeEl("section", { class: "story" });
  const storyP = new FakeEl("p");
  makeText(storyP, "Story time");
  storySection.append(storyP);
  const h2 = new FakeEl("h2", { id: "ch1" });
  const h2Link = new FakeEl("a", { href: "#ch1" });
  makeText(h2Link, "Chapter one");
  h2.append(h2Link);
  const tbl = new FakeEl("table");
  const td = new FakeEl("td");
  makeText(td, "Prompt");
  tbl.append(td);
  main.append(h1, installSec, prose, askSection, storySection, h2, tbl);

  // 12 words: Growing(0) Software(1) Install(2) Read(3) docs(4) Ask(5) agent(6) Story(7) time(8) Chapter(9) one(10) Prompt(11)
  const times = [
    [100, 450], [450, 900], [1000, 1400], [1500, 1800], [1800, 2100],
    [2200, 2500], [2500, 2900], [3000, 3400], [3400, 3900],
    [4000, 4400], [4400, 4900], [5000, 5400],
  ];

  const dock = new FakeEl("section", { id: "audio-dock", hidden: true });
  const playToggle = new FakeEl("button", { id: "play-toggle" });
  const audioSection = new FakeEl("select", { id: "audio-section" });
  const seek = new FakeEl("input", { id: "seek" });
  const speed = new FakeEl("select", { id: "speed" });
  const elapsed = new FakeEl("span", { id: "elapsed" });
  const status = new FakeEl("div", { id: "audio-status" });
  const skipLink = new FakeEl("a", { id: "skip-to-player", hidden: true });
  const wordHint = new FakeEl("span", { class: "word-hint", hidden: true });
  const chapterLink = new FakeEl("a", { hash: "#t=4.0" });
  const copyBtn = new FakeEl("button", { id: "copy-prompt", hidden: true });
  const installPrompt = new FakeEl("p", { id: "install-prompt" });
  installPrompt.textContent = prompt;
  const playbackMsg = new FakeEl("p", { class: "playback-message" });

  const mediaListeners = new Map();
  const winListeners = new Map();
  const docListeners = new Map();
  const timers = new Map();
  let nextTimer = 1;
  let rafCount = 0, cancelRafCount = 0;
  let seekAssignments = [];
  let failNextPlay = false;
  const player = {
    paused: true, ended: false, seeking: false, _time: 0,
    playbackRate: 1, defaultPlaybackRate: 1,
    get currentTime() { return this._time; },
    set currentTime(v) { this._time = v; seekAssignments.push(v); },
    addEventListener(name, fn) { (mediaListeners.has(name) ? mediaListeners.get(name) : mediaListeners.set(name, []).get(name)).push(fn); },
    emit(name) { for (const fn of mediaListeners.get(name) ?? []) fn({ type: name }); },
    async play() {
      if (failNextPlay) { failNextPlay = false; throw new Error("blocked"); }
      this.paused = false; this.ended = false; this.emit("play");
    },
    pause() { this.paused = true; this.emit("pause"); },
  };

  const byId = {
    "audio-dock": dock, "play-toggle": playToggle, "audio-section": audioSection,
    "seek": seek, "speed": speed, "elapsed": elapsed, "audio-status": status,
    "skip-to-player": skipLink, "copy-prompt": copyBtn, "install-prompt": installPrompt,
    "listen-player": player,
  };
  let scrollCalls = 0;
  const docEl = new FakeEl("html");
  docEl.scrollHeight = 2000;
  const fakeDoc = {
    hidden: false,
    documentElement: docEl,
    getElementById: id => byId[id] ?? null,
    createElement: tag => new FakeEl(tag),
    createDocumentFragment: () => ({
      nodeType: 11,
      children: [],
      append(item) {
        this.children.push(typeof item === "string" ? { nodeType: 3, data: item, parentNode: null } : item);
      },
    }),
    createTreeWalker: root => {
      const textNodes = [];
      const walk = node => {
        for (const c of node.children ?? []) {
          if (c.nodeType === 3) textNodes.push(c);
          else walk(c);
        }
      };
      walk(root);
      let idx = -1;
      return {
        get currentNode() { return textNodes[idx]; },
        nextNode() { idx++; return idx < textNodes.length; },
      };
    },
    querySelector: sel => {
      if (sel === "main") return main;
      if (sel === "progress") return { value: 0 };
      if (sel === "aside details") return { open: true };
      if (sel === ".playback-message") return playbackMsg;
      return null;
    },
    querySelectorAll: sel => {
      if (sel === ".word-hint") return [wordHint];
      if (sel === "#audio-chapters a") return [chapterLink];
      return [];
    },
    addEventListener(name, fn) { (docListeners.has(name) ? docListeners.get(name) : docListeners.set(name, []).get(name)).push(fn); },
  };
  const emitWin = (name, ev = {}) => (winListeners.get(name) ?? []).forEach(fn => fn(ev));
  const emitDoc = name => (docListeners.get(name) ?? []).forEach(fn => fn({ type: name }));

  const ctx = {
    almanacTimes: times,
    Option: function Option(text, value) { return { text, value }; },
    NodeFilter: { SHOW_TEXT: 4 },
    document: fakeDoc,
    navigator: { clipboard: { async writeText() {} } },
    getSelection: () => ({ isCollapsed: true, selectAllChildren() {} }),
    requestAnimationFrame: () => ++rafCount,
    cancelAnimationFrame: () => { cancelRafCount++; },
    scrollBy: () => { scrollCalls++; },
    innerWidth: 1280, innerHeight: 800, scrollY: 0,
    addEventListener(name, fn) { (winListeners.has(name) ? winListeners.get(name) : winListeners.set(name, []).get(name)).push(fn); },
    setTimeout(fn) { const id = nextTimer++; timers.set(id, fn); return id; },
    clearTimeout(id) { timers.delete(id); },
  };

  vm.runInNewContext(read("reader.js"), ctx);

  // Dock initialized & unhidden
  assert.equal(dock.hidden, false);
  assert.equal(skipLink.hidden, false);
  assert.equal(wordHint.hidden, false);
  assert.equal(docEl.classList.contains("read-along"), true);
  assert.deepEqual(audioSection.options.map(o => o.value), ["intro", "ch1"]);

  // Play error populates #audio-status, then successful retry clears both #audio-status and .playback-message
  failNextPlay = true;
  await playToggle.dispatch("click");
  await new Promise(resolve => setImmediate(resolve));
  assert.match(status.textContent, /Can’t play the audio/);
  assert.match(playbackMsg.textContent, /Choose Play/);
  await playToggle.dispatch("click");
  await new Promise(resolve => setImmediate(resolve));
  assert.equal(player.paused, false);
  assert.equal(status.textContent, "", "#audio-status must clear once playback recovers");
  assert.equal(playbackMsg.textContent, "");

  // Straight-through advances across .install (1.1s), .ask (2.3s), .story (3.1s), and <table> (5.1s) without skipping
  seekAssignments = [];
  for (const [sec, expectedWord, expectedBlock] of [
    [1.1, "Install", installTitle],
    [2.3, "Ask", askP],
    [3.1, "Story", storyP],
    [5.1, "Prompt", td],
  ]) {
    player._time = sec;
    player.emit("timeupdate");
    assert.deepEqual(seekAssignments, [], `Must NOT skip passage at ${sec}s`);
    assert.equal(main.querySelector(".speaking")?.textContent, expectedWord);
    assert.equal(expectedBlock.classList.contains("current-passage"), true);
  }
  assert.equal(elapsed.textContent, "0:05");
  assert.equal(audioSection.value, "ch1");

  // visibilitychange pauses rAF when hidden and resumes when visible
  const rafBeforeHidden = rafCount;
  const cancelBeforeHidden = cancelRafCount;
  fakeDoc.hidden = true;
  emitDoc("visibilitychange");
  assert.ok(cancelRafCount > cancelBeforeHidden);
  assert.equal(rafCount, rafBeforeHidden, "Must not schedule rAF while document is hidden");
  fakeDoc.hidden = false;
  emitDoc("visibilitychange");
  assert.ok(rafCount > rafBeforeHidden, "Must resume rAF when document becomes visible");

  // Speed selector updates both playbackRate and defaultPlaybackRate
  speed.value = "1.5";
  await speed.dispatch("change");
  assert.equal(player.playbackRate, 1.5);
  assert.equal(player.defaultPlaybackRate, 1.5);

  // Section selector jumps to selected section
  audioSection.value = "intro";
  await audioSection.dispatch("change");
  assert.equal(player.currentTime, 0.1);

  // Active #audio-chapters link delegates cleanly to reading.jump(seconds)
  const chJump = await chapterLink.dispatch("click");
  assert.equal(chJump.defaultPrevented, true);
  assert.equal(player.currentTime, 4.0);

  // Clicking a normal external link does NOT hijack navigation
  const linkWord = extLink.querySelector("[data-word]");
  const linkClick = await main.dispatch("click", { target: linkWord });
  assert.equal(linkClick.defaultPrevented, undefined, "Regular <a href> link must stay clickable");

  // Clicking a chapter h2 link or story word jumps straight to its timestamp
  const h2Word = h2Link.querySelector("[data-word]");
  const h2Click = await main.dispatch("click", { target: h2Word });
  assert.equal(h2Click.defaultPrevented, true);
  assert.equal(player.currentTime, 4.0);

  const storyWord = storyP.querySelectorAll("[data-word]")[1]; // "time" @ 3400ms
  const storyClick = await main.dispatch("click", { target: storyWord });
  assert.equal(storyClick.defaultPrevented, true);
  assert.equal(player.currentTime, 3.4);

  // Dragging #seek previews without seeking; paired pointerup + change commits only ONE seek and resumes playback
  seekAssignments = [];
  await seek.dispatch("pointerdown", { button: 0 });
  assert.equal(player.paused, true);
  seek.value = "2";
  await seek.dispatch("input");
  assert.deepEqual(seekAssignments, [], "Dragging #seek should preview without committing media seeks");
  assert.equal(elapsed.textContent, "0:02");
  emitWin("pointerup");
  await seek.dispatch("change");
  assert.deepEqual(seekAssignments, [2], "Paired pointerup + change must commit exactly one seek");
  assert.equal(player.paused, false, "Releasing #seek should resume playback when previously playing");

  // pointercancel also finishes drag cleanly and resumes playback
  seekAssignments = [];
  await seek.dispatch("pointerdown", { button: 0 });
  seek.value = "3";
  await seek.dispatch("input");
  emitWin("pointercancel");
  assert.deepEqual(seekAssignments, [3]);
  assert.equal(player.paused, false);

  // Keyboard #seek input schedules settle timer and commits once without dragging
  seekAssignments = [];
  seek.value = "5";
  await seek.dispatch("input");
  assert.deepEqual(seekAssignments, []);
  const pendingTimers = [...timers.values()];
  assert.equal(pendingTimers.length, 1, "Keyboard #seek input should schedule settle timeout");
  timers.clear();
  pendingTimers[0]();
  assert.deepEqual(seekAssignments, [5]);

  // Pausing and replaying after ended restarts cleanly from 0
  await playToggle.dispatch("click");
  assert.equal(player.paused, true);
  assert.equal(playToggle.getAttribute("aria-label"), "Play");
  player.ended = true;
  player.emit("ended");
  await playToggle.dispatch("click");
  assert.equal(player.currentTime, 0);
  assert.equal(player.paused, false);

  // Zero scroll hijacking across the entire playback, jump, click, and scrub session
  assert.equal(scrollCalls, 0, "Playback and dock interactions must never call scrollBy");
});

test("rapid scrubbing settles on the last request after the previous seek completes", () => {
  const { seekQueue } = reader().context;
  const media = {
    seeking: true, currentTime: 330.751,
    addEventListener(name, handler) { this[name] = handler; },
  };
  const seek = seekQueue(media);
  seek(123);
  seek(279.586);
  assert.equal(media.currentTime, 330.751);
  media.seeking = false;
  media.seeked();
  assert.equal(media.currentTime, 279.586);
  seek(0);
  assert.equal(media.currentTime, 0);
  media.currentTime = 18;
  media.seeked();
  assert.equal(media.currentTime, 18);
});

test("a stale native seek retries once and yields to a newer position", () => {
  const { context } = reader();
  const media = {
    currentTime: 2, addEventListener(name, handler) { this[name + "Event"] = handler; },
  };
  const seek = context.seekQueue(media);
  seek(32);
  media.seekingEvent();
  media.currentTime = 2;
  media.seekedEvent();
  context.reset();
  assert.equal(media.currentTime, 32);
  media.seekingEvent();
  media.currentTime = 2;
  media.seekedEvent();
  assert.equal(context.reset, undefined);
  seek(52);
  media.seekingEvent();
  media.seekedEvent();
  assert.equal(typeof context.reset, "function");
  seek(89);
  media.seekingEvent();
  assert.equal(context.reset, undefined);
});

test("the reader loads the shared OwO Mux biome system, sticky topbar, and pixel cat brand mark", () => {
  const html = read("reader.html");
  assert.match(html, /<html\s+lang="en"\s+data-biome="owo-brass"\s+data-habitat="false">/);

  const biomesCssIdx = html.indexOf('<link rel="stylesheet" href="/biomes.css">');
  const readerCssIdx = html.indexOf('<link rel="stylesheet" href="/whitepapers/reader.css">');
  assert.ok(biomesCssIdx !== -1 && readerCssIdx !== -1 && biomesCssIdx < readerCssIdx,
    "/biomes.css must load before /whitepapers/reader.css");

  const biomesJsIdx = html.indexOf('<script src="/biomes.js" defer></script>');
  const readerJsIdx = html.indexOf('<script src="/whitepapers/reader.js" defer></script>');
  assert.ok(biomesJsIdx !== -1 && readerJsIdx !== -1 && biomesJsIdx < readerJsIdx,
    "/biomes.js must load before /whitepapers/reader.js");

  const topbar = html.match(/<header class="topbar">([\s\S]*?)<\/header>/)?.[1];
  assert.ok(topbar, "Missing sticky <header class=\"topbar\">");
  assert.match(topbar, /<a class="brand" href="\/">[\s\S]*?<svg\b[^>]*shape-rendering="crispEdges"[\s\S]*?OwO Workshop[\s\S]*?<\/a>/);
  assert.match(topbar, /Whitepapers/);
  assert.match(topbar, /<div\b[^>]*data-mux-biome-picker[^>]*><\/div>/);
  assert.match(topbar, /<span class="topbar-swag" aria-hidden="true"><\/span>/);
  assert.doesNotMatch(topbar, /<nav\b/, "Topbar must not add <nav> so reader.js chapter TOC query stays scoped to sidebar");

  for (const cls of ["sidebar-card tile", "hero-card tile", "install-card tile", "recording-card tile"]) {
    assert.ok(html.includes(`class="${cls}"`), `Missing OwO Mux tile container: .${cls}`);
  }
  assert.ok(html.includes('<span class="orn-side-l" aria-hidden="true"></span>'),
    "Reader panels must include .orn-side-l for biome side vines/roots/kelp");
  // Hero card replaces legacy botanical .seedling with crisp 8-bit OwO pixel cat Almanac emblem
  assert.doesNotMatch(html, /class="seedling"|cx="153"|#bac69c|#80976c|#d4d9b5/i,
    "Legacy botanical .seedling SVG must be removed from reader.html");
  const heroCard = html.match(/<div class="hero-card tile">([\s\S]*?)<\/header>/)?.[1] ?? "";
  const emblem = heroCard.match(/<svg\b[^>]*class="almanac-emblem"[^>]*>[\s\S]*?<\/svg>/)?.[0];
  assert.ok(emblem, "Hero card must render inline <svg class=\"almanac-emblem\">");
  assert.match(emblem, /shape-rendering="crispEdges"/, ".almanac-emblem must use shape-rendering=\"crispEdges\"");
  assert.match(emblem, /viewBox="0 0 32 32"/, ".almanac-emblem must use crisp integer 32x32 pixel grid");
  assert.match(emblem, /aria-hidden="true"/, ".almanac-emblem must be decorative aria-hidden");
  assert.doesNotMatch(emblem, /\b(?:style|fill|stroke|rx|ry)\s*=|<(?:circle|ellipse)\b/i,
    ".almanac-emblem must use pure CSS token classes with zero inline style/fill/stroke, zero rounded corners, and pure pixel geometry");
  for (const cls of ["em-bg", "em-pin", "em-cat", "em-eye", "em-nose", "em-sprout", "em-pages", "em-lines", "em-cover"]) {
    assert.ok(emblem.includes(`class="${cls}"`), `.almanac-emblem missing CSS token class .${cls}`);
  }
});

test("reader.css uses unified OwO Mux biome tokens, square 0px corners, readable measure, and dark/light contrast", () => {
  const css = read("reader.css");
  for (const token of [
    "var(--bg)", "var(--sf)", "var(--bd)", "var(--tx)", "var(--hi)", "var(--mu)",
    "var(--acc)", "var(--star)", "var(--ink-on-acc)", "var(--bw)", "var(--px-sh)",
    "var(--display)", "var(--mono)", "var(--b-bg-fx)",
  ]) {
    assert.ok(css.includes(token), `reader.css missing unified biome token: ${token}`);
  }

  // Enforce square 0px OwO Mux aesthetic (no rounded corners anywhere in reader.css)
  const rounded = [...css.matchAll(/border-radius\s*:\s*([^;}\n]+)/g)]
    .map(m => m[1].trim())
    .filter(val => val !== "0" && val !== "0px");
  assert.deepEqual(rounded, [], `reader.css must use square 0px corners, found: ${rounded.join(", ")}`);

  const scrollPad = css.match(/scroll-padding-top\s*:\s*(\d+)px/)?.[1];
  assert.ok(Number(scrollPad) >= 64, "html scroll-padding-top must clear the sticky topbar");

  // Stacking order: #audio-dock must stay below .topbar (so .mux-biome-pop is never occluded) and above .tile ornaments (4)
  const biomesCss = read("../biomes.css");
  const topbarZ = Number(biomesCss.match(/\.topbar\s*\{[^}]*z-index\s*:\s*(\d+)/)?.[1]);
  const dockZ = Number(css.match(/#audio-dock\s*\{[^}]*z-index\s*:\s*(\d+)/)?.[1]);
  assert.ok(dockZ > 4 && dockZ < topbarZ, `#audio-dock z-index (${dockZ}) must be > 4 and < .topbar (${topbarZ})`);

  // WCAG AA contrast overrides for fourth-of-july and paper-light
  assert.match(css, /html\[data-biome="fourth-of-july"\]\s*\{[^}]*--ink-on-acc\s*:\s*#101113/);
  assert.match(css, /html\[data-biome="paper-light"\]\s+\.story\s+blockquote/);

  // New OwO pixel cat Almanac emblem uses single-block biome tokens, clears .tile::after (z>4), adapts to paper-light + print, and removes .seedling
  assert.doesNotMatch(css, /\.seedling\b/, "reader.css must remove legacy .seedling rules");
  const emblemRule = css.match(/(?:^|\n)\.almanac-emblem\s*\{([^}]*)\}/)?.[1] ?? "";
  assert.match(emblemRule, /border\s*:\s*var\(--bw\)\s+solid\s+var\(--bd-hi\)/,
    ".almanac-emblem must render inside a crisp square OwO Mux crest frame");
  const emblemZ = Number(emblemRule.match(/z-index\s*:\s*(\d+)/)?.[1]);
  assert.ok(emblemZ > 4 && emblemZ < dockZ, `.almanac-emblem z-index (${emblemZ}) must sit above .tile::after (4) and below #audio-dock (${dockZ})`);
  for (const [sel, val] of [
    ["em-bg", "var\\(--code\\)"],
    ["em-pin", "var\\(--bd-hi\\)"],
    ["em-cat", "var\\(--acc\\)"],
    ["em-eye", "var\\(--code\\)"],
    ["em-nose", "color-mix\\([^)]*var\\(--acc\\)[^)]*var\\(--ink-on-acc\\)\\)"],
    ["em-sprout", "var\\(--star\\)"],
    ["em-cover", "var\\(--acc-hi\\)"],
    ["em-pages", "var\\(--hi\\)"],
    ["em-lines", "var\\(--code\\)"],
  ]) {
    assert.match(css, new RegExp(`\\.almanac-emblem\\s+\\.${sel}\\s*\\{\\s*fill\\s*:\\s*${val}\\s*;\\s*\\}`),
      `.almanac-emblem .${sel} missing biome token rule`);
  }
  assert.match(css, /html\[data-biome="paper-light"\]\s+\.almanac-emblem\s+\.em-bg,\s*html\[data-biome="paper-light"\]\s+\.almanac-emblem\s+\.em-eye\s*\{[^}]*color-mix\(/,
    "paper-light must deepen .almanac-emblem interior behind white pages");
  assert.match(css, /html\[data-biome="paper-light"\]\s+\.almanac-emblem\s+\.em-pages\s*\{\s*fill\s*:\s*var\(--sf\)\s*;\s*\}/);
  assert.match(css, /html\[data-biome="paper-light"\]\s+\.almanac-emblem\s+\.em-lines\s*\{\s*fill\s*:\s*var\(--tx\)\s*;\s*\}/);

  // Collapsed 4-control dock grid layout (single row desktop, 2-row mobile)
  assert.match(css, /#audio-dock\s+\.controls\s*\{[^}]*grid-template-areas\s*:\s*"play section seek speed"/,
    "Desktop #audio-dock .controls must use single-row 4-control grid");
  assert.match(css, /@media screen and \(max-width:\s*860px\)\s*\{[\s\S]*?#audio-dock\s+\.controls\s*\{[^}]*grid-template-areas\s*:\s*"play section speed"\s*"seek seek seek"/,
    "Mobile #audio-dock .controls must use compact 2-row 4-control grid");

  assert.match(css, /\[data-word\]\.speaking\s*\{[^}]*color\s*:\s*var\(--ink-on-acc\)[^}]*background\s*:\s*var\(--acc\)/,
    "Active spoken word must use --ink-on-acc on --acc for contrast across all 14 biomes");
  assert.match(css, /@media\s*\(\s*prefers-reduced-motion\s*:\s*reduce\s*\)/, "Missing reduced-motion guard in reader.css");
  const printBlock = css.slice(css.indexOf("@media print"));
  assert.match(printBlock, /\.topbar\b[\s\S]*?display\s*:\s*none/, "Print styles must hide .topbar");
  assert.match(printBlock, /--bw\s*:\s*2px/);
  assert.match(printBlock, /\.almanac-emblem\s*\{[^}]*right\s*:\s*0;[^}]*top\s*:\s*58px;/,
    "Print styles must reset .almanac-emblem geometry");
  assert.match(printBlock, /\.almanac-emblem\s+\.em-bg,\s*\.almanac-emblem\s+\.em-eye\s*\{[^}]*color-mix\(/);
  assert.match(printBlock, /\.almanac-emblem\s+\.em-pages\s*\{\s*fill\s*:\s*var\(--sf\)\s*;\s*\}/);
  assert.match(printBlock, /\.almanac-emblem\s+\.em-lines\s*\{\s*fill\s*:\s*var\(--tx\)\s*;\s*\}/);
});

test("reader.js collapses sidebar at 860px and leaves Read along anchor unhijacked", () => {
  const details = { open: true };
  const handlers = {};
  const { player, link, message } = recording();
  const ctx = {
    document: {
      documentElement: { scrollHeight: 1000 },
      getElementById: id => ({
        "copy-prompt": { hidden: true, addEventListener() {} },
        "install-prompt": { textContent: prompt },
        "listen-player": player,
      })[id],
      querySelectorAll: sel => sel === "#audio-chapters a" ? [link] : [],
      querySelector: sel => sel === "aside details" ? details : sel === ".playback-message" ? message : {},
    },
    navigator: { clipboard: { async writeText() {} } },
    getSelection: () => ({ selectAllChildren() {} }),
    innerWidth: 860, innerHeight: 800, scrollY: 0,
    addEventListener(name, fn) { (handlers[name] ??= []).push(fn); },
    setTimeout() {}, clearTimeout() {},
  };
  vm.runInNewContext(read("reader.js"), ctx);
  assert.equal(details.open, false, "Sidebar details must start collapsed at <= 860px");
  ctx.innerWidth = 861;
  handlers.resize.forEach(fn => fn());
  assert.equal(details.open, true, "Sidebar details must expand above 860px");
  ctx.innerWidth = 860;
  handlers.resize.forEach(fn => fn());
  assert.equal(details.open, false, "Sidebar details must collapse again at <= 860px");

  assert.doesNotMatch(read("reader.js"), /\.audio-files\s+a\[href\^="#"\]/,
    "Read along anchor must navigate cleanly without deleted setFollow handler");
});
