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
  assert.match(html, /<script\b[^>]*src="\/control-plane-first\/guide.js"/);
  assert.match(html, /href="\/control-plane-first\/guide.css"/);
  assert.doesNotMatch(html, /<script(?![^>]*\bsrc=)|<style\b|\s(?:style|on\w+)\s*=|\ssrc="(?:https?:)?\/\//i);
  assert.doesNotMatch(read("guide.css"), /@import|url\(\s*['"]?(?:https?:)?\/\//i);
  assert.doesNotMatch(read("guide.js"), /\b(fetch|WebSocket|XMLHttpRequest|sendBeacon|localStorage)\b/);
  for (const name of ["implementation.md", "transcript.txt", "control_plane_first.vtt", "control_plane_first.mp4", "poster.jpg"]) {
    assert.ok(html.includes('"/control-plane-first/' + name + '"'), name);
    assert.ok(file(name).length > 500, name);
  }
  assert.match(read("control_plane_first.vtt"), /^WEBVTT/);
  assert.equal(file("control_plane_first.mp4").subarray(4, 8).toString(), "ftyp");
  assert.match(html, /<video\b[^>]*controls/);
  assert.match(html, /<track\b[^>]*kind="captions"/);
  assert.match(read("implementation.md"), /config\.patch/);
});

test("both control-design paths serve the existing guide and preserve local fragment links", () => {
  const { hosting } = JSON.parse(read("../firebase.json"));
  const html = read("index.html");
  const canonical = "https://owoworkshop.dev/control-design";
  assert.ok(html.includes('<link rel="canonical" href="' + canonical + '">'));
  assert.doesNotMatch(html, /<base\b/);
  for (const source of ["/control-design", "/control-design/"]) {
    assert.ok(hosting.rewrites.some(rule =>
      rule.source === source && rule.destination === "/control-plane-first/index.html"));
  }
  for (const url of [canonical, canonical + "/", "https://owoworkshop.dev/control-plane-first/"]) {
    for (const [, path] of html.matchAll(/(?:src|href|poster)="([^"]+)"/g)) {
      if (path.startsWith("#")) assert.equal(new URL(path, url).href, url + path);
      else if (!/^(?:https:|data:)/.test(path)) {
        assert.ok(path.startsWith("/control-plane-first/"), path);
        assert.ok(file(path.slice("/control-plane-first/".length)).length > 0);
      }
    }
  }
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

test("Control is the protocol, the Brain is the endpoint and services own actions", () => {
  const html = read("index.html");
  for (const name of ["index.html", "implementation.md", "transcript.txt", "control_plane_first.vtt", "guide.js"]) {
    const text = read(name);
    assert.doesNotMatch(text, /sentinel|observer|automatic(?:ally)? (?:restart|recover)|client.+directly to (?:the |each )?service/i, name);
    assert.match(text, /Brain/i);
  }
  assert.match(html, /single endpoint/);
  assert.match(html, /Service One needs Service Two.*Brain/);
  for (const term of ["owo-ctl", "owod", "owo --discover mux", "owo --state mux", "owo_discover", "owo_state"]) {
    assert.ok(html.includes(term), term);
  }
});

test("the diagram shows both directions and replays without a perpetual motion loop", () => {
  const g = guide();
  const html = read("index.html");
  assert.match(html, /<title id="title">.*CLI.*Brain.*Service One/);
  assert.equal([...html.matchAll(/class="signal /g)].length, 4);
  assert.match(read("guide.css"), /prefers-reduced-motion:reduce.*signal/);
  let plays = 0;
  g.journey.getAnimations = () => [{ cancel() {}, play() { plays++; } }];
  g.replay.trigger("click");
  g.replay.trigger("click");
  assert.equal(plays, 2);
});

test("an unreachable Brain blocks all new requests while a service outage is scoped", () => {
  const g = guide();
  for (const mode of ["brain-offline", "offline"]) {
    g.outcome.value = mode;
    g.outcome.trigger("change");
    g.advance.trigger("click");
    assert.equal(g.advance.disabled, true);
    assert.equal(g.stored.textContent, "—");
    assert.equal(g.running.textContent, "—");
    assert.equal(g.condition.textContent, "Unknown");
    if (mode === "brain-offline") assert.match(g.reply.textContent, /Brain is unreachable.*No new calls/);
    else assert.match(g.reply.textContent, /Service One is unavailable.*Service Two/);
  }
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
  assert.deepEqual(response().result.services.map(entry => entry.service), ["service-two", "service-one"]);
  assert.equal(response().result.services[0].actions[0].action, "preview");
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
  assert.deepEqual(response().result.services.map(entry => entry.service), ["service-one"]);
  assert.match(g.registry.textContent, /registry.changed/);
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

test("Service One replies through the Brain and distinguishes a saved edit from reload", () => {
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

test("the guide and brief lead with ownership and a single control plane", () => {
  const principles = [
    "Separate services by responsibility",
    "Route every operation through one control plane"
  ];
  const html = read("index.html").split('<section id="owo"')[0];
  const brief = read("implementation.md").split("**Agent assignment.**")[0];
  const headings = [...html.matchAll(/<span class="number">(.*?)<\/span><h3>(.*?)<\/h3>/g)];
  assert.deepEqual(headings.map(([, number, title]) => number + ". " + title),
    principles.map((title, index) => (index + 1) + ". " + title));
  const list = [...brief.matchAll(/^\d+\. \*\*(.*?)\*\*/gm)];
  assert.deepEqual(list.map(([, title]) => title), principles);
  for (const text of [html, brief]) {
    assert.ok(text.indexOf("clients stay thin") > text.indexOf(principles[1]));
  }
});
