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
  assert.ok(paragraph);
  assert.equal(paragraph.replace(/<[^>]*>/g, ""), prompt);
  assert.match(paragraph, /<a href="https:\/\/owoworkshop\.dev\/whitepapers">https:\/\/owoworkshop\.dev\/whitepapers<\/a>/);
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

test("copy sends the visible installation prompt once and selects it in place on denial", async () => {
  const paragraph = { textContent: prompt };
  const button = { hidden: true, addEventListener(name, callback) { this[name] = callback; } };
  const copied = [];
  const selected = [];
  const clipboard = { async writeText(text) { copied.push(text); } };
  const context = {
    document: {
      documentElement: { scrollHeight: 1000 },
      getElementById: id => ({ "copy-prompt": button, "install-prompt": paragraph })[id],
      querySelectorAll: () => [], querySelector: () => ({}),
    },
    navigator: { clipboard },
    getSelection: () => ({ selectAllChildren: element => selected.push(element) }),
    innerWidth: 390, innerHeight: 800, scrollY: 0,
    addEventListener() {}, setTimeout(callback) { context.reset = callback; },
  };
  vm.runInNewContext(read("reader.js"), context);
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
  for (const [, link] of html.matchAll(/(?:src|href)="([^"]+)"/g)) {
    if (link === "/" || link === "/control-design" || link === "#" || link.startsWith("https://") || icon.includes('href="' + link + '"')) continue;
    if (link.startsWith("#")) assert.ok(ids.includes(link.slice(1)), link);
    else {
      assert.ok(link.startsWith("/whitepapers/"), link);
      assert.ok(file(link.slice("/whitepapers/".length)).length > 0, link);
    }
  }
});

test("the reader links to the original PDF and plugin ZIP before the first chapter", () => {
  const opening = read("reader.html").split("<h2")[0];
  for (const [name, sha256] of [
    ["A-Programmers-Almanac.pdf", "4c32ee312ca7197e2a6e07d47fa476d42c6d08d9994066c5cc19fcc36cf0b49d"],
    ["programmers-almanac-v3.zip", "8e294d16755de7aa95ea0f8ccce92408cc07327dbb123339d0aaa3c1a583403c"],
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
