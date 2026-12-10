import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

import { OWO_DATA } from '../js/data.js';
import { resolveInitialDrawerMode } from '../js/product-deck.js';

const ROOT_DIR = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

test('every product in OWO_DATA.products has an existing icon file, graph node, valid suites, and 4-moment animatic', () => {
  assert.ok(Array.isArray(OWO_DATA.products) && OWO_DATA.products.length > 0);

  const productIds = new Set();
  const nodeIds = new Set(OWO_DATA.graph.nodes.map((n) => n.id));
  const suiteById = new Map(OWO_DATA.suites.map((s) => [s.id, s]));

  for (const product of OWO_DATA.products) {
    assert.ok(product.id, 'product must have an id');
    assert.ok(!productIds.has(product.id), `duplicate product id: ${product.id}`);
    productIds.add(product.id);

    assert.ok(product.icon, `${product.id} must declare an icon`);
    const iconPath = path.resolve(ROOT_DIR, product.icon);
    assert.ok(existsSync(iconPath), `missing icon file for ${product.id}: ${product.icon}`);

    assert.ok(nodeIds.has(product.id), `missing graph.nodes entry for ${product.id}`);

    assert.ok(Array.isArray(product.suites) && product.suites.length > 0, `${product.id} must belong to at least one suite`);
    for (const suiteId of product.suites) {
      const suite = suiteById.get(suiteId);
      assert.ok(suite, `${product.id} references unknown suite "${suiteId}"`);
      assert.ok(
        suite.products.includes(product.id),
        `suite "${suiteId}" is missing product "${product.id}" in its products list`,
      );
    }

    assert.equal(
      product.animatic?.length,
      4,
      `${product.id} must define a 4-moment animatic storyboard`,
    );
  }

  for (const node of OWO_DATA.graph.nodes) {
    assert.ok(productIds.has(node.id), `orphan graph.nodes entry "${node.id}" has no matching product`);
  }

  for (const suite of OWO_DATA.suites) {
    for (const pid of suite.products) {
      assert.ok(productIds.has(pid), `suite "${suite.id}" references unknown product "${pid}"`);
    }
  }
});

test('every graph.edges entry has valid from/to endpoints in graph.nodes', () => {
  const nodeIds = new Set(OWO_DATA.graph.nodes.map((n) => n.id));
  assert.ok(OWO_DATA.graph.edges.length > 0);

  for (const edge of OWO_DATA.graph.edges) {
    assert.ok(nodeIds.has(edge.from), `edge.from "${edge.from}" is not in graph.nodes`);
    assert.ok(nodeIds.has(edge.to), `edge.to "${edge.to}" is not in graph.nodes`);
    assert.notEqual(edge.from, edge.to, `self-loop edge on "${edge.from}"`);
  }
});

test('graph.nodes layout has no overlapping nodes on the 1200x660 System Map board', () => {
  const BOARD_W = 1200;
  const BOARD_H = 660;
  const MIN_DX_PX = 170;
  const MIN_DY_PX = 56;

  const nodes = OWO_DATA.graph.nodes;
  for (let i = 0; i < nodes.length; i += 1) {
    for (let j = i + 1; j < nodes.length; j += 1) {
      const a = nodes[i];
      const b = nodes[j];
      const dx = Math.abs(a.x - b.x) * (BOARD_W / 100);
      const dy = Math.abs(a.y - b.y) * (BOARD_H / 100);
      assert.ok(
        dx >= MIN_DX_PX || dy >= MIN_DY_PX,
        `nodes "${a.id}" (${a.x},${a.y}) and "${b.id}" (${b.x},${b.y}) overlap (dx=${dx.toFixed(1)}px, dy=${dy.toFixed(1)}px)`,
      );
    }
  }
});

test('System Map edge pills around owo-room do not collide with each other or the owo-room node', () => {
  const BOARD_W = 1200;
  const BOARD_H = 660;
  const nodeById = Object.fromEntries(OWO_DATA.graph.nodes.map((n) => [n.id, n]));
  const roomNode = nodeById['owo-room'];

  const pillPos = (edge) => {
    const from = nodeById[edge.from];
    const to = nodeById[edge.to];
    const t = edge.labelT ?? 0.5;
    return {
      label: `${edge.from}->${edge.to}`,
      x: (from.x + (to.x - from.x) * t) * (BOARD_W / 100),
      y: (from.y + (to.y - from.y) * t) * (BOARD_H / 100),
    };
  };

  // Every edge pill must stay clear of the owo-room node box (~162x52px)
  for (const edge of OWO_DATA.graph.edges) {
    const p = pillPos(edge);
    const dx = Math.abs(p.x - roomNode.x * (BOARD_W / 100));
    const dy = Math.abs(p.y - roomNode.y * (BOARD_H / 100));
    assert.ok(
      dx >= 100 || dy >= 44,
      `edge pill "${p.label}" overlaps owo-room node (dx=${dx.toFixed(1)}px, dy=${dy.toFixed(1)}px)`,
    );
  }

  // Dev Suite edge pills must not collide with each other
  const devIds = new Set(OWO_DATA.suites[0].products);
  const devPills = OWO_DATA.graph.edges
    .filter((e) => devIds.has(e.from) && devIds.has(e.to))
    .map(pillPos);

  for (let i = 0; i < devPills.length; i += 1) {
    for (let j = i + 1; j < devPills.length; j += 1) {
      const a = devPills[i];
      const b = devPills[j];
      const dx = Math.abs(a.x - b.x);
      const dy = Math.abs(a.y - b.y);
      assert.ok(
        dx >= 120 || dy >= 28,
        `Dev Suite pills "${a.label}" and "${b.label}" overlap (dx=${dx.toFixed(1)}px, dy=${dy.toFixed(1)}px)`,
      );
    }
  }
});

test('OwO Room is a first-class Layer 2 Dev product with required edges and Dev Suite membership', () => {
  const room = OWO_DATA.products.find((p) => p.id === 'owo-room');
  assert.ok(room, 'owo-room must exist in OWO_DATA.products');
  assert.equal(room.layer, 2);
  assert.equal(room.cli, 'owo room · owo ui room');
  assert.equal(room.config, '~/.config/owo/room.toml');
  assert.equal(room.repo, 'OwO-Workshop/owo-room');
  assert.equal(room.icon, './assets/icons/owo-room.svg');
  assert.deepEqual(room.suites, ['dev']);
  assert.equal(room.hasMp4, false);
  assert.equal(room.animatic.length, 4);

  const devSuite = OWO_DATA.suites[0];
  assert.equal(devSuite.id, 'dev');
  assert.ok(devSuite.products.includes('owo-room'), 'Dev Suite must include owo-room');
  assert.ok(devSuite.install.includes('owo-room'), 'Dev Suite install snippet must include owo-room');

  const hasEdge = (from, to) => OWO_DATA.graph.edges.some((e) => e.from === from && e.to === to);
  assert.ok(hasEdge('owo-control', 'owo-room'), 'missing edge owo-control -> owo-room');
  assert.ok(hasEdge('owo-room', 'owo-mux'), 'missing edge owo-room -> owo-mux');
  assert.ok(hasEdge('owo-speak', 'owo-room'), 'missing edge owo-speak -> owo-room');
});

test('resolveInitialDrawerMode opens in storyboard mode when hasMp4 is false', () => {
  assert.equal(resolveInitialDrawerMode({ id: 'owo-room', hasMp4: false }), 'storyboard');
  assert.equal(resolveInitialDrawerMode({ id: 'owo-control' }), 'mp4');
  assert.equal(resolveInitialDrawerMode({ id: 'owo-mux', hasMp4: true }), 'mp4');
});

test('system-map.js uses dynamic instrument counts and includes owo-room in ALL_SUITE.install', () => {
  const src = readFileSync(path.join(ROOT_DIR, 'js/system-map.js'), 'utf8');
  assert.ok(!src.includes('All 10 Instruments'), 'system-map.js must not hardcode "All 10 Instruments"');
  assert.ok(
    !src.includes('How all 10 instruments wire together'),
    'system-map.js must not hardcode "How all 10 instruments wire together"',
  );
  assert.ok(src.includes('owo-room'), 'ALL_SUITE.install must include owo-room');
});

test('room/index.html uses /assets/icons/owo-room.svg and TRADEMARK.md includes OwO Room', () => {
  const roomHtml = readFileSync(path.join(ROOT_DIR, 'room/index.html'), 'utf8');
  assert.ok(roomHtml.includes('/assets/icons/owo-room.svg'), 'room/index.html must reference /assets/icons/owo-room.svg');

  const trademark = readFileSync(path.join(ROOT_DIR, 'TRADEMARK.md'), 'utf8');
  assert.ok(trademark.includes('OwO Room'), 'TRADEMARK.md must include OwO Room');
});
