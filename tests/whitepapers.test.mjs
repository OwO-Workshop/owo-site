import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import { createHash } from "node:crypto";

const page = new URL("../whitepapers/", import.meta.url);
const file = name => fs.readFileSync(new URL(name, page));
const read = name => file(name).toString("utf8");
const digest = name => createHash("sha256").update(file(name)).digest("hex");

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
    ["A-Programmers-Almanac.pdf", "5c7bf885e67e59011148600aaf2538f5c10535c0afec601c9a68a65d39c753c8"],
    ["programmers-almanac-v3.zip", "6b0b0389105934a2dc7d8d9eff01402711aac676c68f8f2e04cdcafdf08f653a"],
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
