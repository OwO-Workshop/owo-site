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
    replaceChildren(...children) { this.children = children; },
    append(...children) { this.children.push(...children); },
    setAttribute(name, value) { this.attrs[name] = value; },
    removeAttribute(name) { delete this.attrs[name]; },
    trigger(name) { return this.listeners[name](); }
  });
  const nodes = Object.fromEntries([...read("index.html").matchAll(/\bid="([^"]+)"/g)].map(([, id]) => [id, make()]));
  nodes.scenario.value = "apply";
  nodes.outcome.value = "apply";
  Object.assign(nodes.player, { currentTime: 0, scrollIntoView() { this.visible = true; }, play() { this.played = true; return Promise.resolve(); } });
  vm.runInNewContext(read("guide.js"), { document: { getElementById: id => nodes[id], createElement: make } });
  return nodes;
}

test("the guide explains the pattern first and uses OwO as its only worked example", () => {
  const html = read("index.html");
  const [architecture, example] = html.split('<section id="owo"');
  assert.match(architecture, /Separate services by responsibility/);
  assert.doesNotMatch(architecture, /OwO (Speak|Mux|Macros)/);
  assert.match(example, /dictation_toggle/);
  for (const name of ["index.html", "guide.js", "implementation.md", "transcript.txt", "control_plane_first.vtt"]) {
    const content = read(name);
    assert.doesNotMatch(content, /\b(blockchain|solana|svm|evm|indexers?|rpc|bot|batch_size)\b/i, name);
    if (name !== "guide.js") {
      for (const service of ["Mux", "Macros", "Speak"]) assert.ok(content.includes(service), name + " missing " + service);
    }
  }
});

test("the protocol is direct and only the OwO example requires a broker", () => {
  const html = read("index.html");
  const brief = read("implementation.md");
  const pattern = [html.split('<section id="owo"')[0], html.split('04 &nbsp; State')[1],
    brief.split("## 6.")[0], brief.split("## 7.")[1], read("guide.js")].join(" ");
  assert.doesNotMatch(pattern, /broker|owod/i);
  assert.match(brief, /OwO requires.*owod/i);
  for (const text of [html, brief, read("transcript.txt")]) {
    assert.match(text, /protocol/i);
    assert.match(text, /directly/i);
    assert.match(text, /read-only observer/i);
  }
  assert.match(html, /<title id="title">.*CLI.*directly/);
  assert.match(html, /#report-arrow/);
});

test("the read-only observer is outside the command path", () => {
  const g = guide();
  const run = name => {
    g.outcome.value = name;
    g.outcome.trigger("change");
    const steps = [];
    for (let i = 0; i < 5; i++) {
      if (name === "brain-offline") assert.match(g.observer.textContent, /offline/i);
      steps.push([g.request, g.reply, g.stored, g.running].map(el => el.textContent));
      if (!g.advance.disabled) g.advance.trigger("click");
    }
    return steps;
  };
  const healthy = run("apply");
  assert.equal(healthy.at(-1)[3], "r42");
  assert.deepEqual(run("brain-offline"), healthy);
  assert.match(run("offline").at(-1)[1], /Service One is unavailable/);
});

test("a client discovers typed actions, validates calls and refreshes state and membership", () => {
  const g = guide();
  const request = () => JSON.parse(g["request-json"].textContent);
  const response = () => JSON.parse(g["response-json"].textContent);
  const input = () => g.parameters.children[0].children.at(-1);
  const choose = (node, value) => { node.value = value; node.trigger("change"); };
  g.discover.trigger("click");
  assert.equal(request().method, "service.discover");
  assert.equal(g.service.children.length, 2);
  assert.equal(response().result.service, "service-two");
  assert.equal(response().result.actions[0].action, "preview");
  assert.equal(response().result.services, undefined);
  assert.equal(g.service.value, "service-two");
  assert.equal(g.action.value, "preview");
  assert.equal(input().type, "number");
  g.invoke.trigger("click");
  assert.equal(request().version, 1);
  assert.equal(request().method, "service.call");
  assert.equal(request().params.arguments.limit, 3);
  assert.equal(response().id, request().id);
  assert.deepEqual(response().result.items, ["A", "B", "C"]);
  for (const invalid of ["", "2.5", "abc", "0", "11"]) {
    input().value = invalid;
    g.invoke.trigger("click");
    assert.equal(response().ok, false);
    assert.match(response().error.message, /integer/);
  }
  g["read-state"].trigger("click");
  assert.equal(request().method, "state.get");
  assert.equal(response().result.state.available, 8);
  assert.equal(response().result.heartbeat_age_ms, 2000);
  assert.equal(response().result.stale, false);
  g.membership.trigger("click");
  assert.equal(request().method, "service.discover");
  assert.equal(g.service.children.length, 1);
  assert.equal(g.service.value, "service-one");
  assert.equal(response().result.service, "service-one");
  assert.match(g.registry.textContent, /service-one/);
  choose(g.action, "reload_config");
  input().value = "42";
  g.invoke.trigger("click");
  assert.equal(request().params.catalog_revision, 8);
  assert.equal(response().result.applied_revision, 42);
  g["read-state"].trigger("click");
  assert.equal(response().result.state.applied_revision, 42);
  assert.equal(response().result.state.log_level, "detailed");
  g.membership.trigger("click");
  assert.equal(g.service.children.length, 2);
  choose(g.service, "service-two");
  assert.equal(g.action.value, "preview");
  assert.equal(input().value, "3");
});

test("Service One replies directly to the CLI and distinguishes a saved edit from reload", () => {
  const g = guide();
  for (const outcome of ["apply", "refuse", "offline"]) {
    g.outcome.value = outcome;
    g.outcome.trigger("change");
    assert.equal(g.stored.textContent, "—");
    g.advance.trigger("click");
    if (outcome === "offline") {
      assert.equal(g.advance.disabled, true);
      assert.equal(g.stored.textContent, "—");
      assert.equal(g.running.textContent, "—");
      assert.match(g.reply.textContent, /unavailable/i);
      continue;
    }
    assert.equal(g.stored.textContent, "r41");
    assert.equal(g.running.textContent, "r41");
    assert.match(g.reply.textContent, /running.*2 seconds/i);
    assert.match(g.reply.textContent, /log_level/);
    g.advance.trigger("click");
    assert.equal(g.stored.textContent, "r42");
    assert.equal(g.running.textContent, "r41");
    g.advance.trigger("click");
    assert.equal(g.running.textContent, "r41");
    assert.match(g.reply.textContent, /pending/i);
    g.advance.trigger("click");
    assert.equal(g.advance.disabled, true);
    assert.equal(g.running.textContent, outcome === "apply" ? "r42" : "r41");
    assert.match(g.reply.textContent, outcome === "apply" ? /applied/i : /refused/i);
    g.restart.trigger("click");
    assert.equal(g.stored.textContent, "—");
    assert.equal(g.advance.disabled, false);
  }
});

test("stored mode and both subscribers advance independently, including retries and disconnects", () => {
  const g = guide();
  const snapshot = () => [g.desired, g.mux, g.speak].map(el => el.textContent).join("/");
  const before = "r41/r41/r41";
  const saved = "r42/r41/r41";
  const partial = "r42/r42/r41";
  const done = "r42/r42/r42";
  const paths = {
    apply: [saved, partial, done],
    delay: [saved, partial, partial, done],
    reject: [saved, partial, partial],
    disconnect: [saved, partial, partial, done],
    conflict: [before],
    noop: [saved, partial, done, done]
  };
  for (const [name, expected] of Object.entries(paths)) {
    g.scenario.value = name;
    g.scenario.trigger("change");
    assert.equal(snapshot(), before);
    for (const [index, state] of expected.entries()) {
      assert.equal(g.next.disabled, false);
      g.next.trigger("click");
      assert.equal(snapshot(), state, name);
      assert.equal(g.health.textContent, name === "disconnect" && index === 1 ? "Stale" : "Fresh");
      assert.equal(g.muxMode.textContent, [partial, done].includes(state) ? "Fun" : "Boring");
      assert.equal(g.speakMode.textContent, state === done ? "Fun" : "Boring");
    }
    if (name === "reject") assert.match(g.phase.textContent, /reject/i);
    if (name === "noop") assert.match(g.detail.textContent, /no .*broadcast/i);
    assert.equal(g.next.disabled, true);
    assert.equal(g.meter.value, g.meter.max);
    g.reset.trigger("click");
    assert.equal(snapshot(), before);
    assert.equal(g.next.disabled, false);
  }
});

test("product links jump to the matching chapter after the general introduction", () => {
  const g = guide();
  const headings = [...read("transcript.txt").matchAll(/^([0-9]+):([0-9]+)  (.+)$/gm)];
  assert.doesNotMatch(headings.slice(0, 5).map(h => h[3]).join(" "), /OwO/);
  for (const product of ["Control", "Mux", "Macros", "Speak", "Harness", "Buddy", "Hardware"]) {
    const link = g["watch-" + product.toLowerCase()];
    link.trigger("click");
    const chapter = headings.find(h => h[3].startsWith("OwO " + product));
    assert.ok(chapter, product);
    assert.equal(Math.floor(g.player.currentTime), Number(chapter[1]) * 60 + Number(chapter[2]));
  }
});

test("the player opens on request and chapter selection follows the transcript", () => {
  const { chapters, player, play } = guide();
  assert.equal(player.played, undefined);
  play.trigger("click");
  assert.ok(player.played);
  const headings = [...read("transcript.txt").matchAll(/^(\d+):(\d\d)  (.+)$/gm)];
  assert.equal(chapters.children.length, headings.length);
  assert.equal(headings.length, 16);
  for (const [index, [, minute, second, title]] of headings.entries()) {
    const button = chapters.children[index];
    assert.ok(button.children.includes(title));
    player.visible = false;
    button.trigger("click");
    assert.ok(player.visible);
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

test("OwO discovery documents explicit refresh and conditional notifications", () => {
  for (const name of ["index.html", "implementation.md"]) {
    const text = read(name).replace(/<\/?code>|`/g, "");
    assert.ok(text.includes("Request tools/list again to refresh."), name);
    assert.ok(text.includes("The adapter can relay registry.changed as notifications/tools/list_changed when received."), name);
  }
});
