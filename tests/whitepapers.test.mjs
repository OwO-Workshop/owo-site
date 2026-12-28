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

test("the keyboard-accessible dock defaults to main text and keeps the native fallback", () => {
  const html = read("reader.html");
  assert.match(html, /<script src="\/whitepapers\/audio\/words\.js" defer><\/script>/);
  const dock = html.split('id="audio-dock"')[1];
  assert.ok(dock?.includes("hidden"));
  for (const id of ["include-stories", "include-prompts"]) {
    const input = dock.match(new RegExp('<input [^>]*id="' + id + '"[^>]*>'))?.[0];
    assert.ok(input?.includes('type="checkbox"'));
    assert.doesNotMatch(input, /\bchecked\b/);
  }
  for (const id of ["play-toggle", "pick-word", "follow", "speed", "audio-section", "seek"]) {
    assert.match(dock, new RegExp('<(?:button|select|input) [^>]*id="' + id + '"'));
  }
  assert.equal(html.match(/<section class="ask">/g).length, 8);
  assert.equal(html.match(/data-prompts/g).length, 1);
  assert.match(html, /<table data-prompts>\s*<thead>\s*<tr>\s*<th>Task<\/th>\s*<th>What to ask an agent<\/th>/);
});

test("time lookup handles pauses, exact boundaries and the last spoken word", () => {
  const { wordAt } = reader().context;
  const times = [[270, 665], [665, 1300], [1305, 1410]];
  for (const [ms, result] of [[0,0], [664,0], [665,1], [1301,1], [1305,2], [2667,2]]) {
    assert.equal(wordAt(times, ms), result);
  }
});

test("consecutive optional passages skip together or independently and allow direct seeks", () => {
  const { includedTime } = reader().context;
  const prompts = { checked: false }, stories = { checked: false };
  const skips = [{ from: 90, to: 190, control: prompts }, { from: 180, to: 400, control: stories }];
  assert.equal(includedTime(skips, 89), 89);
  assert.equal(includedTime(skips, 90), 400);
  assert.equal(includedTime(skips, 362), 400);
  assert.equal(includedTime(skips, 401), 401);
  stories.checked = true;
  assert.equal(includedTime(skips, 120), 190);
  assert.equal(includedTime(skips, 211), 211);
  prompts.checked = true;
  stories.checked = false;
  assert.equal(includedTime(skips, 120), 120);
  assert.equal(includedTime(skips, 182), 400);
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

  assert.match(css, /\.seedling\b[\s\S]*?stroke\s*:\s*var\(--tx\)/, ".seedling SVG must adapt to dark and light biomes");
  assert.match(css, /\[data-word\]\.speaking\s*\{[^}]*color\s*:\s*var\(--ink-on-acc\)[^}]*background\s*:\s*var\(--acc\)/,
    "Active spoken word must use --ink-on-acc on --acc for contrast across all 14 biomes");
  assert.match(css, /@media\s*\(\s*prefers-reduced-motion\s*:\s*reduce\s*\)/, "Missing reduced-motion guard in reader.css");
  assert.match(css, /@media print\s*\{[\s\S]*?\.topbar[\s\S]*?display\s*:\s*none/, "Print styles must hide .topbar");
});

test("switching biomes on /whitepapers updates root attributes and persists across routes", () => {
  const store = new Map();
  class Node {
    constructor(tag) {
      this.tagName = tag.toUpperCase();
      this.children = [];
      this.parentNode = null;
      this.attrs = new Map();
      this.dataset = {};
      this.listeners = new Map();
      this.hidden = false;
      this.textContent = "";
      this.className = "";
    }
    setAttribute(k, v) {
      this.attrs.set(k, String(v));
      if (k.startsWith("data-")) {
        const key = k.slice(5).replace(/-([a-z])/g, (_, c) => c.toUpperCase());
        this.dataset[key] = String(v);
      }
    }
    getAttribute(k) { return this.attrs.get(k) ?? null; }
    appendChild(child) { child.parentNode = this; this.children.push(child); return child; }
    replaceChildren(...nodes) { this.children = []; nodes.forEach(n => this.appendChild(n)); }
    contains(node) { let c = node; while (c) { if (c === this) return true; c = c.parentNode; } return false; }
    addEventListener(evt, fn) { (this.listeners.get(evt) ?? this.listeners.set(evt, []).get(evt)).push(fn); }
    dispatch(evt) { (this.listeners.get(evt) ?? []).forEach(fn => fn({ target: this })); }
    find(pred) {
      if (pred(this)) return this;
      for (const c of this.children) { const hit = c.find(pred); if (hit) return hit; }
      return null;
    }
  }
  const root = new Node("html");
  root.dataset.biome = "owo-brass";
  root.dataset.habitat = "false";
  const host = new Node("div");
  host.setAttribute("data-mux-biome-picker", "");
  const doc = {
    documentElement: root,
    createElement: tag => new Node(tag),
    querySelectorAll: sel => sel === "[data-mux-biome-picker]" ? [host] : [],
    addEventListener() {},
    dispatchEvent() { return true; },
  };
  const ctx = {
    document: doc,
    localStorage: { getItem: k => store.get(k) ?? null, setItem: (k, v) => store.set(k, v) },
    matchMedia: () => ({ matches: false }),
  };
  ctx.globalThis = ctx;
  vm.runInNewContext(read("../biomes.js"), ctx);

  assert.equal(root.dataset.biome, "owo-brass");
  assert.equal(root.dataset.habitat, "false");

  for (const [id, habitat] of [["paper-light", "false"], ["ancient-temple", "true"], ["halloween", "true"]]) {
    const opt = host.find(n => n.getAttribute("data-mux-biome") === id);
    assert.ok(opt, `Missing picker option for ${id}`);
    opt.dispatch("click");
    assert.equal(root.dataset.biome, id);
    assert.equal(root.dataset.habitat, habitat);
    assert.equal(store.get("owo.biome"), id);
  }
});
