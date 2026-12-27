import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";
import { createHash } from "node:crypto";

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

function reader(sections = []) {
  const paragraph = { textContent: prompt };
  const button = { hidden: true, addEventListener(name, callback) { this[name] = callback; } };
  const copied = [];
  const selected = [];
  const clipboard = { async writeText(text) { copied.push(text); } };
  const context = {
    document: {
      documentElement: { scrollHeight: 1000 },
      getElementById: id => ({ "copy-prompt": button, "install-prompt": paragraph })[id],
      querySelectorAll: selector => selector === ".recording" ? sections : [],
      querySelector: () => ({}),
    },
    navigator: { clipboard },
    getSelection: () => ({ selectAllChildren: element => selected.push(element) }),
    innerWidth: 390, innerHeight: 800, scrollY: 0,
    addEventListener() {}, setTimeout(callback) { context.reset = callback; },
  };
  vm.runInNewContext(read("reader.js"), context);
  return { button, paragraph, clipboard, copied, selected, context };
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
  assert.match(html, /<a href="\/control-design">/);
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
  for (const [, link] of html.matchAll(/(?:src|href|poster)="([^"]+)"/g)) {
    if (link === "/" || link === "/control-design" || link === "#" || link.startsWith("https://") || icon.includes('href="' + link + '"')) continue;
    if (link.startsWith("#")) assert.ok(ids.includes(link.slice(1)), link);
    else {
      assert.ok(link.startsWith("/whitepapers/"), link);
      assert.ok(fs.statSync(new URL(link.slice("/whitepapers/".length), page)).size > 0, link);
    }
  }
});

const recordings = [
  { id: "listen", dir: "audio", stem: "almanac", ext: "m4a", chapters: 9, cues: 725, duration: "PT1H14M58S" },
  { id: "story", dir: "video/story", stem: "story_walkthrough", ext: "mp4", chapters: 6, cues: 29, duration: "PT1M19S" },
  { id: "explainer", dir: "video", stem: "almanac_walkthrough", ext: "mp4", chapters: 9, cues: 242, duration: "PT12M10S" },
];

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

test("the opening and sidebar offer the three recordings on demand, with direct downloads", () => {
  const html = read("reader.html");
  const header = html.split("<header>")[1].split("</header>")[0];
  const menu = html.split("<aside>")[1].split("</aside>")[0];
  const closing = html.indexOf("What can the next agent do with less help, and how can it show that today’s promises still hold?");
  assert.ok(closing > 0 && html.includes(">OwO explainer-video skill</a>"));
  for (const { id, dir, stem, ext, duration } of recordings) {
    const path = "/whitepapers/" + dir + "/";
    for (const group of [header, menu]) assert.ok(group.includes('href="#' + id + '"'), id);
    const start = html.indexOf('id="' + id + '"');
    assert.ok(start > closing, id);
    const section = html.slice(start, html.indexOf("</section>", start));
    const player = section.match(/<(?:video|audio)\b[^>]*>/)?.[0];
    assert.ok(player);
    for (const attr of ["controls", 'preload="none"', 'id="' + id + '-player"']) assert.ok(player.includes(attr), attr);
    assert.doesNotMatch(player, /\bautoplay\b/);
    assert.ok(section.includes('datetime="' + duration + '"'));
    assert.ok(section.includes('src="' + path + stem + "." + ext + '"'));
    assert.ok(section.includes('src="' + path + stem + '.vtt"'));
    assert.ok(section.includes('kind="captions"') && section.includes('srclang="en"'));
    const downloads = [stem + "." + ext, stem + ".vtt"];
    if (ext === "mp4") {
      assert.ok(player.includes("playsinline") && player.includes('poster="' + path + 'poster.jpg"'));
      downloads.push("transcript.md");
    }
    for (const name of downloads) assert.ok(section.includes('href="' + path + name + '" download'), name);
    assert.equal(file(dir + "/" + stem + "." + ext).subarray(4, 8).toString(), "ftyp");
  }
});

function recording(hash) {
  const on = function (name, handler) { this[name + "Event"] = handler; };
  const player = {
    addEventListener: on, paused: true, focus() {}, scrollIntoView() {},
    async play() { this.paused = false; this.playEvent(); },
    pause() { this.paused = true; },
  };
  const message = {};
  const link = { hash, addEventListener: on };
  const section = {
    querySelector: selector => selector === "audio, video" ? player : message,
    querySelectorAll: () => [link],
  };
  return { player, link, message, section };
}

test("chapter links seek the right player, pause the others and preserve modified clicks", async () => {
  const items = [recording("#t=28.214"), recording("#t=38"), recording("#t=141")];
  reader(items.map(item => item.section));
  for (const current of items) {
    const { link, player, message } = current;
    await link.clickEvent({ button: 0, ctrlKey: true, preventDefault: assert.fail });
    assert.ok(player.paused);
    const click = { button: 0, preventDefault() { this.prevented = true; } };
    await link.clickEvent(click);
    assert.ok(click.prevented);
    assert.equal(player.currentTime, Number(link.hash.slice(3)));
    for (const other of items) assert.equal(other.player.paused, other !== current);
    player.play = async () => { throw new Error("denied"); };
    await link.clickEvent(click);
    assert.match(message.textContent, /download/);
  }
});

test("both films use their own scene links, transcript, poster and synchronized captions", () => {
  for (const { id, dir, stem, chapters, cues } of recordings.slice(1)) {
    const names = [stem + ".mp4", stem + ".vtt", "poster.jpg", "transcript.md"];
    if (id === "explainer") names.push("story");
    assert.deepEqual(fs.readdirSync(new URL(dir, page)).sort(), names.sort());
    assert.equal(file(dir + "/poster.jpg").readUInt16BE(), 0xffd8);
    const section = read("reader.html").split('id="' + id + '"')[1].split("</section>")[0];
    const [, ...scenes] = read(dir + "/transcript.md").trim().split(/^## /m);
    assert.equal(scenes.length, chapters);
    const spoken = scenes.flatMap(scene => {
      const [heading, ...paragraphs] = scene.trim().split("\n\n");
      const [stamp, ...title] = heading.split(" · ");
      const [minutes, seconds] = stamp.split(":").map(Number);
      const link = 'href="/whitepapers/' + dir + "/" + stem + '.mp4#t=' + (minutes * 60 + seconds) + '"';
      assert.ok(section.includes(link), stamp);
      assert.ok(section.includes(">" + stamp + "</a> " + title.join(" · ")), heading);
      for (const text of paragraphs) assert.ok(section.includes("<p>" + text + "</p>"), text);
      return paragraphs;
    });
    assert.equal(cueWords(dir + "/" + stem + ".vtt", cues), spoken.join(" "));
  }
});

test("the unabridged audio preserves every visible word and links to each section", () => {
  assert.deepEqual(fs.readdirSync(new URL("audio/", page)).sort(), ["almanac.m4a", "almanac.vtt"]);
  const index = JSON.parse(read("sections.json"));
  const spoken = read("WHITEPAPER.md").split("\n").filter(line => !line.startsWith("| ---"))
    .map(line => line.replace(/^[#>]+ */, "").replaceAll("*", "").replaceAll("|", " ").replace(/\[([^\]]+)\]\([^)]+\)/g, "$1"))
    .join(" ").trim().replace(/\s+/g, " ");
  assert.equal(cueWords("audio/almanac.vtt", recordings[0].cues), spoken);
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
    ["A-Programmers-Almanac.pdf", "74590a6491b430954e30fe5db25659fa9a42e942729e08a7c1455cb68835044a"],
    ["programmers-almanac-v3.zip", "72237f66114cc3b185b585ef034492ebfbb9c7f9841b7b88550e5da4746905b3"],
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
