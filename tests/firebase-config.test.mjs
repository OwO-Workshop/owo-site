import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

const CONFIG_URL = new URL('../firebase.json', import.meta.url);
const EXPECTED_CSP =
  "default-src 'self'; script-src 'self' 'unsafe-inline'; style-src 'self' 'unsafe-inline'; img-src 'self' data: blob:; media-src 'self' blob:; connect-src 'self' blob:; font-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'";

function loadFirebaseConfig() {
  return JSON.parse(readFileSync(CONFIG_URL, 'utf8'));
}

function getHeaderValue(config, source, key) {
  const rule = config.hosting?.headers?.find((entry) => entry.source === source);
  assert.ok(rule, `missing hosting.headers rule for source "${source}"`);
  const header = rule.headers?.find((entry) => entry.key === key);
  assert.ok(header, `missing header "${key}" under source "${source}"`);
  return header.value;
}

test('routes /room/** to /room/index.html', () => {
  const config = loadFirebaseConfig();
  assert.ok(Array.isArray(config.hosting?.rewrites), 'hosting.rewrites must be an array');
  assert.ok(
    config.hosting.rewrites.some(
      (rule) => rule.source === '/room/**' && rule.destination === '/room/index.html',
    ),
    'hosting.rewrites must rewrite /room/** to /room/index.html',
  );
});

test('excludes tests/** from Firebase Hosting deploys', () => {
  const config = loadFirebaseConfig();
  assert.ok(Array.isArray(config.hosting?.ignore), 'hosting.ignore must be an array');
  assert.ok(
    config.hosting.ignore.includes('tests/**'),
    'hosting.ignore must include "tests/**"',
  );
});

test('locks Content-Security-Policy (preserving connect-src self blob:) and Referrer-Policy', () => {
  const config = loadFirebaseConfig();
  const csp = getHeaderValue(config, '**', 'Content-Security-Policy');
  assert.equal(csp, EXPECTED_CSP);
  assert.ok(
    csp.includes("connect-src 'self' blob:"),
    "CSP must preserve connect-src 'self' blob:",
  );
  assert.equal(getHeaderValue(config, '**', 'Referrer-Policy'), 'no-referrer');
});
