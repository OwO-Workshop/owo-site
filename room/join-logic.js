// Pure, zero-DOM ESM parser and fail-closed validator for OwO Room join links.

export const MAX_FRAGMENT_LENGTH = 2048;

const ROOM_PATH_RE = /^\/room\/([A-Za-z0-9_-]{1,64})\/?$/;
const EMPTY_ROOM_PATH_RE = /^\/room(?:\/index\.html|\/)?$/;
const ROOM_ID_RE = /^[A-Za-z0-9_-]{1,64}$/;
const BASE64URL_RE = /^[A-Za-z0-9_-]+$/;
const SECRET_RE = /^[A-Za-z0-9_-]{1,512}$/;
const ASCII_PRINTABLE_NO_WS_RE = /^[\x21-\x7e]+$/;
const DISALLOWED_AUTHORITY_RE = /[@/\\?#]/;
const DNS_LABEL_RE = /^[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?$/;
const TLD_LABEL_RE = /^(?:[a-z]{2,}|xn--[a-z0-9-]{2,})$/;
const PORT_RE = /^[1-9][0-9]{0,4}$/;
const MAX_HOST_LENGTH = 253;

export function parseRoomId(pathname) {
  if (typeof pathname !== 'string') {
    return { ok: false, error: 'Missing room identifier in link path.' };
  }
  const match = ROOM_PATH_RE.exec(pathname);
  if (!match) {
    return { ok: false, error: 'Invalid room identifier in link path.' };
  }
  return { ok: true, roomId: match[1] };
}

export function validateHost(rawHost) {
  if (typeof rawHost !== 'string' || rawHost.length === 0) {
    return { ok: false, error: 'Missing target host in join payload.' };
  }
  if (!ASCII_PRINTABLE_NO_WS_RE.test(rawHost)) {
    return { ok: false, error: 'Target host contains whitespace, control, or non-ASCII characters.' };
  }

  // Accept either bare host[:port] or https://host[:port] (owo-room-core wire format).
  const authority = rawHost.startsWith('https://') ? rawHost.slice('https://'.length) : rawHost;
  if (authority.length === 0 || DISALLOWED_AUTHORITY_RE.test(authority)) {
    return { ok: false, error: 'Target host must be an HTTPS domain without credentials, paths, or queries.' };
  }

  let hostname = authority;
  let port = null;
  const colonIdx = authority.indexOf(':');
  if (colonIdx !== -1) {
    // Reject multiple colons, schemes (e.g. javascript:, data:, http:), or empty port.
    if (authority.indexOf(':', colonIdx + 1) !== -1) {
      return { ok: false, error: 'Target host contains an invalid port or scheme.' };
    }
    hostname = authority.slice(0, colonIdx);
    const portStr = authority.slice(colonIdx + 1);
    if (!PORT_RE.test(portStr)) {
      return { ok: false, error: 'Target host contains an invalid port.' };
    }
    const portNum = Number(portStr);
    if (!Number.isInteger(portNum) || portNum < 1 || portNum > 65535) {
      return { ok: false, error: 'Target host port is out of range.' };
    }
    port = portStr;
  }

  const lowerHost = hostname.toLowerCase();
  if (
    lowerHost.length === 0 ||
    lowerHost.length > MAX_HOST_LENGTH ||
    !lowerHost.includes('.') ||
    lowerHost.startsWith('.') ||
    lowerHost.endsWith('.')
  ) {
    return { ok: false, error: 'Target host must be a valid fully qualified domain name.' };
  }

  const labels = lowerHost.split('.');
  for (const label of labels) {
    if (!DNS_LABEL_RE.test(label)) {
      return { ok: false, error: 'Target host contains an invalid DNS label.' };
    }
  }
  const tld = labels[labels.length - 1];
  if (!TLD_LABEL_RE.test(tld) || tld === 'localhost') {
    return { ok: false, error: 'Target host must use a valid non-local domain name.' };
  }

  return { ok: true, host: port ? `${lowerHost}:${port}` : lowerHost };
}

function decodeBase64UrlToUtf8(encoded) {
  if (!BASE64URL_RE.test(encoded) || encoded.length % 4 === 1) {
    return null;
  }
  const padded = encoded.replace(/-/g, '+').replace(/_/g, '/').padEnd(
    encoded.length + ((4 - (encoded.length % 4)) % 4),
    '=',
  );
  try {
    const binary = atob(padded);
    // Reject non-canonical trailing padding bits per RFC 4648 §3.5.
    const canonical = btoa(binary).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    if (canonical !== encoded) {
      return null;
    }
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) {
      bytes[i] = binary.charCodeAt(i);
    }
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch {
    return null;
  }
}

export function parseFragmentPayload(rawHash) {
  if (typeof rawHash !== 'string') {
    return { ok: false, code: 'missing_fragment', error: 'Missing join payload in link fragment.' };
  }
  const fragment = rawHash.startsWith('#') ? rawHash.slice(1) : rawHash;
  if (fragment.length === 0) {
    return { ok: false, code: 'missing_fragment', error: 'Missing join payload in link fragment.' };
  }
  if (fragment.length > MAX_FRAGMENT_LENGTH) {
    return {
      ok: false,
      code: 'fragment_too_large',
      error: `Join payload exceeds the ${MAX_FRAGMENT_LENGTH}-character safety limit.`,
    };
  }

  const jsonText = decodeBase64UrlToUtf8(fragment);
  if (jsonText === null) {
    return { ok: false, code: 'invalid_encoding', error: 'Join payload is not valid base64url UTF-8.' };
  }

  let parsed;
  try {
    parsed = JSON.parse(jsonText);
  } catch {
    return { ok: false, code: 'invalid_json', error: 'Join payload is not valid JSON.' };
  }

  if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return { ok: false, code: 'invalid_schema', error: 'Join payload must be a JSON object.' };
  }

  const keys = Object.keys(parsed);
  if (keys.length !== 2 || !Object.hasOwn(parsed, 'h') || !Object.hasOwn(parsed, 'k')) {
    return { ok: false, code: 'invalid_schema', error: 'Join payload must contain only "h" and "k" fields.' };
  }

  const hostResult = validateHost(parsed.h);
  if (!hostResult.ok) {
    return { ok: false, code: 'invalid_host', error: hostResult.error };
  }

  if (typeof parsed.k !== 'string' || !SECRET_RE.test(parsed.k)) {
    return { ok: false, code: 'invalid_secret', error: 'Join payload contains an invalid room secret.' };
  }

  return { ok: true, host: hostResult.host, secret: parsed.k };
}

export function buildJoinUrls({ host, roomId, secret }) {
  const hostResult = validateHost(host);
  if (!hostResult.ok) {
    throw new Error(hostResult.error);
  }
  if (typeof roomId !== 'string' || !ROOM_ID_RE.test(roomId)) {
    throw new Error('Invalid room ID.');
  }
  if (typeof secret !== 'string' || !SECRET_RE.test(secret)) {
    throw new Error('Invalid room secret.');
  }

  const encHost = encodeURIComponent(hostResult.host);
  const encId = encodeURIComponent(roomId);
  const encSecret = encodeURIComponent(secret);

  return {
    muxUrl: `owo://room/join?host=${encHost}&id=${encId}&k=${encSecret}`,
    browserUrl: `https://${hostResult.host}/r/${encId}#k=${encSecret}`,
  };
}

export function parseJoinLocation({ pathname = '', hash = '' } = {}) {
  const safePath = typeof pathname === 'string' ? pathname : '';
  const safeHash = typeof hash === 'string' ? hash : '';
  const fragment = safeHash.startsWith('#') ? safeHash.slice(1) : safeHash;

  if (EMPTY_ROOM_PATH_RE.test(safePath) && fragment.length === 0) {
    return { kind: 'empty' };
  }

  const idResult = parseRoomId(safePath);
  if (!idResult.ok) {
    return { kind: 'error', code: 'invalid_room_id', message: idResult.error };
  }

  const payloadResult = parseFragmentPayload(safeHash);
  if (!payloadResult.ok) {
    return { kind: 'error', code: payloadResult.code, message: payloadResult.error };
  }

  const { muxUrl, browserUrl } = buildJoinUrls({
    host: payloadResult.host,
    roomId: idResult.roomId,
    secret: payloadResult.secret,
  });

  return {
    kind: 'ready',
    roomId: idResult.roomId,
    host: payloadResult.host,
    secret: payloadResult.secret,
    muxUrl,
    browserUrl,
  };
}
