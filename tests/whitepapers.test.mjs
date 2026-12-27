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

function reader(elements = {}, jumps = []) {
  const paragraph = { textContent: prompt };
  const button = { hidden: true, addEventListener(name, callback) { this[name] = callback; } };
  const copied = [];
  const selected = [];
  const clipboard = { async writeText(text) { copied.push(text); } };
  const context = {
    document: {
      documentElement: { scrollHeight: 1000 },
      getElementById: id => ({ "copy-prompt": button, "install-prompt": paragraph, ...elements })[id],
      querySelectorAll: selector => selector === "#transcript a" ? jumps : [],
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

test("the opening links to a captioned film after the closing question, with no autoplay", () => {
  const html = read("reader.html");
  const header = html.match(/<header>([^]*?)<\/header>/)?.[1];
  assert.match(header, /href="#explainer"[^>]*>Watch the explainer<\/a>/);
  const question = html.indexOf("What can the next agent do with less help, and how can it show that today’s promises still hold?");
  const start = html.indexOf('id="explainer"');
  assert.ok(question > 0 && start > question);
  const film = html.slice(start, html.indexOf("<footer>"));
  const video = film.match(/<video\b[^>]*>/)?.[0];
  assert.ok(video);
  for (const attr of ["controls", "playsinline", 'preload="none"', 'poster="/whitepapers/video/poster.jpg"']) {
    assert.ok(video.includes(attr), attr);
  }
  assert.doesNotMatch(video, /\bautoplay\b/);
  const track = film.match(/<track\b[^>]*>/)?.[0];
  assert.match(track, /kind="captions"/);
  assert.match(track, /srclang="en"/);
  assert.doesNotMatch(track, /\bdefault\b/);
  assert.ok(film.includes('src="/whitepapers/video/almanac_walkthrough.mp4"'));
  assert.ok(track.includes('src="/whitepapers/video/almanac_walkthrough.vtt"'));
  for (const name of ["almanac_walkthrough.mp4", "almanac_walkthrough.vtt", "transcript.md"]) {
    assert.ok(film.includes('href="/whitepapers/video/' + name + '" download'), name);
  }
  assert.ok(film.includes('>OwO explainer-video skill</a>'));
  assert.ok(!film.includes('href="https://owoworkshop.dev/whitepapers#explainer"'));
});

test("transcript links seek on request, keep browser shortcuts and recover from playback denial", async () => {
  const starts = [];
  const player = { focus() {}, scrollIntoView() {}, async play() { starts.push(this.currentTime); } };
  const message = {};
  const jump = { hash: "#t=65", addEventListener(name, handler) { this[name] = handler; } };
  reader({ "explainer-player": player, "playback-message": message }, [jump]);
  await jump.click({ button: 0, ctrlKey: true, preventDefault: assert.fail });
  assert.deepEqual(starts, []);
  const click = { button: 0, preventDefault() { this.prevented = true; } };
  await jump.click(click);
  assert.ok(click.prevented);
  assert.deepEqual(starts, [65]);
  player.play = async () => { throw new Error("denied"); };
  await jump.click(click);
  assert.match(message.textContent, /download the MP4/);
});

test("the film ships only its playable files and the transcript matches all eight scenes", () => {
  assert.deepEqual(fs.readdirSync(new URL("video/", page)).sort(),
    ["almanac_walkthrough.mp4", "almanac_walkthrough.vtt", "poster.jpg", "transcript.md"]);
  assert.equal(file("video/almanac_walkthrough.mp4").subarray(4, 8).toString(), "ftyp");
  assert.equal(file("video/poster.jpg").readUInt16BE(), 0xffd8);
  const transcript = read("reader.html").match(/<details id="transcript">([^]*?)<\/details>/)?.[1];
  assert.ok(transcript);
  const [, ...scenes] = read("video/transcript.md").trim().split(/^## /m);
  assert.equal(scenes.length, 8);
  const spoken = scenes.flatMap(scene => {
    const [heading, ...paragraphs] = scene.trim().split("\n\n");
    const [stamp, title] = heading.split(" · ");
    const [minutes, seconds] = stamp.split(":").map(Number);
    const link = 'href="/whitepapers/video/almanac_walkthrough.mp4#t=' + (minutes * 60 + seconds) + '"';
    assert.ok(transcript.includes(link), stamp);
    assert.ok(transcript.includes(">" + stamp + "</a> " + title), title);
    for (const text of paragraphs) assert.ok(transcript.includes("<p>" + text + "</p>"), text);
    return paragraphs;
  });
  const [header, ...cues] = read("video/almanac_walkthrough.vtt").trim().split("\n\n");
  assert.equal(header, "WEBVTT");
  assert.deepEqual(cues.map(cue => cue.split("\n").slice(1).join(" ")), spoken);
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
