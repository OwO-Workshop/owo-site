// Suite-Synced FigJam System Architecture Canvas for The OwO Line (E3 Interactive Studio Bento)

const STYLE_ID = 'e3-system-map-style';

const ALL_SUITE = {
  id: 'all',
  anchor: 'owo-control',
  summary:
    'The complete on-machine OwO Line — control plane, native GPUI cockpit, zero-network voice, direct P2P rooms, desk hardware, FOSS CAD/print, retro 3D/pixel studios, and agent harness.',
  install:
    'brew tap OwO-Workshop/tap && brew install OwO-Workshop/tap/owo owo-room owo-maker owo-print owo-engine owo-pixel && brew install --cask owo-mux owo-speak owo-macros',
};

const ZONE_BANDS = [
  { top: 3, label: 'Layer 0 · Workflow & Telemetry', layer: 0 },
  { top: 24, label: 'Layer 1 · Core Control Plane & Cockpit', layer: 1 },
  { top: 53, label: 'Layer 2 · Hardware, Maker, Fab & Retro Studios', layer: 2 },
];

const PROTOCOL_LEGEND = [
  { kind: 'ipc', label: '0600 AF_UNIX IPC', short: 'AF_UNIX' },
  { kind: 'ui', label: 'owo-ui:// (0 TCP)', short: 'owo-ui://' },
  { kind: 'hw', label: 'USB CDC / HID', short: 'USB CDC/HID' },
  { kind: 'lan', label: 'LAN-Only TLS', short: 'LAN TLS' },
  { kind: 'asset', label: 'CAD / CLUT Assets', short: 'Assets' },
];

const PROTOCOL_SHORT = Object.fromEntries(PROTOCOL_LEGEND.map((p) => [p.kind, p.short]));

const SVG_W = 1200;
const SVG_H = 660;

function esc(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function injectStyles() {
  if (typeof document === 'undefined' || document.getElementById(STYLE_ID)) return;
  const style = document.createElement('style');
  style.id = STYLE_ID;
  style.textContent = `
.e3-sysmap {
  display: flex;
  flex-direction: column;
  gap: 14px;
  color: var(--owo-text-primary, #eceae4);
  font-family: var(--owo-font-sans, system-ui, -apple-system, sans-serif);
}

.e3-sysmap-head {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 12px 18px;
}

.e3-sysmap-title-stack {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.e3-sysmap-kicker {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  font-family: var(--owo-font-mono, ui-monospace, SFMono-Regular, monospace);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.09em;
  text-transform: uppercase;
  color: var(--owo-accent-text, var(--owo-accent-primary));
}

.e3-sysmap-heading {
  margin: 0;
  font-family: var(--owo-font-display, var(--owo-font-sans, system-ui, sans-serif));
  font-size: clamp(1.38rem, 2.2vw, 1.95rem);
  font-weight: 800;
  letter-spacing: -0.025em;
  line-height: 1.15;
  color: var(--owo-text-primary, #eceae4);
}

.e3-sysmap-hint {
  font-family: var(--owo-font-mono, ui-monospace, monospace);
  font-size: 11px;
  color: var(--owo-text-muted, #8c8f96);
}

.e3-sysmap-card {
  display: flex;
  flex-direction: column;
  border-radius: 18px;
  border: 1px solid var(--owo-border-subtle, rgba(255, 255, 255, 0.1));
  background: var(--owo-bg-panel, #17191d);
  overflow: hidden;
  box-shadow: 0 18px 44px rgba(0, 0, 0, 0.24);
}

/* Suite Bar */
.e3-suite-bar {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 18px 22px;
  background: var(--owo-bg-surface, #121417);
  border-bottom: 1px solid var(--owo-border-subtle, rgba(255, 255, 255, 0.1));
}

.e3-suite-tabs-row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px 14px;
}

.e3-suite-tabs {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

.e3-suite-tab {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 7px 13px;
  border-radius: 999px;
  border: 1px solid var(--owo-border-subtle, rgba(255, 255, 255, 0.12));
  background: var(--owo-bg-panel, #17191d);
  color: var(--owo-text-secondary, #b8b6b0);
  font-family: var(--owo-font-sans, system-ui, sans-serif);
  font-size: 12.5px;
  font-weight: 650;
  cursor: pointer;
  transition: background 150ms ease, border-color 150ms ease, color 150ms ease, transform 150ms ease;
}

.e3-suite-tab:hover {
  color: var(--owo-text-primary, #eceae4);
  border-color: rgba(var(--owo-accent-primary-rgb, 200, 168, 107), 0.55);
}

.e3-suite-tab[aria-pressed="true"] {
  background: var(--owo-accent-primary, #c8a86b);
  border-color: var(--owo-accent-primary, #c8a86b);
  color: var(--owo-accent-ink, #101113);
}

.e3-suite-count {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  min-width: 20px;
  height: 18px;
  padding: 0 6px;
  border-radius: 999px;
  font-family: var(--owo-font-mono, ui-monospace, monospace);
  font-size: 10.5px;
  font-weight: 700;
  background: rgba(128, 128, 128, 0.18);
  color: inherit;
}

.e3-suite-tab[aria-pressed="true"] .e3-suite-count {
  background: rgba(0, 0, 0, 0.18);
}

.e3-suite-meta-row {
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  align-items: center;
  gap: 12px 18px;
}

.e3-suite-summary {
  margin: 0;
  font-size: 13px;
  line-height: 1.5;
  color: var(--owo-text-secondary, #b8b6b0);
}

.e3-suite-install {
  display: flex;
  align-items: center;
  gap: 10px;
  min-width: 0;
  width: 100%;
  max-width: 100%;
  padding: 7px 10px 7px 13px;
  border-radius: 10px;
  border: 1px solid var(--owo-border-subtle, rgba(255, 255, 255, 0.1));
  background: var(--owo-terminal-bg, var(--owo-bg-window, #101113));
}

.e3-suite-install-cmd {
  flex: 1 1 auto;
  min-width: 0;
  font-family: var(--owo-font-mono, ui-monospace, monospace);
  font-size: 11.5px;
  color: var(--owo-text-primary, #eceae4);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 500px;
}

.e3-suite-copy {
  flex: 0 0 auto;
  padding: 5px 11px;
  border-radius: 7px;
  border: 1px solid transparent;
  background: var(--owo-accent-primary, #c8a86b);
  color: var(--owo-accent-ink, #101113);
  font-family: var(--owo-font-mono, ui-monospace, monospace);
  font-size: 11px;
  font-weight: 700;
  cursor: pointer;
  transition: opacity 140ms ease, transform 140ms ease;
}

.e3-suite-copy:hover {
  opacity: 0.92;
}

.e3-suite-copy.is-copied {
  background: var(--owo-state-happy, #56d364);
  color: #0b140d;
}

/* FigJam Dot-Grid Board */
.e3-figjam-board {
  position: relative;
  width: 100%;
  height: 660px;
  background-color: var(--owo-bg-window, #101113);
  background-image: radial-gradient(
    rgba(var(--owo-accent-primary-rgb, 200, 168, 107), 0.22) 1px,
    transparent 1px
  );
  background-size: 20px 20px;
  overflow: hidden;
  user-select: none;
}

.e3-figjam-band {
  position: absolute;
  left: 16px;
  right: 16px;
  border-top: 1px dashed var(--owo-border-subtle, rgba(255, 255, 255, 0.14));
  padding-top: 6px;
  pointer-events: none;
}

.e3-figjam-band-label {
  position: relative;
  z-index: 2;
  display: inline-block;
  padding: 2px 7px;
  border-radius: 4px;
  background: var(--owo-bg-window, #101113);
  font-family: var(--owo-font-mono, ui-monospace, monospace);
  font-size: 10.5px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--owo-text-secondary, #a8abb2);
}

.e3-figjam-svg {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
  z-index: 1;
}

.e3-edge-path {
  fill: none;
  stroke-linecap: round;
  stroke-width: 2.2;
  opacity: 0.88;
  transition: opacity 200ms ease, stroke-width 200ms ease;
}

.e3-edge-path.kind-ipc {
  stroke: var(--owo-accent-primary, #c8a86b);
}
.e3-edge-path.kind-ui {
  stroke: var(--owo-border-accent, #8db4ff);
}
.e3-edge-path.kind-hw {
  stroke: var(--owo-state-working, #e3b341);
  stroke-dasharray: 6 4;
}
.e3-edge-path.kind-lan {
  stroke: var(--owo-state-alert, #ff6a5c);
  stroke-dasharray: 4 4;
}
.e3-edge-path.kind-asset {
  stroke: var(--owo-state-happy, #56d364);
  stroke-dasharray: 3 3;
}

.e3-edge-path.is-dimmed {
  opacity: 0.13;
  stroke-width: 1.4;
}

.e3-edge-path.is-hover-lit {
  opacity: 1;
  stroke-width: 3;
}

/* Edge Midpoint Protocol Pills */
.e3-edge-labels {
  position: absolute;
  inset: 0;
  pointer-events: none;
  z-index: 2;
}

.e3-edge-pill {
  position: absolute;
  transform: translate(-50%, -50%);
  padding: 2px 7px;
  border-radius: 999px;
  border: 1px solid var(--owo-border-subtle, rgba(255, 255, 255, 0.12));
  background: var(--owo-bg-surface, #121417);
  color: var(--owo-text-secondary, #b8b6b0);
  font-family: var(--owo-font-mono, ui-monospace, monospace);
  font-size: 10px;
  font-weight: 600;
  white-space: nowrap;
  opacity: 0.96;
  transition: opacity 180ms ease, border-color 180ms ease, color 180ms ease, transform 180ms ease;
}

.e3-edge-pill.kind-ipc { border-color: rgba(var(--owo-accent-primary-rgb, 200, 168, 107), 0.45); }
.e3-edge-pill.kind-ui { border-color: rgba(var(--owo-border-accent-rgb, 141, 180, 255), 0.45); }
.e3-edge-pill.kind-hw { border-color: color-mix(in srgb, var(--owo-state-working, #e3b341) 50%, transparent); }
.e3-edge-pill.kind-lan { border-color: color-mix(in srgb, var(--owo-state-alert, #ff6a5c) 50%, transparent); }
.e3-edge-pill.kind-asset { border-color: color-mix(in srgb, var(--owo-state-happy, #56d364) 50%, transparent); }

.e3-edge-pill.is-subtle {
  opacity: 0;
  pointer-events: none;
}

.e3-edge-pill.is-dimmed {
  opacity: 0.1;
}

.e3-edge-pill.is-hover-lit {
  opacity: 1;
  z-index: 7;
  color: var(--owo-text-primary, #eceae4);
  background: var(--owo-bg-panel, #17191d);
  transform: translate(-50%, -50%) scale(1.04);
  box-shadow: 0 4px 14px rgba(0, 0, 0, 0.35);
}

/* Interactive Product Nodes */
.e3-figjam-nodes {
  position: absolute;
  inset: 0;
  z-index: 3;
}

.e3-node {
  position: absolute;
  transform: translate(-50%, -50%);
  display: flex;
  align-items: center;
  gap: 9px;
  min-width: 162px;
  max-width: 236px;
  padding: 8px 11px;
  border-radius: 10px;
  border: 1.5px solid rgba(var(--owo-accent-primary-rgb, 200, 168, 107), 0.62);
  background: var(--owo-bg-panel, #17191d);
  color: var(--owo-text-primary, #eceae4);
  text-align: left;
  cursor: pointer;
  z-index: 3;
  box-shadow: 0 10px 26px rgba(0, 0, 0, 0.36);
  transition:
    transform 180ms cubic-bezier(0.22, 1, 0.36, 1),
    opacity 220ms ease,
    filter 220ms ease,
    border-color 180ms ease,
    box-shadow 180ms ease;
}

.e3-node.is-anchor {
  border-color: var(--owo-accent-primary, #c8a86b);
  box-shadow:
    0 10px 28px rgba(0, 0, 0, 0.42),
    0 0 22px rgba(var(--owo-accent-primary-rgb, 200, 168, 107), 0.32);
}

.e3-node.is-dimmed {
  opacity: 0.26;
  filter: saturate(0.25);
  border-color: var(--owo-border-subtle, rgba(255, 255, 255, 0.14));
  box-shadow: none;
}

.e3-node.is-neighbor {
  opacity: 1;
  filter: none;
  border-color: var(--owo-accent-primary, #c8a86b);
  z-index: 4;
}

.e3-node:hover,
.e3-node:focus-visible {
  opacity: 1;
  filter: none;
  transform: translate(-50%, -54%) scale(1.03);
  border-color: var(--owo-accent-primary, #c8a86b);
  z-index: 6;
  box-shadow:
    0 14px 32px rgba(0, 0, 0, 0.45),
    0 0 0 2px rgba(var(--owo-accent-primary-rgb, 200, 168, 107), 0.25);
}

.e3-node.is-playing {
  opacity: 1;
  filter: none;
  border-color: var(--owo-border-accent, #8db4ff);
  z-index: 7;
  box-shadow:
    0 14px 32px rgba(0, 0, 0, 0.48),
    0 0 0 3px rgba(var(--owo-border-accent-rgb, 141, 180, 255), 0.42);
}

.e3-node-icon-wrap {
  position: relative;
  flex: 0 0 30px;
  width: 30px;
  height: 30px;
  border-radius: 7px;
  background: var(--owo-bg-surface-active, #1f2228);
  border: 1px solid var(--owo-border-subtle, rgba(255, 255, 255, 0.08));
  display: flex;
  align-items: center;
  justify-content: center;
}

.e3-node-icon {
  width: 22px;
  height: 22px;
  object-fit: contain;
  display: block;
}

.e3-node-icon-wrap .e3-state-dot {
  position: absolute;
  right: -3px;
  bottom: -3px;
  width: 9px;
  height: 9px;
  border-radius: 999px;
  border: 1.5px solid var(--owo-bg-panel, #17191d);
  background: var(--dot-color, var(--owo-state-idle, #7c5cff));
}

.e3-node-text {
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 2px;
}

.e3-node-name {
  font-size: 12px;
  font-weight: 750;
  line-height: 1.2;
  color: var(--owo-text-primary, #eceae4);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.e3-node-badge {
  font-family: var(--owo-font-mono, ui-monospace, monospace);
  font-size: 10.5px;
  line-height: 1.2;
  color: var(--owo-text-secondary, #a8abb2);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* Mobile Stacked Layer List (< 760px) */
.e3-figjam-mobile {
  display: none;
  flex-direction: column;
  gap: 16px;
  padding: 16px;
  background: var(--owo-bg-window, #101113);
}

.e3-mobile-layer {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.e3-mobile-layer-title {
  font-family: var(--owo-font-mono, ui-monospace, monospace);
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--owo-text-muted, #8c8f96);
  padding-bottom: 4px;
  border-bottom: 1px dashed var(--owo-border-subtle, rgba(255, 255, 255, 0.14));
}

.e3-mobile-node-list {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.e3-mobile-node {
  display: flex;
  align-items: center;
  gap: 11px;
  width: 100%;
  padding: 10px 12px;
  border-radius: 10px;
  border: 1.5px solid rgba(var(--owo-accent-primary-rgb, 200, 168, 107), 0.55);
  background: var(--owo-bg-panel, #17191d);
  color: var(--owo-text-primary, #eceae4);
  text-align: left;
  cursor: pointer;
  transition: opacity 180ms ease, border-color 180ms ease;
}

.e3-mobile-node.is-anchor {
  border-color: var(--owo-accent-primary, #c8a86b);
}

.e3-mobile-node.is-dimmed {
  opacity: 0.34;
  border-color: var(--owo-border-subtle, rgba(255, 255, 255, 0.12));
}

.e3-mobile-node.is-playing {
  opacity: 1;
  border-color: var(--owo-border-accent, #8db4ff);
  box-shadow: 0 0 0 2px rgba(var(--owo-border-accent-rgb, 141, 180, 255), 0.4);
}

.e3-mobile-node-meta {
  flex: 1 1 auto;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.e3-mobile-chips {
  display: flex;
  flex-wrap: wrap;
  gap: 5px;
}

.e3-mobile-chip {
  padding: 1px 6px;
  border-radius: 4px;
  font-family: var(--owo-font-mono, ui-monospace, monospace);
  font-size: 9.5px;
  background: var(--owo-bg-surface-active, #1f2228);
  color: var(--owo-text-secondary, #b8b6b0);
  border: 1px solid var(--owo-border-subtle, rgba(255, 255, 255, 0.1));
}

/* Protocol Legend Footer */
.e3-figjam-legend {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px 18px;
  padding: 11px 20px;
  background: var(--owo-bg-surface, #121417);
  border-top: 1px solid var(--owo-border-subtle, rgba(255, 255, 255, 0.1));
  font-family: var(--owo-font-mono, ui-monospace, monospace);
  font-size: 10.5px;
  color: var(--owo-text-secondary, #b8b6b0);
}

.e3-legend-items {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 10px 16px;
}

.e3-legend-item {
  display: inline-flex;
  align-items: center;
  gap: 7px;
}

.e3-legend-swatch {
  display: inline-block;
  width: 18px;
  height: 0;
  border-top: 2px solid var(--owo-accent-primary, #c8a86b);
}
.e3-legend-swatch.kind-ui { border-top-color: var(--owo-border-accent, #8db4ff); }
.e3-legend-swatch.kind-hw { border-top: 2px dashed var(--owo-state-working, #e3b341); }
.e3-legend-swatch.kind-lan { border-top: 2px dotted var(--owo-state-alert, #ff6a5c); }
.e3-legend-swatch.kind-asset { border-top: 2px dotted var(--owo-state-happy, #56d364); }

.e3-graph-status {
  color: var(--owo-text-muted, #8c8f96);
  font-weight: 600;
}

/* Focus & Reduced Motion */
.e3-sysmap button:focus-visible {
  outline: 2px solid var(--owo-accent-primary, #c8a86b);
  outline-offset: 2px;
}

@media (max-width: 1020px) {
  .e3-suite-meta-row {
    grid-template-columns: minmax(0, 1fr);
  }
  .e3-suite-install {
    width: 100%;
    justify-content: space-between;
  }
  .e3-suite-install-cmd {
    max-width: 100%;
  }
  .e3-node {
    min-width: 138px;
    max-width: 196px;
    padding: 7px 9px;
  }
}

@media (max-width: 759px) {
  .e3-figjam-board {
    display: none;
  }
  .e3-figjam-mobile {
    display: flex;
  }
  .e3-suite-bar {
    padding: 14px 16px;
  }
  .e3-figjam-legend {
    padding: 10px 16px;
  }
}

@media (prefers-reduced-motion: reduce) {
  .e3-node,
  .e3-edge-path,
  .e3-edge-pill,
  .e3-suite-tab,
  .e3-suite-copy {
    transition: none !important;
  }
  .e3-node:hover,
  .e3-node:focus-visible {
    transform: translate(-50%, -50%) !important;
  }
}
`;
  document.head.appendChild(style);
}

async function copyText(text) {
  if (navigator.clipboard && navigator.clipboard.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (_) {
      // Fallback below
    }
  }
  const ta = document.createElement('textarea');
  ta.value = text;
  ta.setAttribute('readonly', '');
  ta.style.position = 'fixed';
  ta.style.opacity = '0';
  document.body.appendChild(ta);
  ta.select();
  let ok = false;
  try {
    ok = document.execCommand('copy');
  } catch (_) {
    ok = false;
  }
  ta.remove();
  return ok;
}

function buildEdgePath(fromNode, toNode) {
  const x1 = (fromNode.x / 100) * SVG_W;
  const y1 = (fromNode.y / 100) * SVG_H;
  const x2 = (toNode.x / 100) * SVG_W;
  const y2 = (toNode.y / 100) * SVG_H;
  let cy1;
  let cy2;
  if (Math.abs(y2 - y1) < 35) {
    cy1 = Math.max(y1, y2) + 36;
    cy2 = cy1;
  } else {
    cy1 = y1 + 0.52 * (y2 - y1);
    cy2 = y2 - 0.52 * (y2 - y1);
  }
  return `M ${x1.toFixed(1)} ${y1.toFixed(1)} C ${x1.toFixed(1)} ${cy1.toFixed(1)}, ${x2.toFixed(1)} ${cy2.toFixed(1)}, ${x2.toFixed(1)} ${y2.toFixed(1)}`;
}

export function initSystemMap(container, data, callbacks = {}) {
  if (!container) {
    throw new Error('initSystemMap requires a valid container element');
  }
  injectStyles();

  const { onSuiteChange, onSelectProduct } = callbacks || {};
  const products = data?.products ?? [];
  const graphNodes = data?.graph?.nodes ?? [];
  const graphEdges = data?.graph?.edges ?? [];
  const stateHexById = Object.fromEntries((data?.states ?? []).map((s) => [s.id, s.hex]));
  const productById = Object.fromEntries(products.map((p) => [p.id, p]));
  const nodeById = Object.fromEntries(graphNodes.map((n) => [n.id, n]));

  const allProductIds = products.map((p) => p.id);
  const suites = [
    ...(data?.suites ?? []),
    { ...ALL_SUITE, name: `All ${products.length} Instruments`, products: allProductIds },
  ];
  const suiteById = Object.fromEntries(suites.map((s) => [s.id, s]));

  // Precompute adjacency and edge protocol chips per node
  const neighborsByNode = new Map();
  const kindsByNode = new Map();
  for (const n of graphNodes) {
    neighborsByNode.set(n.id, new Set());
    kindsByNode.set(n.id, new Set());
  }
  for (const e of graphEdges) {
    neighborsByNode.get(e.from)?.add(e.to);
    neighborsByNode.get(e.to)?.add(e.from);
    kindsByNode.get(e.from)?.add(e.kind);
    kindsByNode.get(e.to)?.add(e.kind);
  }

  let activeSuiteId = 'all';
  let playingProductId = null;
  let hoveredNodeId = null;
  let copyTimer = null;

  // Build SVG edges & midpoint protocol pills
  const svgPathsHtml = graphEdges
    .map((edge, idx) => {
      const fromNode = nodeById[edge.from];
      const toNode = nodeById[edge.to];
      if (!fromNode || !toNode) return '';
      const d = buildEdgePath(fromNode, toNode);
      return `<path class="e3-edge-path kind-${esc(edge.kind)}" data-edge-idx="${idx}" data-from="${esc(edge.from)}" data-to="${esc(edge.to)}" d="${d}" />`;
    })
    .join('');

  const edgePillsHtml = graphEdges
    .map((edge, idx) => {
      const fromNode = nodeById[edge.from];
      const toNode = nodeById[edge.to];
      if (!fromNode || !toNode) return '';
      const t = edge.labelT ?? 0.5;
      const midX = fromNode.x + (toNode.x - fromNode.x) * t;
      const midY = fromNode.y + (toNode.y - fromNode.y) * t;
      return `<span class="e3-edge-pill kind-${esc(edge.kind)}" data-edge-idx="${idx}" data-from="${esc(edge.from)}" data-to="${esc(edge.to)}" style="left:${midX.toFixed(2)}%;top:${midY.toFixed(2)}%;">${esc(edge.label)}</span>`;
    })
    .join('');

  // Build desktop nodes
  const desktopNodesHtml = graphNodes
    .map((node) => {
      const p = productById[node.id];
      if (!p) return '';
      const dotHex = stateHexById[p.state] || '#7C5CFF';
      const dotVar = `var(--owo-state-${p.state || 'idle'}, ${dotHex})`;
      return `
        <button
          type="button"
          class="e3-node"
          data-node-id="${esc(node.id)}"
          style="left:${node.x}%;top:${node.y}%;"
          title="Play ${esc(p.name)} Animatic"
          aria-label="Play ${esc(p.name)} Animatic"
        >
          <span class="e3-node-icon-wrap">
            <img class="e3-node-icon" src="${esc(p.icon)}" alt="" loading="lazy" />
            <span class="e3-state-dot" style="--dot-color:${dotVar};" aria-hidden="true"></span>
          </span>
          <span class="e3-node-text">
            <span class="e3-node-name">${esc(p.name)}</span>
            <span class="e3-node-badge">${esc(node.badge || p.shortName)}</span>
          </span>
        </button>`;
    })
    .join('');

  // Build mobile stacked layers (Layer 0, 1, 2)
  const mobileLayersHtml = ZONE_BANDS.map((band) => {
    const layerNodes = graphNodes.filter((n) => (productById[n.id]?.layer ?? 2) === band.layer);
    const itemsHtml = layerNodes
      .map((node) => {
        const p = productById[node.id];
        if (!p) return '';
        const dotHex = stateHexById[p.state] || '#7C5CFF';
        const dotVar = `var(--owo-state-${p.state || 'idle'}, ${dotHex})`;
        const chips = [...(kindsByNode.get(node.id) ?? [])]
          .map((kind) => `<span class="e3-mobile-chip">${esc(PROTOCOL_SHORT[kind] || kind)}</span>`)
          .join('');
        return `
          <button
            type="button"
            class="e3-mobile-node"
            data-node-id="${esc(node.id)}"
            aria-label="Play ${esc(p.name)} Animatic"
          >
            <span class="e3-node-icon-wrap">
              <img class="e3-node-icon" src="${esc(p.icon)}" alt="" loading="lazy" />
              <span class="e3-state-dot" style="--dot-color:${dotVar};" aria-hidden="true"></span>
            </span>
            <span class="e3-mobile-node-meta">
              <span class="e3-node-name">${esc(p.name)}</span>
              <span class="e3-node-badge">${esc(node.badge || p.shortName)}</span>
              <span class="e3-mobile-chips">${chips}</span>
            </span>
          </button>`;
      })
      .join('');
    return `
      <div class="e3-mobile-layer">
        <div class="e3-mobile-layer-title">${esc(band.label)}</div>
        <div class="e3-mobile-node-list">${itemsHtml}</div>
      </div>`;
  }).join('');

  const suiteTabsHtml = suites
    .map(
      (s) => `
      <button
        type="button"
        class="e3-suite-tab"
        data-suite-id="${esc(s.id)}"
        aria-pressed="${s.id === activeSuiteId ? 'true' : 'false'}"
      >
        <span>${esc(s.name)}</span>
        <span class="e3-suite-count">${s.products.length}</span>
      </button>`
    )
    .join('');

  const zoneBandsHtml = ZONE_BANDS.map(
    (b) => `
      <div class="e3-figjam-band" style="top:${b.top}%;" aria-hidden="true">
        <span class="e3-figjam-band-label">${esc(b.label)}</span>
      </div>`
  ).join('');

  const legendItemsHtml = PROTOCOL_LEGEND.map(
    (item) => `
      <span class="e3-legend-item">
        <span class="e3-legend-swatch kind-${esc(item.kind)}" aria-hidden="true"></span>
        <span>${esc(item.label)}</span>
      </span>`
  ).join('');

  container.innerHTML = `
    <div class="e3-sysmap">
      <div class="e3-sysmap-head">
        <div class="e3-sysmap-title-stack">
          <span class="e3-sysmap-kicker">SYSTEM ARCHITECTURE · INTERACTIVE FIGJAM MAP</span>
          <h2 class="e3-sysmap-heading">How all ${products.length} instruments wire together</h2>
        </div>
        <span class="e3-sysmap-hint">Hover to trace wires · Click any node to play its animatic</span>
      </div>

      <div class="e3-sysmap-card">
        <div class="e3-suite-bar">
          <div class="e3-suite-tabs-row">
            <div class="e3-suite-tabs" role="group" aria-label="Persona Suite Filter">
              ${suiteTabsHtml}
            </div>
          </div>
          <div class="e3-suite-meta-row">
            <p class="e3-suite-summary" data-role="suite-summary"></p>
            <div class="e3-suite-install">
              <code class="e3-suite-install-cmd" data-role="suite-install"></code>
              <button type="button" class="e3-suite-copy" data-role="copy-suite">Copy Suite</button>
            </div>
          </div>
        </div>

        <div class="e3-figjam-board" role="region" aria-label="Interactive System Architecture Diagram">
          ${zoneBandsHtml}
          <svg
            class="e3-figjam-svg"
            viewBox="0 0 ${SVG_W} ${SVG_H}"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            ${svgPathsHtml}
          </svg>
          <div class="e3-edge-labels" aria-hidden="true">
            ${edgePillsHtml}
          </div>
          <div class="e3-figjam-nodes">
            ${desktopNodesHtml}
          </div>
        </div>

        <div class="e3-figjam-mobile" role="region" aria-label="System Architecture Layers">
          ${mobileLayersHtml}
        </div>

        <div class="e3-figjam-legend">
          <div class="e3-legend-items">${legendItemsHtml}</div>
          <span class="e3-graph-status" data-role="graph-status" aria-live="polite"></span>
        </div>
      </div>
    </div>
  `;

  // Cache DOM references
  const tabEls = [...container.querySelectorAll('.e3-suite-tab')];
  const summaryEl = container.querySelector('[data-role="suite-summary"]');
  const installEl = container.querySelector('[data-role="suite-install"]');
  const copyBtn = container.querySelector('[data-role="copy-suite"]');
  const statusEl = container.querySelector('[data-role="graph-status"]');
  const desktopNodeEls = [...container.querySelectorAll('.e3-node')];
  const mobileNodeEls = [...container.querySelectorAll('.e3-mobile-node')];
  const edgePathEls = [...container.querySelectorAll('.e3-edge-path')];
  const edgePillEls = [...container.querySelectorAll('.e3-edge-pill')];

  function renderState() {
    const suite = suiteById[activeSuiteId] || suiteById.all;
    const activeIds = new Set(suite.products);
    const hoverNeighbors = hoveredNodeId ? neighborsByNode.get(hoveredNodeId) || new Set() : null;

    // Suite tabs & metadata
    for (const btn of tabEls) {
      btn.setAttribute('aria-pressed', btn.dataset.suiteId === suite.id ? 'true' : 'false');
    }
    if (summaryEl) summaryEl.textContent = suite.summary;
    if (installEl) {
      installEl.textContent = suite.install;
      installEl.title = suite.install;
    }
    if (statusEl) {
      statusEl.textContent = `Showing ${suite.name} (${activeIds.size}/${allProductIds.length} instruments lit)`;
    }

    // Desktop nodes
    for (const el of desktopNodeEls) {
      const id = el.dataset.nodeId;
      const inSuite = activeIds.has(id);
      const isAnchor = suite.anchor === id;
      const isPlaying = playingProductId === id;

      let isDimmed = !inSuite;
      let isNeighbor = false;

      if (hoveredNodeId) {
        const isHovered = id === hoveredNodeId;
        isNeighbor = hoverNeighbors.has(id);
        isDimmed = !isHovered && !isNeighbor;
      }

      el.classList.toggle('is-anchor', isAnchor && !hoveredNodeId);
      el.classList.toggle('is-dimmed', isDimmed);
      el.classList.toggle('is-neighbor', isNeighbor);
      el.classList.toggle('is-playing', isPlaying);
    }

    // Mobile nodes
    for (const el of mobileNodeEls) {
      const id = el.dataset.nodeId;
      el.classList.toggle('is-anchor', suite.anchor === id);
      el.classList.toggle('is-dimmed', !activeIds.has(id));
      el.classList.toggle('is-playing', playingProductId === id);
    }

    // Edges & midpoint pills
    for (let i = 0; i < edgePathEls.length; i++) {
      const pathEl = edgePathEls[i];
      const pillEl = edgePillEls[i];
      const from = pathEl.dataset.from;
      const to = pathEl.dataset.to;
      const edgeLitBySuite = activeIds.has(from) && activeIds.has(to);

      let edgeDimmed = !edgeLitBySuite;
      let edgeHoverLit = false;
      let pillSubtle = suite.id === 'all' && !hoveredNodeId;

      if (hoveredNodeId) {
        edgeHoverLit = from === hoveredNodeId || to === hoveredNodeId;
        edgeDimmed = !edgeHoverLit;
        pillSubtle = false;
      }

      pathEl.classList.toggle('is-dimmed', edgeDimmed);
      pathEl.classList.toggle('is-hover-lit', edgeHoverLit);

      if (pillEl) {
        pillEl.classList.toggle('is-dimmed', edgeDimmed);
        pillEl.classList.toggle('is-hover-lit', edgeHoverLit);
        pillEl.classList.toggle('is-subtle', pillSubtle && !edgeDimmed);
      }
    }
  }

  // Event listeners: Suite tabs
  for (const btn of tabEls) {
    btn.addEventListener('click', () => {
      const nextId = btn.dataset.suiteId;
      if (!suiteById[nextId] || nextId === activeSuiteId) return;
      activeSuiteId = nextId;
      renderState();
      onSuiteChange?.(activeSuiteId);
    });
  }

  // Event listener: Copy suite install command
  if (copyBtn) {
    copyBtn.addEventListener('click', async () => {
      const suite = suiteById[activeSuiteId] || suiteById.all;
      await copyText(suite.install);
      copyBtn.textContent = 'Copied ✓';
      copyBtn.classList.add('is-copied');
      if (copyTimer) clearTimeout(copyTimer);
      copyTimer = setTimeout(() => {
        copyBtn.textContent = 'Copy Suite';
        copyBtn.classList.remove('is-copied');
      }, 1600);
    });
  }

  // Event listeners: Desktop nodes (hover, focus, click)
  for (const el of desktopNodeEls) {
    const id = el.dataset.nodeId;
    el.addEventListener('mouseenter', () => {
      hoveredNodeId = id;
      renderState();
    });
    el.addEventListener('mouseleave', () => {
      if (hoveredNodeId === id) {
        hoveredNodeId = null;
        renderState();
      }
    });
    el.addEventListener('focus', () => {
      hoveredNodeId = id;
      renderState();
    });
    el.addEventListener('blur', () => {
      if (hoveredNodeId === id) {
        hoveredNodeId = null;
        renderState();
      }
    });
    el.addEventListener('click', () => {
      onSelectProduct?.(id);
    });
  }

  // Event listeners: Mobile nodes (click)
  for (const el of mobileNodeEls) {
    const id = el.dataset.nodeId;
    el.addEventListener('click', () => {
      onSelectProduct?.(id);
    });
  }

  // Initial render
  renderState();

  return {
    setSuite(suiteId) {
      const resolved = suiteById[suiteId] ? suiteId : 'all';
      if (resolved === activeSuiteId) return;
      activeSuiteId = resolved;
      renderState();
    },
    setPlayingProduct(productId) {
      playingProductId = productId || null;
      renderState();
    },
  };
}
