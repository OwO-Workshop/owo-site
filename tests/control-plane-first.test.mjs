import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import vm from "node:vm";

const page = new URL("../control-plane-first/", import.meta.url);
const file = name => fs.readFileSync(new URL(name, page));
const read = name => file(name).toString("utf8");

test("field guide respects same-origin CSP and ships its accessible supporting files", () => {
  const html = read("index.html");
  assert.match(html, /Control Plane First/i);
  const ids = new Set([...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1]));
  for (const [, anchor] of html.matchAll(/href="#([^"]+)"/g)) {
    assert.ok(ids.has(anchor), "Missing guide target #" + anchor);
  }
  assert.match(html, /<script\b[^>]*src="guide.js"/);
  assert.match(html, /href="guide.css"/);
  assert.doesNotMatch(html, /<script(?![^>]*\bsrc=)|<style\b|\s(?:style|on\w+)\s*=|\ssrc="(?:https?:)?\/\//i);
  assert.doesNotMatch(read("guide.css"), /@import|url\(\s*['"]?(?:https?:)?\/\//i);
  assert.doesNotMatch(read("guide.js"), /\b(fetch|WebSocket|XMLHttpRequest|sendBeacon|localStorage)\b/);
  for (const name of ["implementation.md", "transcript.txt", "control_plane_first.vtt", "control_plane_first.mp4", "poster.jpg"]) {
    assert.ok(html.includes('"' + name + '"'), name);
    assert.ok(file(name).length > 500, name);
  }
  assert.match(read("control_plane_first.vtt"), /^WEBVTT/);
  assert.equal(file("control_plane_first.mp4").subarray(4, 8).toString(), "ftyp");
  assert.match(html, /<video\b[^>]*controls/);
  assert.match(html, /<track\b[^>]*kind="captions"/);
  assert.match(read("implementation.md"), /config\.patch/);
});

function guide() {
  const make = () => ({
    children: [], attrs: {}, listeners: {},
    addEventListener(name, handler) { this.listeners[name] = handler; },
    append(...children) { this.children.push(...children); },
    setAttribute(name, value) { this.attrs[name] = value; },
    removeAttribute(name) { delete this.attrs[name]; },
    trigger(name) { return this.listeners[name](); }
  });
  const nodes = Object.fromEntries([...read("index.html").matchAll(/\bid="([^"]+)"/g)].map(([, id]) => [id, make()]));
  nodes.scenario.value = "apply";
  Object.assign(nodes.player, { currentTime: 0, play() { this.played = true; return Promise.resolve(); } });
  vm.runInNewContext(read("guide.js"), { document: { getElementById: id => nodes[id], createElement: make } });
  return nodes;
}

test("the worker never claims application on save, rejection, stale data or conflict", () => {
  const g = guide();
  const snapshot = () => [g.desired, g.applied, g.batch].map(el => String(el.textContent)).join("/");
  for (const name of ["apply", "delay", "reject", "disconnect", "conflict"]) {
    g.scenario.value = name;
    g.scenario.trigger("change");
    assert.equal(snapshot(), "r41/r41/100");
    const states = [];
    for (let i = 0; i < 10 && !g.next.disabled; i++) {
      g.next.trigger("click");
      states.push([snapshot(), g.health.textContent, g.phase.textContent]);
    }
    assert.equal(g.next.disabled, true);
    assert.equal(g.meter.value, g.meter.max);
    if (name === "conflict") assert.ok(states.every(([s]) => s === "r41/r41/100"));
    else assert.equal(states[0][0], "r42/r41/100");
    if (name === "disconnect") assert.ok(states.some(([s, h]) => s === "r42/r41/100" && h === "Stale"));
    if (name === "reject") assert.match(states.at(-1)[2], /reject/i);
    if (name === "delay") assert.ok(states.filter(([s]) => s === "r42/r41/100").length >= 2);
    assert.equal(snapshot(), name === "reject" ? "r42/r41/100" : name === "conflict" ? "r41/r41/100" : "r42/r42/50");
    g.reset.trigger("click");
    assert.equal(snapshot(), "r41/r41/100");
    assert.equal(g.next.disabled, false);
  }
});

test("the player opens on request and chapter selection follows the transcript", () => {
  const { chapters, player, play } = guide();
  assert.equal(player.played, undefined);
  play.trigger("click");
  assert.ok(player.played);
  const headings = [...read("transcript.txt").matchAll(/^(\d+):(\d\d)  (.+)$/gm)];
  assert.equal(chapters.children.length, headings.length);
  assert.ok(headings.length >= 6);
  for (const [index, [, minute, second, title]] of headings.entries()) {
    const button = chapters.children[index];
    assert.ok(button.children.includes(title));
    button.trigger("click");
    assert.equal(Math.floor(player.currentTime), Number(minute) * 60 + Number(second));
    player.trigger("timeupdate");
    assert.equal(button.attrs["aria-current"], "true");
    assert.equal(chapters.children.filter(b => b.attrs["aria-current"] === "true").length, 1);
  }
});

test("the handoff distinguishes a fresh no-op edit from retrying an existing request", () => {
  const brief = read("implementation.md");
  const changes = brief.split("## 4.")[1].split("## 5.")[0];
  assert.match(changes, /normalized configuration is unchanged.*current revision.*no new revision.*no dispatch/i);
  assert.match(changes, /origin.*writeback.*authoritative receipts/i);
  assert.match(brief, /new request ID at revision 42.*no new revision.*no additional swap/i);
});
