import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  MAX_FRAGMENT_LENGTH,
  parseRoomId,
  validateHost,
  parseFragmentPayload,
  buildJoinUrls,
  parseJoinLocation,
} from '../room/join-logic.js';

const ROOT_URL = new URL('../', import.meta.url);

function encodeFragment(obj) {
  return Buffer.from(JSON.stringify(obj), 'utf8').toString('base64url');
}

function readRepoFile(relPath) {
  return readFileSync(new URL(relPath, ROOT_URL), 'utf8');
}

// ---------------------------------------------------------------------------
// 1. Valid decoding & CTA construction
// ---------------------------------------------------------------------------

test('decodes valid Tailscale *.ts.net invite with bare host', () => {
  const secret = 'k0123456789abcdef0123456789abcdef0123456789';
  const hash = `#${encodeFragment({ h: 'alice-mac.tail1234.ts.net', k: secret })}`;
  const res = parseJoinLocation({ pathname: '/room/abcDEF_123-xyz', hash });

  assert.equal(res.kind, 'ready');
  assert.equal(res.roomId, 'abcDEF_123-xyz');
  assert.equal(res.host, 'alice-mac.tail1234.ts.net');
  assert.equal(res.secret, secret);
  assert.equal(
    res.muxUrl,
    `owo://room/join?host=${encodeURIComponent('alice-mac.tail1234.ts.net')}&id=${encodeURIComponent('abcDEF_123-xyz')}&k=${encodeURIComponent(secret)}`,
  );
  assert.equal(
    res.browserUrl,
    `https://alice-mac.tail1234.ts.net/r/${encodeURIComponent('abcDEF_123-xyz')}#k=${encodeURIComponent(secret)}`,
  );
});

test('decodes valid owo-room-core https:// origin with optional :port and trailing slash', () => {
  const secret = 'secret_token-ABC123';
  const hash = `#${encodeFragment({ h: 'https://Room.Example.COM:8443', k: secret })}`;
  const res = parseJoinLocation({ pathname: '/room/room_01/', hash });

  assert.equal(res.kind, 'ready');
  assert.equal(res.roomId, 'room_01');
  assert.equal(res.host, 'room.example.com:8443');
  assert.equal(
    res.browserUrl,
    'https://room.example.com:8443/r/room_01#k=secret_token-ABC123',
  );
  assert.equal(
    res.muxUrl,
    `owo://room/join?host=${encodeURIComponent('room.example.com:8443')}&id=room_01&k=secret_token-ABC123`,
  );
});

// ---------------------------------------------------------------------------
// 2. Empty /room/ landing state vs malformed/tampered links
// ---------------------------------------------------------------------------

test('distinguishes empty /room/ routes from malformed join links', () => {
  for (const pathname of ['/room', '/room/', '/room/index.html']) {
    const res = parseJoinLocation({ pathname, hash: '' });
    assert.equal(res.kind, 'empty', `expected empty state for ${pathname}`);
  }

  // Empty room path WITH a fragment is malformed, not empty
  const withHash = parseJoinLocation({
    pathname: '/room/',
    hash: `#${encodeFragment({ h: 'alice.tail1234.ts.net', k: 'tok123' })}`,
  });
  assert.equal(withHash.kind, 'error');
  assert.equal(withHash.code, 'invalid_room_id');

  // Room ID WITHOUT a fragment is malformed, not empty
  const noHash = parseJoinLocation({ pathname: '/room/validRoom123', hash: '' });
  assert.equal(noHash.kind, 'error');
  assert.equal(noHash.code, 'missing_fragment');
});

// ---------------------------------------------------------------------------
// 3. Room ID validation (regex + extra path segment rejection)
// ---------------------------------------------------------------------------

test('validates room-id against /^\\/room\\/([A-Za-z0-9_-]{1,64})\\/?$/', () => {
  assert.deepEqual(parseRoomId('/room/a'), { ok: true, roomId: 'a' });
  assert.deepEqual(parseRoomId(`/room/${'a'.repeat(64)}`), {
    ok: true,
    roomId: 'a'.repeat(64),
  });
  assert.deepEqual(parseRoomId('/room/Room_123-abc/'), {
    ok: true,
    roomId: 'Room_123-abc',
  });

  const invalidPaths = [
    '/',
    '/room',
    '/room/',
    '/room/index.html',
    '/room/a/b',
    '/room/a/b/',
    '/room/a/b/c',
    `/room/${'a'.repeat(65)}`,
    '/room/bad.dot',
    '/room/bad%20space',
    '/room/bad space',
    '/room/..',
    '/room/<script>',
    '/other/abc123',
  ];

  for (const pathname of invalidPaths) {
    const res = parseRoomId(pathname);
    assert.equal(res.ok, false, `expected parseRoomId to reject "${pathname}"`);
  }
});

// ---------------------------------------------------------------------------
// 4. Oversized #fragment (> 2048 chars) rejection
// ---------------------------------------------------------------------------

test('rejects #fragment exceeding 2048 characters', () => {
  assert.equal(MAX_FRAGMENT_LENGTH, 2048);

  const oversized = `#${'A'.repeat(MAX_FRAGMENT_LENGTH + 1)}`;
  const res = parseFragmentPayload(oversized);
  assert.equal(res.ok, false);
  assert.equal(res.code, 'fragment_too_large');

  const loc = parseJoinLocation({ pathname: '/room/validRoom1', hash: oversized });
  assert.equal(loc.kind, 'error');
  assert.equal(loc.code, 'fragment_too_large');
});

// ---------------------------------------------------------------------------
// 5. Adversarial phishing / injection host & payload validation
// ---------------------------------------------------------------------------

test('rejects adversarial phishing, scheme, and injection hostnames fail-closed', () => {
  const badHosts = [
    '',
    'javascript:alert(1)',
    'JAVASCRIPT:alert(1)',
    'javascript:80',
    'data:text/html,<script>alert(1)</script>',
    'data:443',
    'file:///etc/passwd',
    'vbscript:msgbox(1)',
    'http://alice.tail1234.ts.net',
    'http://example.com:8443',
    'HTTP://example.com',
    'ws://example.com',
    'wss://example.com',
    '//evil.example.com',
    'https://user:pass@example.com',
    'user@alice.tail1234.ts.net',
    'alice.tail1234.ts.net/evil',
    'https://alice.tail1234.ts.net/evil',
    'alice.tail1234.ts.net\\evil',
    'alice.tail1234.ts.net?foo=bar',
    'alice.tail1234.ts.net#frag',
    'alice.tail1234.ts.net evil.com',
    'alice.tail1234.ts.net\r\nX-Injected: 1',
    'alice.tail1234.ts.net\u0000.evil.com',
    'alice.tail1234.ts.net:0',
    'alice.tail1234.ts.net:65536',
    'alice.tail1234.ts.net:080',
    'alice.tail1234.ts.net:abc',
    'alice.tail1234.ts.net:',
    '.example.com',
    'example.com.',
    'a..example.com',
    '-bad.example.com',
    'bad-.example.com',
    'localhost',
    'evil.localhost',
    'evil.localhost:8443',
    '127.0.0.1',
    '169.254.169.254',
    'exämple.com',
  ];

  for (const host of badHosts) {
    const res = validateHost(host);
    assert.equal(res.ok, false, `expected validateHost to reject ${JSON.stringify(host)}`);

    const hash = `#${encodeFragment({ h: host, k: 'valid_token_123' })}`;
    const loc = parseJoinLocation({ pathname: '/room/validRoom1', hash });
    assert.equal(loc.kind, 'error', `expected parseJoinLocation to reject host ${JSON.stringify(host)}`);
  }
});

test('rejects malformed base64url, non-JSON, unknown keys, and bad secrets', () => {
  const badFragments = [
    '#',
    '#not+valid+base64===',
    '#not/valid/base64',
    `#${Buffer.from('not json', 'utf8').toString('base64url')}`,
    `#${Buffer.from('[]', 'utf8').toString('base64url')}`,
    `#${Buffer.from('null', 'utf8').toString('base64url')}`,
    `#${encodeFragment({ h: 'alice.ts.net' })}`,
    `#${encodeFragment({ k: 'tok123' })}`,
    `#${encodeFragment({ h: 'alice.ts.net', k: '' })}`,
    `#${encodeFragment({ h: 'alice.ts.net', k: 'has space' })}`,
    `#${encodeFragment({ h: 'alice.ts.net', k: 'tok123', extra: 'nope' })}`,
    `#${encodeFragment({ h: 123, k: 'tok123' })}`,
    `#${Buffer.from('{"__proto__":{"polluted":true},"h":"alice.ts.net","k":"tok123"}', 'utf8').toString('base64url')}`,
    // Non-canonical trailing padding bit (canonical ends in Q; R flips low padding bit).
    '#eyJoIjoiYWxpY2UudHMubmV0IiwiayI6InRvazEifR',
  ];

  for (const hash of badFragments) {
    const res = parseFragmentPayload(hash);
    assert.equal(res.ok, false, `expected parseFragmentPayload to reject ${hash}`);
  }
});

test('buildJoinUrls rejects invalid arguments fail-closed', () => {
  assert.throws(() =>
    buildJoinUrls({ host: 'javascript:alert(1)', roomId: 'abc', secret: 'tok' }),
  );
  assert.throws(() =>
    buildJoinUrls({ host: 'alice.ts.net', roomId: '../evil', secret: 'tok' }),
  );
  assert.throws(() =>
    buildJoinUrls({ host: 'alice.ts.net', roomId: 'abc', secret: 'bad space' }),
  );
});

// ---------------------------------------------------------------------------
// 6. Static security & zero-external-CDN assertions on /room/* assets
// ---------------------------------------------------------------------------

test('room/index.html meets theme, asset path, zero-inline, and zero-CDN invariants', () => {
  const html = readRepoFile('room/index.html');

  assert.match(html, /<html\s+lang="en"\s+data-owo-theme="owo_brass">/);
  assert.ok(html.includes('href="/assets/tokens.css"'), 'must load /assets/tokens.css');
  assert.ok(html.includes('href="/assets/themes.css"'), 'must load /assets/themes.css');
  assert.ok(html.includes('href="/css/styles.css"'), 'must load /css/styles.css');
  assert.ok(html.includes('href="/room/room.css"'), 'must load /room/room.css');
  assert.ok(html.includes('src="/room/theme-init.js"'), 'must load /room/theme-init.js');
  assert.ok(html.includes('src="/room/room.js"'), 'must load /room/room.js');
  assert.ok(
    html.includes('/assets/icons/owo-line.svg') || html.includes('/assets/icons/owo-room.svg'),
    'must reference local OwO icon asset',
  );

  // Zero inline <script>: only the two exact external /room/*.js tags may appear.
  const expectedScriptTags = [
    '<script src="/room/theme-init.js"></script>',
    '<script type="module" src="/room/room.js"></script>',
  ];
  for (const tag of expectedScriptTags) {
    assert.ok(html.includes(tag), `expected external script tag: ${tag}`);
  }
  assert.equal(
    html.toLowerCase().split('<script').length - 1,
    expectedScriptTags.length,
    'inline or unexpected <script> tags are forbidden',
  );

  // Zero inline <style> blocks or style="" attributes
  assert.equal(/<style\b/i.test(html), false, 'inline <style> blocks are forbidden');
  assert.equal(/\sstyle=/i.test(html), false, 'inline style attributes are forbidden');

  // Browser CTA must carry rel="noopener noreferrer"
  assert.match(html, /id="room-cta-browser"[^>]*rel="noopener noreferrer"/);

  // Zero external CDN / network asset references
  const assetRefs = [...html.matchAll(/\b(?:src|href)="([^"]+)"/gi)].map((m) => m[1]);
  for (const ref of assetRefs) {
    assert.equal(
      /^(?:https?:|\/\/)/i.test(ref),
      false,
      `external URL reference forbidden in room/index.html: ${ref}`,
    );
  }
});

test('room/*.js and room/room.css have zero external URLs, zero innerHTML, and zero auto-redirects', () => {
  const roomJs = readRepoFile('room/room.js');
  const joinLogicJs = readRepoFile('room/join-logic.js');
  const themeInitJs = readRepoFile('room/theme-init.js');
  const roomCss = readRepoFile('room/room.css');

  assert.ok(
    themeInitJs.includes("localStorage.getItem('owo-theme')"),
    'theme-init.js must initialize theme from localStorage.getItem("owo-theme")',
  );

  for (const [name, content] of [
    ['room/room.js', roomJs],
    ['room/join-logic.js', joinLogicJs],
    ['room/theme-init.js', themeInitJs],
  ]) {
    assert.equal(/\binnerHTML\b|\bouterHTML\b|\binsertAdjacentHTML\b|\bdocument\.write\b/.test(content), false, `${name} must not use unsafe DOM sinks`);
    assert.equal(/\bfetch\s*\(|\bXMLHttpRequest\b|\bsendBeacon\b|\bWebSocket\b|\bEventSource\b/.test(content), false, `${name} must make zero network requests`);
    assert.equal(/\blocation\.(?:replace|assign)\s*\(|\blocation\.href\s*=/.test(content), false, `${name} must never auto-redirect`);
  }

  assert.equal(/url\(\s*['"]?(?:https?:|\/\/)/i.test(roomCss), false, 'room.css must not load external URLs');
  assert.equal(/@import\b/i.test(roomCss), false, 'room.css must not use @import');
  assert.equal(roomCss.includes('--owo-danger'), false, 'room.css must use canonical --owo-status-error token');
  assert.ok(roomCss.includes('--owo-status-error'), 'room.css must reference --owo-status-error');
  assert.ok(roomCss.includes('--owo-accent-ink'), 'room.css must reference --owo-accent-ink');
});
