import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';

const TERMINAL_GLB_URL = './assets/models/owo_terminal_v3_components.glb';
const PAD_GLB_URL = './assets/models/owo_pad_components.glb';
const TERMINAL_PCB_SVG_URL = './assets/models/terminal-real-traces.svg';
const PAD_PCB_SVG_URL = './assets/models/pad-real-traces.svg';
const OFFSETS_URL = './assets/models/blowout-offsets.json';
const FALLBACK_IMG_URL = './assets/models/fallback-blowout.png';

const TERMINAL_MODEL_KEY = 'terminal_components';
const PAD_MODEL_KEY = 'pad_components';

const AMOLED_WIDTH = 600;
const AMOLED_HEIGHT = 450;
const AMOLED_FPS_INTERVAL_MS = 1000 / 30;

const BLOWOUT_MODES = [
  { id: 'assembled', label: 'Assembled', defaultFactor: 0.0 },
  { id: 'cutaway', label: 'Cutaway', defaultFactor: 0.85 },
  { id: 'full_blowout', label: 'Full Blowout', defaultFactor: 0.85 },
  { id: 'pcb_ic_blowout', label: 'PCB / IC', defaultFactor: 0.85 },
];

const CAMERA_PRESETS = [
  { id: 'hero', label: 'Desk View' },
  { id: 'amoled', label: 'AMOLED' },
  { id: 'top', label: 'Top PCB' },
  { id: 'bottom', label: 'Brass Base' },
];

const DEFAULT_STATES = [
  { id: 'idle', label: 'Idle Violet', hex: '#7C5CFF' },
  { id: 'thinking', label: 'Telemetry Cyan', hex: '#39C5CF' },
  { id: 'working', label: 'Working Amber', hex: '#E3B341' },
  { id: 'happy', label: 'Status Green', hex: '#56D364' },
  { id: 'alert', label: 'Alert Coral', hex: '#FF6A5C' },
  { id: 'sleeping', label: 'Sleeping Indigo', hex: '#282A5C' },
];

const KEY_ACTIONS = [
  {
    index: 0,
    label: '[K1] Hop',
    keycapName: 'Keycap_Left',
    switchName: 'Cherry_MX2A_G1NW_Switch_01',
    ledName: 'SK6812MINI_E_PerKey_LED_01',
    stateId: 'working',
    subtitle: 'F13 HOP · NEXT AGENT',
  },
  {
    index: 1,
    label: '[K2] Speak',
    keycapName: 'Keycap_Center',
    switchName: 'Cherry_MX2A_G1NW_Switch_02',
    ledName: 'SK6812MINI_E_PerKey_LED_02',
    stateId: 'thinking',
    subtitle: 'F16 SPEAK · LISTENING...',
  },
  {
    index: 2,
    label: '[K3] Approve',
    keycapName: 'Keycap_Right',
    switchName: 'Cherry_MX2A_G1NW_Switch_03',
    ledName: 'SK6812MINI_E_PerKey_LED_03',
    stateId: 'happy',
    subtitle: 'F17 APPROVE · CHECKS PASS',
  },
];

const KEY_TRAVEL_M = 0.0038;
const KEY_ANIM_MS = 260;
const DOCK_MAX_GAP_M = 0.042;
const DOCK_MAX_GAP_MM = 42;
const XRAY_OPACITY = 0.18;
const DIFFUSER_OPACITY = 0.78;
const COVER_GLASS_OPACITY = 0.14;

const STATE_HEX_MAP = Object.fromEntries(DEFAULT_STATES.map((s) => [s.id, s.hex]));

function injectBaseStyles() {
  if (typeof document === 'undefined' || document.getElementById('e3-hw-3d-styles')) {
    return;
  }
  const style = document.createElement('style');
  style.id = 'e3-hw-3d-styles';
  style.textContent = `
:where(.e3-hw-root) {
  display: flex;
  flex-direction: column;
  gap: 10px;
  width: 100%;
  height: 100%;
  min-height: 460px;
  color: var(--owo-text-primary, #eef0f7);
  font-family: var(--owo-font-sans, system-ui, -apple-system, sans-serif);
}
:where(.e3-hw-header) {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px 12px;
}
:where(.e3-hw-kicker) {
  font-family: var(--owo-font-mono, ui-monospace, SFMono-Regular, monospace);
  font-size: 10.5px;
  letter-spacing: 0.06em;
  text-transform: uppercase;
  color: var(--owo-text-secondary, #9aa1b4);
}
:where(.e3-hw-pills), :where(.e3-hw-btn-group), :where(.e3-hw-states), :where(.e3-hw-keys) {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
}
:where(.e3-hw-pill), :where(.e3-hw-cam-btn), :where(.e3-hw-key-btn) {
  appearance: none;
  border: 1px solid var(--owo-border-subtle, rgba(255, 255, 255, 0.12));
  background: var(--owo-bg-surface, rgba(255, 255, 255, 0.04));
  color: var(--owo-text-secondary, #b5bccf);
  font-family: var(--owo-font-mono, ui-monospace, SFMono-Regular, monospace);
  font-size: 11px;
  padding: 4px 9px;
  border-radius: 999px;
  cursor: pointer;
  transition: background 140ms ease, border-color 140ms ease, color 140ms ease, transform 90ms ease;
}
:where(.e3-hw-pill:hover), :where(.e3-hw-cam-btn:hover), :where(.e3-hw-key-btn:hover) {
  border-color: var(--owo-accent-primary, #c8a86b);
  color: var(--owo-text-primary, #ffffff);
}
:where(.e3-hw-pill.is-active), :where(.e3-hw-cam-btn.is-active), :where(.e3-hw-key-btn.is-pressed) {
  background: color-mix(in srgb, var(--hw-accent, #7C5CFF) 22%, transparent);
  border-color: var(--hw-accent, #7C5CFF);
  color: var(--owo-text-primary, #eceae4);
}
:where(.e3-hw-key-btn.is-pressed) {
  transform: translateY(1px);
}
:where(.e3-hw-canvas-wrap) {
  position: relative;
  flex: 1 1 320px;
  min-height: 320px;
  width: 100%;
  border-radius: 14px;
  overflow: hidden;
  border: 1px solid var(--owo-border-subtle, rgba(255, 255, 255, 0.09));
  background: radial-gradient(circle at 50% 42%, rgba(36, 40, 56, 0.85) 0%, #0a0c12 78%);
}
:where(.e3-hw-canvas-wrap canvas) {
  display: block;
  width: 100%;
  height: 100%;
  cursor: grab;
}
:where(.e3-hw-canvas-wrap canvas:active) {
  cursor: grabbing;
}
:where(.e3-hw-overlay-status) {
  position: absolute;
  inset: 0;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 8px;
  background: rgba(10, 12, 18, 0.72);
  color: var(--owo-text-secondary, #b5bccf);
  font-family: var(--owo-font-mono, ui-monospace, SFMono-Regular, monospace);
  font-size: 12px;
  pointer-events: none;
  transition: opacity 220ms ease;
}
:where(.e3-hw-overlay-status.is-hidden) {
  opacity: 0;
  visibility: hidden;
}
:where(.e3-hw-fallback) {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  width: 100%;
  height: 100%;
  padding: 16px;
  text-align: center;
  box-sizing: border-box;
}
:where(.e3-hw-fallback img) {
  max-width: 100%;
  max-height: 260px;
  object-fit: contain;
  border-radius: 10px;
}
:where(.e3-hw-fallback-caption) {
  font-family: var(--owo-font-mono, ui-monospace, SFMono-Regular, monospace);
  font-size: 11px;
  color: var(--owo-text-secondary, #9aa1b4);
}
:where(.e3-hw-hint) {
  position: absolute;
  top: 10px;
  right: 12px;
  font-family: var(--owo-font-mono, ui-monospace, SFMono-Regular, monospace);
  font-size: 11px;
  color: rgba(236, 234, 228, 0.72);
  background: rgba(10, 12, 18, 0.58);
  padding: 3px 8px;
  border-radius: 999px;
  pointer-events: none;
  user-select: none;
}
:where(.e3-hw-footer) {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
:where(.e3-hw-footer-row) {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px 12px;
}
:where(.e3-hw-slider-wrap) {
  display: flex;
  align-items: center;
  gap: 8px;
  flex: 1 1 140px;
}
:where(.e3-hw-slider-label), :where(.e3-hw-slider-val) {
  font-family: var(--owo-font-mono, ui-monospace, SFMono-Regular, monospace);
  font-size: 11px;
  color: var(--owo-text-secondary, #9aa1b4);
  white-space: nowrap;
}
:where(.e3-hw-slider-val) {
  min-width: 32px;
  text-align: right;
  color: var(--owo-text-primary, #eef0f7);
}
:where(.e3-hw-slider) {
  flex: 1 1 auto;
  accent-color: var(--hw-accent, #7C5CFF);
  cursor: pointer;
}
:where(.e3-hw-state-btn) {
  appearance: none;
  display: inline-flex;
  align-items: center;
  gap: 5px;
  border: 1px solid var(--owo-border-subtle, rgba(255, 255, 255, 0.12));
  background: var(--owo-bg-surface, rgba(255, 255, 255, 0.04));
  color: var(--owo-text-secondary, #b5bccf);
  font-family: var(--owo-font-mono, ui-monospace, SFMono-Regular, monospace);
  font-size: 10px;
  text-transform: uppercase;
  padding: 4px 8px;
  border-radius: 999px;
  cursor: pointer;
  transition: border-color 140ms ease, background 140ms ease, color 140ms ease;
}
:where(.e3-hw-state-btn.is-active) {
  border-color: var(--state-hex, #7C5CFF);
  background: color-mix(in srgb, var(--state-hex, #7C5CFF) 20%, transparent);
  color: var(--owo-text-primary, #eceae4);
}
:where(.e3-hw-state-dot) {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  background: var(--state-hex, #7C5CFF);
  box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.28), 0 0 8px var(--state-hex, #7C5CFF);
}
:where(.e3-hw-inspector) {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 10px;
  border-radius: 999px;
  border: 1px solid var(--owo-border-subtle, rgba(255, 255, 255, 0.1));
  background: var(--owo-bg-surface, rgba(255, 255, 255, 0.04));
  font-family: var(--owo-font-mono, ui-monospace, SFMono-Regular, monospace);
  font-size: 11px;
  color: var(--owo-text-primary, #eef0f7);
  max-width: 100%;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
:where(.e3-hw-inspector-tag) {
  color: var(--owo-text-secondary, #8e95a8);
  text-transform: uppercase;
  font-size: 10px;
}
`;
  document.head.appendChild(style);
}

function formatCadNodeName(rawName, modelPrefix = '') {
  if (!rawName) return 'CAD Assembly';
  const spaced = String(rawName).replace(/_/g, ' ').replace(/\s+/g, ' ').trim();
  const prefixes = ['OwO Terminal V3 ', 'OwO Terminal ', 'OwO Pad '];
  for (const prefix of prefixes) {
    if (spaced.startsWith(prefix)) {
      return `${prefix.trim()} · ${spaced.slice(prefix.length)}`;
    }
  }
  return modelPrefix ? `${modelPrefix} · ${spaced}` : spaced;
}

function clamp01(value) {
  if (!Number.isFinite(value)) return 0;
  return Math.min(1, Math.max(0, value));
}

function supportsWebGL() {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl')),
    );
  } catch {
    return false;
  }
}

/**
 * Generates planar top-down (XZ) UVs for CAD PCB meshes that were exported without TEXCOORD_0.
 * U maps minX -> maxX, V maps minZ -> maxZ to match KiCad top-view SVGs with flipY = false.
 */
function ensurePlanarTopUVs(geometry) {
  if (!geometry || geometry.attributes.uv) return;
  const pos = geometry.attributes.position;
  if (!pos) return;
  geometry.computeBoundingBox();
  const bb = geometry.boundingBox;
  const spanX = Math.max(1e-6, bb.max.x - bb.min.x);
  const spanZ = Math.max(1e-6, bb.max.z - bb.min.z);
  const uvs = new Float32Array(pos.count * 2);
  for (let i = 0; i < pos.count; i += 1) {
    uvs[i * 2] = (pos.getX(i) - bb.min.x) / spanX;
    uvs[i * 2 + 1] = (pos.getZ(i) - bb.min.z) / spanZ;
  }
  geometry.setAttribute('uv', new THREE.BufferAttribute(uvs, 2));
}

/**
 * Port of owo-hardware/host/web/src/amoled-canvas.ts 6-state animated OwO face onto a 600x450 canvas.
 */
function createAmoledRenderer() {
  const canvas = document.createElement('canvas');
  canvas.width = AMOLED_WIDTH;
  canvas.height = AMOLED_HEIGHT;
  const ctx = canvas.getContext('2d');

  function render(avatarId, accentHex, subtitle, t) {
    if (!ctx) return;
    const width = AMOLED_WIDTH;
    const height = AMOLED_HEIGHT;
    const accent = accentHex || STATE_HEX_MAP[avatarId] || '#7C5CFF';

    // True OLED deep black base
    ctx.fillStyle = '#040507';
    ctx.fillRect(0, 0, width, height);

    const cx = width / 2;
    const cy = height * 0.45 + Math.sin(t * 2.1) * (avatarId === 'sleeping' ? 2 : 5);

    // Ambient OLED radial aura behind eyes
    const glow = ctx.createRadialGradient(cx, cy, 18, cx, cy, 210);
    glow.addColorStop(0, `${accent}3A`);
    glow.addColorStop(0.6, `${accent}10`);
    glow.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(0, 0, width, height);

    const blinkCycle = t % 4.4;
    const isBlinking = avatarId !== 'alert' && avatarId !== 'sleeping' && blinkCycle > 4.24;

    ctx.save();
    ctx.strokeStyle = accent;
    ctx.fillStyle = accent;
    ctx.shadowColor = accent;
    ctx.shadowBlur = 22;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';

    const eyeOffsetX = 96;
    const eyeY = cy - 12;

    if (avatarId === 'sleeping') {
      ctx.lineWidth = 10;
      for (const dir of [-1, 1]) {
        ctx.beginPath();
        ctx.arc(cx + dir * eyeOffsetX, eyeY + 8, 34, Math.PI * 0.15, Math.PI * 0.85, false);
        ctx.stroke();
      }
      ctx.font = '700 24px system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.globalAlpha = 0.55 + 0.35 * Math.sin(t * 1.8);
      ctx.fillText('z  z  Z', cx + 128, eyeY - 58 - ((t * 10) % 18));
      ctx.globalAlpha = 1;
    } else if (avatarId === 'happy') {
      ctx.lineWidth = 12;
      for (const dir of [-1, 1]) {
        ctx.beginPath();
        ctx.arc(cx + dir * eyeOffsetX, eyeY + 14, 38, Math.PI * 1.15, Math.PI * 1.85, false);
        ctx.stroke();
      }
      ctx.lineWidth = 8;
      ctx.beginPath();
      ctx.arc(cx - 18, cy + 54, 18, 0.1 * Math.PI, 0.92 * Math.PI, false);
      ctx.arc(cx + 18, cy + 54, 18, 0.08 * Math.PI, 0.9 * Math.PI, false);
      ctx.stroke();
    } else if (avatarId === 'alert') {
      ctx.lineWidth = 12;
      ctx.globalAlpha = 0.88 + 0.12 * Math.sin(t * 12);
      for (const dir of [-1, 1]) {
        const ex = cx + dir * eyeOffsetX;
        ctx.beginPath();
        ctx.moveTo(ex - dir * 38, eyeY - 22);
        ctx.lineTo(ex + dir * 28, eyeY + 2);
        ctx.lineTo(ex - dir * 32, eyeY + 26);
        ctx.stroke();
      }
      ctx.beginPath();
      ctx.roundRect(cx - 8, cy + 56, 16, 46, 8);
      ctx.fill();
      ctx.globalAlpha = 1;
    } else if (avatarId === 'thinking') {
      const lookX = Math.sin(t * 2.2) * 18;
      for (const dir of [-1, 1]) {
        const radiusY = isBlinking ? 5 : dir === -1 ? 42 : 30;
        ctx.beginPath();
        ctx.roundRect(cx + dir * eyeOffsetX - 30 + lookX, eyeY - radiusY, 60, radiusY * 2, 24);
        ctx.fill();
      }
      for (let dot = 0; dot < 3; dot += 1) {
        const active = Math.floor(t * 3.5) % 3 === dot;
        ctx.globalAlpha = active ? 1 : 0.3;
        ctx.beginPath();
        ctx.arc(cx + (dot - 1) * 28, cy + 72, active ? 7 : 5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    } else if (avatarId === 'working') {
      const scanOffset = Math.sin(t * 5) * 14;
      for (const dir of [-1, 1]) {
        const h = isBlinking ? 6 : 54;
        ctx.beginPath();
        ctx.roundRect(cx + dir * eyeOffsetX - 42, eyeY - h / 2, 84, h, 14);
        ctx.fill();
      }
      ctx.fillStyle = '#040507';
      ctx.shadowBlur = 0;
      ctx.fillRect(cx - 145, eyeY + scanOffset - 2, 290, 4);
      ctx.fillStyle = accent;
      ctx.fillRect(cx - 72, cy + 68, 144, 6);
    } else {
      // Idle: warm expressive OwO eyes + gentle w mouth
      for (const dir of [-1, 1]) {
        const h = isBlinking ? 6 : 82;
        ctx.beginPath();
        ctx.roundRect(cx + dir * eyeOffsetX - 34, eyeY - h / 2, 68, h, 30);
        ctx.fill();
        if (!isBlinking) {
          ctx.fillStyle = '#040507';
          ctx.shadowBlur = 0;
          ctx.beginPath();
          ctx.arc(cx + dir * eyeOffsetX + 10, eyeY - 14, 11, 0, Math.PI * 2);
          ctx.fill();
          ctx.fillStyle = accent;
          ctx.shadowBlur = 22;
        }
      }
      ctx.lineWidth = 7;
      ctx.beginPath();
      ctx.arc(cx - 14, cy + 56, 14, 0.1 * Math.PI, 0.9 * Math.PI, false);
      ctx.arc(cx + 14, cy + 56, 14, 0.1 * Math.PI, 0.9 * Math.PI, false);
      ctx.stroke();
    }
    ctx.restore();

    // Subtitle / live key reaction text
    const caption = (subtitle && subtitle.trim()) || avatarId.toUpperCase();
    ctx.fillStyle = '#ECEAE4';
    ctx.font = '600 22px ui-monospace, SFMono-Regular, monospace';
    ctx.textAlign = 'center';
    ctx.fillText(caption, cx, height - 42, width - 56);

    // Top telemetry bar
    ctx.fillStyle = 'rgba(255,255,255,0.08)';
    ctx.fillRect(28, 28, width - 56, 1);
    ctx.fillStyle = 'rgba(236,234,228,0.62)';
    ctx.font = '500 13px ui-monospace, SFMono-Regular, monospace';
    ctx.textAlign = 'left';
    ctx.fillText('OwO S1-Audio V3', 28, 20);
    ctx.textAlign = 'right';
    ctx.fillText(avatarId.toUpperCase(), width - 28, 20);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  return { canvas, texture, render };
}

function isEffectivelyVisible(obj) {
  let curr = obj;
  while (curr) {
    if (!curr.visible) return false;
    curr = curr.parent;
  }
  return true;
}

function renderFallback(canvasWrap, reason) {
  canvasWrap.innerHTML = '';
  const box = document.createElement('div');
  box.className = 'e3-hw-fallback';

  const img = document.createElement('img');
  img.src = FALLBACK_IMG_URL;
  img.alt = 'OwO Terminal & Pad 3D CAD Blowout Preview';

  const caption = document.createElement('div');
  caption.className = 'e3-hw-fallback-caption';
  caption.textContent = reason || 'WebGL unavailable — showing rendered 3D CAD blowout fallback.';

  box.append(img, caption);
  canvasWrap.appendChild(box);
}

export function initHardware3D(container, data = {}) {
  if (!container) {
    throw new Error('initHardware3D requires a valid container element.');
  }

  injectBaseStyles();

  const states =
    Array.isArray(data?.states) && data.states.length > 0 ? data.states : DEFAULT_STATES;

  let activeMode = 'assembled';
  let targetFactor = 0;
  let currentFactor = 0;
  let targetDockSeparation = 0; // 0 (docked) .. 1 (42mm separated along +Z)
  let currentDockSeparation = 0;
  let activePreset = 'hero';
  let activeState = states[0];
  let activeSubtitle = 'READY · CLICK KEYS OR MESHES';

  container.innerHTML = '';
  const root = document.createElement('div');
  root.className = 'e3-hw-root';
  root.style.setProperty('--hw-accent', activeState.hex);

  // 1. Header bar
  const header = document.createElement('div');
  header.className = 'e3-hw-header';

  const kicker = document.createElement('div');
  kicker.className = 'e3-hw-kicker';
  kicker.textContent = 'OWO TERMINAL & PAD · FULL 3D DIGITAL TWIN (158 CAD PARTS)';

  const modePills = document.createElement('div');
  modePills.className = 'e3-hw-pills';
  const modeButtons = new Map();

  for (const mode of BLOWOUT_MODES) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `e3-hw-pill${mode.id === activeMode ? ' is-active' : ''}`;
    btn.dataset.mode = mode.id;
    btn.textContent = mode.label;
    modePills.appendChild(btn);
    modeButtons.set(mode.id, btn);
  }

  const dockToggleBtn = document.createElement('button');
  dockToggleBtn.type = 'button';
  dockToggleBtn.className = 'e3-hw-pill';
  dockToggleBtn.dataset.dockToggle = 'true';
  dockToggleBtn.textContent = 'Separate Pad';
  modePills.appendChild(dockToggleBtn);

  header.append(kicker, modePills);

  // 2. WebGL Viewport
  const canvasWrap = document.createElement('div');
  canvasWrap.className = 'e3-hw-canvas-wrap';

  const loadingOverlay = document.createElement('div');
  loadingOverlay.className = 'e3-hw-overlay-status';
  loadingOverlay.textContent = 'Loading 158 CAD components…';

  const hint = document.createElement('div');
  hint.className = 'e3-hw-hint';
  hint.textContent = 'Drag to orbit · Scroll to zoom · Click keycaps or any CAD part';

  canvasWrap.append(loadingOverlay, hint);

  // 3. Controls Footer
  const footer = document.createElement('div');
  footer.className = 'e3-hw-footer';

  const topRow = document.createElement('div');
  topRow.className = 'e3-hw-footer-row';

  const sliderWrap = document.createElement('div');
  sliderWrap.className = 'e3-hw-slider-wrap';

  const sliderLabel = document.createElement('span');
  sliderLabel.className = 'e3-hw-slider-label';
  sliderLabel.textContent = 'Blowout';

  const slider = document.createElement('input');
  slider.type = 'range';
  slider.className = 'e3-hw-slider';
  slider.min = '0';
  slider.max = '100';
  slider.step = '1';
  slider.value = String(Math.round(targetFactor * 100));
  slider.setAttribute('aria-label', 'Blowout factor');

  const sliderVal = document.createElement('span');
  sliderVal.className = 'e3-hw-slider-val';
  sliderVal.textContent = `${Math.round(targetFactor * 100)}%`;

  sliderWrap.append(sliderLabel, slider, sliderVal);

  const dockSliderWrap = document.createElement('div');
  dockSliderWrap.className = 'e3-hw-slider-wrap';

  const dockSliderLabel = document.createElement('span');
  dockSliderLabel.className = 'e3-hw-slider-label';
  dockSliderLabel.textContent = 'Dock Gap';

  const dockSlider = document.createElement('input');
  dockSlider.type = 'range';
  dockSlider.className = 'e3-hw-slider';
  dockSlider.min = '0';
  dockSlider.max = String(DOCK_MAX_GAP_MM);
  dockSlider.step = '1';
  dockSlider.value = '0';
  dockSlider.setAttribute('aria-label', 'Magnetic dock separation in millimeters');

  const dockSliderVal = document.createElement('span');
  dockSliderVal.className = 'e3-hw-slider-val';
  dockSliderVal.textContent = '0mm';

  dockSliderWrap.append(dockSliderLabel, dockSlider, dockSliderVal);

  const keyGroup = document.createElement('div');
  keyGroup.className = 'e3-hw-keys';
  const keyButtons = new Map();

  for (const action of KEY_ACTIONS) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'e3-hw-key-btn';
    btn.dataset.keyIndex = String(action.index);
    btn.textContent = action.label;
    btn.title = action.subtitle;
    keyGroup.appendChild(btn);
    keyButtons.set(action.index, btn);
  }

  const camGroup = document.createElement('div');
  camGroup.className = 'e3-hw-btn-group';
  const camButtons = new Map();

  for (const preset of CAMERA_PRESETS) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `e3-hw-cam-btn${preset.id === activePreset ? ' is-active' : ''}`;
    btn.dataset.preset = preset.id;
    btn.textContent = preset.label;
    camGroup.appendChild(btn);
    camButtons.set(preset.id, btn);
  }

  topRow.append(sliderWrap, dockSliderWrap, keyGroup, camGroup);

  const bottomRow = document.createElement('div');
  bottomRow.className = 'e3-hw-footer-row';

  const stateGroup = document.createElement('div');
  stateGroup.className = 'e3-hw-states';
  const stateButtons = new Map();

  for (const st of states) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = `e3-hw-state-btn${st.id === activeState.id ? ' is-active' : ''}`;
    btn.dataset.state = st.id;
    btn.style.setProperty('--state-hex', st.hex);
    btn.title = st.meaning ? `${st.label}: ${st.meaning}` : st.label;

    const dot = document.createElement('span');
    dot.className = 'e3-hw-state-dot';

    const txt = document.createElement('span');
    txt.textContent = st.id;

    btn.append(dot, txt);
    stateGroup.appendChild(btn);
    stateButtons.set(st.id, btn);
  }

  const inspector = document.createElement('div');
  inspector.className = 'e3-hw-inspector';
  const inspectorTag = document.createElement('span');
  inspectorTag.className = 'e3-hw-inspector-tag';
  inspectorTag.textContent = 'Part';
  const inspectorName = document.createElement('span');
  inspectorName.className = 'e3-hw-inspector-name';
  inspectorName.textContent = 'Click keycaps or any CAD part';
  inspector.append(inspectorTag, inspectorName);

  bottomRow.append(stateGroup, inspector);
  footer.append(topRow, bottomRow);
  root.append(header, canvasWrap, footer);
  container.appendChild(root);

  if (!supportsWebGL()) {
    renderFallback(canvasWrap, 'WebGL unavailable — showing rendered 3D CAD blowout fallback.');
    return { destroy() {} };
  }

  // Three.js scene setup
  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  } catch (err) {
    renderFallback(canvasWrap, `WebGL init failed (${err?.message || 'context error'}) — showing fallback render.`);
    return { destroy() {} };
  }

  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.18;
  canvasWrap.prepend(renderer.domElement);

  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(34, 16 / 10, 0.004, 10);
  camera.position.set(-0.22, 0.17, 0.25);

  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableDamping = true;
  controls.dampingFactor = 0.07;
  controls.minDistance = 0.055;
  controls.maxDistance = 1.25;
  controls.target.set(0, 0, 0);
  controls.update();

  // Studio dark-metal lighting rig
  const hemiLight = new THREE.HemisphereLight(0xcfd8ff, 0x1a1c26, 0.9);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xfff1dc, 2.25);
  keyLight.position.set(0.32, 0.48, 0.36);
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0x88b4ff, 1.35);
  rimLight.position.set(-0.38, 0.24, -0.34);
  scene.add(rimLight);

  const underFill = new THREE.DirectionalLight(0xe7d6b8, 0.55);
  underFill.position.set(0.08, -0.35, 0.14);
  scene.add(underFill);

  const targetAccentColor = new THREE.Color(activeState.hex);
  const liveAccentColor = targetAccentColor.clone();
  const flashWhiteColor = new THREE.Color(0xffffff);
  const scratchColor = new THREE.Color();

  // Subtle top accent fill + two dedicated under-hardware RGB halo PointLights (Terminal + Pad)
  const accentLight = new THREE.PointLight(liveAccentColor.clone(), 0.55, 0.55, 1.8);
  accentLight.position.set(0.0, 0.095, 0.085);
  scene.add(accentLight);

  const terminalHaloLight = new THREE.PointLight(liveAccentColor.clone(), 1.4, 0.28, 1.9);
  terminalHaloLight.position.set(0.0, -0.015, -0.03);
  scene.add(terminalHaloLight);

  const padHaloLight = new THREE.PointLight(liveAccentColor.clone(), 1.4, 0.28, 1.9);
  padHaloLight.position.set(0.0, -0.015, 0.03);
  scene.add(padHaloLight);

  // Dark matte desk shadow-catcher plane slightly below feet (repositioned once assembledMinY is measured)
  const deskGeo = new THREE.PlaneGeometry(0.62, 0.44);
  const deskMat = new THREE.MeshStandardMaterial({
    color: 0x0b0e15,
    roughness: 0.92,
    metalness: 0.08,
    transparent: true,
    opacity: 0.72,
  });
  const deskPlane = new THREE.Mesh(deskGeo, deskMat);
  deskPlane.rotation.x = -Math.PI / 2;
  deskPlane.position.y = -0.025;
  scene.add(deskPlane);

  // Animated 600x450 AMOLED renderer + real KiCad-exported SVG PCB trace textures
  const amoled = createAmoledRenderer();
  amoled.render(activeState.id, activeState.hex, activeSubtitle, 0);
  amoled.texture.needsUpdate = true;

  const textureLoader = new THREE.TextureLoader();
  const maxAnisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const loadPcbSvgTexture = (url) => {
    const tex = textureLoader.load(url);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = maxAnisotropy;
    tex.flipY = false;
    return tex;
  };
  const terminalPcbTexture = loadPcbSvgTexture(TERMINAL_PCB_SVG_URL);
  const padPcbTexture = loadPcbSvgTexture(PAD_PCB_SVG_URL);

  // Model + blowout + interactive hardware state
  let terminalBlowout = null;
  let padBlowout = null;
  let assemblyGroup = null;
  let terminalRoot = null;
  let padRoot = null;
  let padBaseZ = 0;
  let padHaloBaseZ = 0.03;
  let amoledPanelNode = null;

  const boundNodes = []; // { key, model, prefix, name, node, basePos, currentPos, targetPos, keyIndex }
  const nodeToRecord = new WeakMap();
  const originalMaterials = new WeakMap();
  const specialRole = new WeakMap(); // Mesh -> 'led' | 'perKeyLed' | 'diffuser' | 'coverGlass' | 'amoledScreen' | 'pcb'
  const rgbLedMaterials = [];
  const diffuserMaterials = [];
  const perKeyLedMaterials = [null, null, null]; // index 0, 1, 2 -> Material[]
  const keyPressTimestamps = [-Infinity, -Infinity, -Infinity];
  const keyPressStates = [0, 0, 0]; // 0..1 flash/press factor

  let selectedRecord = null;
  let assembledMinY = -0.024;
  const modeCenterShift = {
    assembled: new THREE.Vector3(0, 0, 0),
    cutaway: new THREE.Vector3(0, 0, 0),
    full_blowout: new THREE.Vector3(0, 0.072, 0),
    pcb_ic_blowout: new THREE.Vector3(0, 0.006, 0),
  };
  const liveCenter = new THREE.Vector3(0, 0, 0);
  const prevLiveCenter = new THREE.Vector3(0, 0, 0);

  // Camera transition lerp state (stops immediately when user drags OrbitControls)
  let cameraLerpActive = false;
  const cameraTargetPos = new THREE.Vector3(-0.22, 0.17, 0.25);
  const cameraTargetLook = new THREE.Vector3(0, 0, 0);
  let cameraTargetFov = 34;

  controls.addEventListener('start', () => {
    cameraLerpActive = false;
  });

  function computeLiveCenter(mode, factor, dockSep = currentDockSeparation, out = new THREE.Vector3()) {
    const shift = modeCenterShift[mode] || modeCenterShift.assembled;
    out.copy(shift).multiplyScalar(clamp01(factor));
    out.z += clamp01(dockSep) * (DOCK_MAX_GAP_M * 0.5);
    return out;
  }

  function getCameraPose(presetId, mode, factor, dockSep = targetDockSeparation) {
    const center = computeLiveCenter(mode, factor, dockSep, new THREE.Vector3());
    const f = clamp01(factor);
    const sep = clamp01(dockSep);
    const explodeScale =
      (mode === 'full_blowout' ? 1 + 0.56 * f : mode === 'pcb_ic_blowout' ? 1 + 0.16 * f : 1.0) +
      0.12 * sep;

    if (presetId === 'amoled') {
      const amoledWorld = new THREE.Vector3(0.0, 0.015, -0.03);
      if (amoledPanelNode) {
        amoledPanelNode.updateWorldMatrix(true, false);
        amoledPanelNode.getWorldPosition(amoledWorld);
      }
      return {
        position: amoledWorld.clone().add(new THREE.Vector3(0.0, 0.078, 0.115)),
        target: amoledWorld,
        fov: 32,
      };
    }

    if (presetId === 'top') {
      return {
        position: center.clone().add(new THREE.Vector3(0.0, 0.29 * explodeScale, 0.025)),
        target: center,
        fov: 34,
      };
    }

    if (presetId === 'bottom') {
      return {
        position: center.clone().add(new THREE.Vector3(0.0, -0.25 * explodeScale, 0.035)),
        target: center,
        fov: 34,
      };
    }

    // Default 'hero' Desk View strictly centered on live geometric center
    return {
      position: center.clone().add(
        new THREE.Vector3(-0.185, 0.135, 0.215).multiplyScalar(explodeScale),
      ),
      target: center,
      fov: 34,
    };
  }

  function snapshotMeshMaterials(mesh) {
    if (originalMaterials.has(mesh)) return;
    const mats = Array.isArray(mesh.material) ? mesh.material : [mesh.material];
    const cloned = mats.map((m) => (m && typeof m.clone === 'function' ? m.clone() : m));
    mesh.material = Array.isArray(mesh.material) ? cloned : cloned[0];
    originalMaterials.set(
      mesh,
      cloned.map((m) => ({
        opacity: m?.opacity ?? 1,
        transparent: Boolean(m?.transparent),
        depthWrite: m?.depthWrite !== false,
        emissive: m?.emissive ? m.emissive.clone() : null,
        emissiveIntensity: m?.emissiveIntensity ?? 0,
      })),
    );
  }

  function applyNodeMaterials(node, { xray, selected }) {
    node.traverse((child) => {
      if (!child.isMesh || !child.material) return;
      const role = specialRole.get(child);
      if (role === 'amoledScreen') return;

      snapshotMeshMaterials(child);
      const mats = Array.isArray(child.material) ? child.material : [child.material];
      const originals = originalMaterials.get(child);
      if (!originals) return;

      mats.forEach((mat, i) => {
        const orig = originals[i];
        if (!mat || !orig) return;

        if (xray) {
          mat.transparent = true;
          mat.opacity = XRAY_OPACITY;
          mat.depthWrite = false;
        } else if (role === 'diffuser') {
          mat.transparent = true;
          mat.opacity = DIFFUSER_OPACITY;
          mat.depthWrite = false;
        } else if (role === 'coverGlass') {
          child.visible = false;
        } else {
          mat.transparent = orig.transparent;
          mat.opacity = orig.opacity;
          mat.depthWrite = orig.depthWrite;
        }

        // Preserve live emissive animation on LEDs and diffuser rims
        if (role !== 'led' && role !== 'perKeyLed' && role !== 'diffuser') {
          if (mat.emissive && orig.emissive) {
            if (selected) {
              mat.emissive.copy(targetAccentColor);
              mat.emissiveIntensity = 0.42;
            } else {
              mat.emissive.copy(orig.emissive);
              mat.emissiveIntensity = orig.emissiveIntensity;
            }
          }
        }
        mat.needsUpdate = true;
      });
    });
  }

  function getModeEntry(model) {
    const doc = model === 'terminal' ? terminalBlowout : padBlowout;
    return doc?.modes?.[activeMode] ?? null;
  }

  function refreshModeVisuals() {
    if (!terminalBlowout || !padBlowout) return;

    const termMode = terminalBlowout.modes?.[activeMode];
    const padMode = padBlowout.modes?.[activeMode];
    const termXray = new Set(
      activeMode === 'cutaway' ? termMode?.xrayNodes ?? terminalBlowout.xrayNodes ?? [] : [],
    );
    const padXray = new Set(
      activeMode === 'cutaway' ? padMode?.xrayNodes ?? padBlowout.xrayNodes ?? [] : [],
    );

    for (const rec of boundNodes) {
      const modeEntry = rec.model === 'terminal' ? termMode : padMode;
      const xraySet = rec.model === 'terminal' ? termXray : padXray;
      const nodeOffset = modeEntry?.nodes?.[rec.name];
      rec.node.visible = nodeOffset ? nodeOffset.visible !== false : true;
      applyNodeMaterials(rec.node, {
        xray: xraySet.has(rec.name),
        selected: selectedRecord === rec,
      });
    }
  }

  function updateBlowoutTargets(factor) {
    if (!terminalBlowout || !padBlowout) return;
    const t = clamp01(factor);

    for (const rec of boundNodes) {
      const modeEntry = getModeEntry(rec.model);
      const offset = modeEntry?.nodes?.[rec.name]?.gltfOffsetM;
      if (offset) {
        rec.targetPos.set(
          rec.basePos.x + offset[0] * t,
          rec.basePos.y + offset[1] * t,
          rec.basePos.z + offset[2] * t,
        );
      } else {
        rec.targetPos.copy(rec.basePos);
      }
    }
  }

  function setCameraPreset(presetId, animate = true) {
    activePreset = presetId;
    for (const [id, btn] of camButtons) {
      btn.classList.toggle('is-active', id === presetId);
    }
    const pose = getCameraPose(presetId, activeMode, targetFactor, targetDockSeparation);
    cameraTargetPos.copy(pose.position);
    cameraTargetLook.copy(pose.target);
    cameraTargetFov = pose.fov;

    if (animate) {
      cameraLerpActive = true;
    } else {
      camera.position.copy(pose.position);
      controls.target.copy(pose.target);
      camera.fov = pose.fov;
      camera.updateProjectionMatrix();
      controls.update();
      cameraLerpActive = false;
    }
  }

  function setMode(modeId) {
    const modeMeta = BLOWOUT_MODES.find((m) => m.id === modeId);
    if (!modeMeta) return;
    activeMode = modeId;

    for (const [id, btn] of modeButtons) {
      btn.classList.toggle('is-active', id === modeId);
    }

    if (modeId === 'assembled') {
      setFactor(0.0);
    } else if (targetFactor < 0.05) {
      setFactor(modeMeta.defaultFactor);
    }

    refreshModeVisuals();
    updateBlowoutTargets(targetFactor);

    if (activePreset === 'hero' || activePreset === 'top' || activePreset === 'bottom') {
      setCameraPreset(activePreset, true);
    }
  }

  function setFactor(nextFactor) {
    targetFactor = clamp01(nextFactor);
    const pct = Math.round(targetFactor * 100);
    slider.value = String(pct);
    sliderVal.textContent = `${pct}%`;
    updateBlowoutTargets(targetFactor);
  }

  function setDockSeparation(nextSep) {
    targetDockSeparation = clamp01(nextSep);
    const mm = Math.round(targetDockSeparation * DOCK_MAX_GAP_MM);
    dockSlider.value = String(mm);
    dockSliderVal.textContent = `${mm}mm`;
    const isSeparated = targetDockSeparation > 0.02;
    dockToggleBtn.classList.toggle('is-active', isSeparated);
    dockToggleBtn.textContent = isSeparated ? 'Dock Pad' : 'Separate Pad';
  }

  function setState(stateId, subtitleOverride = null) {
    const found = states.find((s) => s.id === stateId);
    if (!found) return;
    activeState = found;
    targetAccentColor.set(found.hex);
    root.style.setProperty('--hw-accent', found.hex);
    activeSubtitle = subtitleOverride || `${found.label.toUpperCase()}`;

    for (const [id, btn] of stateButtons) {
      btn.classList.toggle('is-active', id === stateId);
    }
    if (selectedRecord) {
      refreshModeVisuals();
    }
  }

  function triggerKeyAction(keyIndex) {
    const action = KEY_ACTIONS[keyIndex];
    if (!action) return;
    keyPressTimestamps[keyIndex] = performance.now();
    setState(action.stateId, action.subtitle);
    inspectorName.textContent = `OwO Pad · ${action.subtitle}`;

    const btn = keyButtons.get(keyIndex);
    if (btn) {
      btn.classList.add('is-pressed');
      window.setTimeout(() => btn.classList.remove('is-pressed'), KEY_ANIM_MS);
    }
  }

  // UI listeners
  modePills.addEventListener('click', (e) => {
    const modeBtn = e.target.closest('button[data-mode]');
    if (modeBtn) {
      setMode(modeBtn.dataset.mode);
      return;
    }
    const toggleBtn = e.target.closest('button[data-dock-toggle]');
    if (toggleBtn) {
      setDockSeparation(targetDockSeparation > 0.02 ? 0 : 1);
    }
  });

  slider.addEventListener('input', () => {
    const next = Number(slider.value) / 100;
    if (activeMode === 'assembled' && next > 0.02) {
      activeMode = 'full_blowout';
      for (const [id, btn] of modeButtons) {
        btn.classList.toggle('is-active', id === activeMode);
      }
      refreshModeVisuals();
    }
    setFactor(next);
  });

  dockSlider.addEventListener('input', () => {
    setDockSeparation(Number(dockSlider.value) / DOCK_MAX_GAP_MM);
  });

  keyGroup.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-key-index]');
    if (btn) triggerKeyAction(Number(btn.dataset.keyIndex));
  });

  camGroup.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-preset]');
    if (btn) setCameraPreset(btn.dataset.preset, true);
  });

  stateGroup.addEventListener('click', (e) => {
    const btn = e.target.closest('button[data-state]');
    if (btn) setState(btn.dataset.state);
  });

  // Click-to-inspect & interactive 3D keycap raycaster
  const raycaster = new THREE.Raycaster();
  const pointer = new THREE.Vector2();
  let downX = 0;
  let downY = 0;

  renderer.domElement.addEventListener('pointerdown', (e) => {
    downX = e.clientX;
    downY = e.clientY;
  });

  function findBoundRecord(obj) {
    let curr = obj;
    while (curr) {
      const rec = nodeToRecord.get(curr);
      if (rec) return rec;
      curr = curr.parent;
    }
    return null;
  }

  renderer.domElement.addEventListener('pointerup', (e) => {
    if (!assemblyGroup) return;
    const dist = Math.hypot(e.clientX - downX, e.clientY - downY);
    if (dist > 5) return;

    const rect = renderer.domElement.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;

    pointer.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    pointer.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;

    raycaster.setFromCamera(pointer, camera);
    const hits = raycaster.intersectObject(assemblyGroup, true);
    const visibleHit = hits.find((h) => isEffectivelyVisible(h.object));

    if (visibleHit) {
      const rec = findBoundRecord(visibleHit.object);
      if (rec) {
        const keyAction = KEY_ACTIONS.find(
          (k) => k.keycapName === rec.name || k.switchName === rec.name,
        );
        if (keyAction) {
          triggerKeyAction(keyAction.index);
          return;
        }
        selectedRecord = rec;
        inspectorName.textContent = formatCadNodeName(rec.name, rec.prefix);
        refreshModeVisuals();
      }
    } else if (selectedRecord) {
      selectedRecord = null;
      inspectorName.textContent = 'Click keycaps or any CAD part';
      refreshModeVisuals();
    }
  });

  // ResizeObserver for crisp DPR <= 2 rendering
  function handleResize() {
    const width = canvasWrap.clientWidth || 640;
    const height = canvasWrap.clientHeight || 360;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height, false);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
  }

  const resizeObserver = new ResizeObserver(handleResize);
  resizeObserver.observe(canvasWrap);
  handleResize();

  function enhanceSpecialNode(rec) {
    const { name, node } = rec;

    // 1. Real KiCad-exported ENIG Gold PCB Traces
    if (name === 'Terminal_Motherboard_Four_Layer_PCB' || name === 'OwO_Pad_Main_PCB_FR4_ENIG') {
      const tex = name === 'Terminal_Motherboard_Four_Layer_PCB' ? terminalPcbTexture : padPcbTexture;
      node.traverse((child) => {
        if (!child.isMesh) return;
        ensurePlanarTopUVs(child.geometry);
        snapshotMeshMaterials(child);
        specialRole.set(child, 'pcb');
        const mats = Array.isArray(child.material) ? child.material : [child.material];
        for (const mat of mats) {
          if (!mat) continue;
          mat.map = tex;
          mat.color.setHex(0xffffff);
          mat.metalness = 0.35;
          mat.roughness = 0.42;
          mat.needsUpdate = true;
        }
      });
      return;
    }

    // 2. SK6812MINI-E Underglow & Per-Key RGB LEDs (13 total)
    if (name.startsWith('SK6812MINI_E_Underglow_LED_') || name.startsWith('SK6812MINI_E_PerKey_LED_')) {
      const perKeyMatch = KEY_ACTIONS.find((k) => k.ledName === name);
      node.traverse((child) => {
        if (!child.isMesh) return;
        snapshotMeshMaterials(child);
        specialRole.set(child, perKeyMatch ? 'perKeyLed' : 'led');
        const mats = Array.isArray(child.material) ? child.material : [child.material];
        for (const mat of mats) {
          if (!mat || !mat.emissive) continue;
          mat.emissive.copy(liveAccentColor);
          mat.emissiveIntensity = 2.6;
          mat.needsUpdate = true;
          rgbLedMaterials.push(mat);
          if (perKeyMatch) {
            if (!perKeyLedMaterials[perKeyMatch.index]) {
              perKeyLedMaterials[perKeyMatch.index] = [];
            }
            perKeyLedMaterials[perKeyMatch.index].push(mat);
          }
        }
      });
      return;
    }

    // 3. Smoky Polycarbonate Diffuser Rims (Terminal + Pad)
    if (name === 'Smoky_Polycarbonate_Diffuser_Rim' || name === 'OwO_Pad_Diffuser_Rim_Polycarbonate') {
      node.traverse((child) => {
        if (!child.isMesh) return;
        snapshotMeshMaterials(child);
        specialRole.set(child, 'diffuser');
        const mats = Array.isArray(child.material) ? child.material : [child.material];
        for (const mat of mats) {
          if (!mat) continue;
          mat.transparent = true;
          mat.opacity = DIFFUSER_OPACITY;
          mat.depthWrite = false;
          if (mat.emissive) {
            mat.emissive.copy(liveAccentColor);
            mat.emissiveIntensity = 1.1;
          }
          mat.needsUpdate = true;
          diffuserMaterials.push(mat);
        }
      });
      return;
    }

    // 4. AMOLED Cover Glass: hidden so only the crisp animated AMOLED face renders cleanly
    if (name === 'BOE_B024JMV_AMOLED_Cover_Glass') {
      node.traverse((child) => {
        if (!child.isMesh) return;
        snapshotMeshMaterials(child);
        specialRole.set(child, 'coverGlass');
        child.visible = false;
      });
      return;
    }

    // 5. Live 600x450 AMOLED Screen overlay plane parented directly to BOE_B024JMV_AMOLED_Panel_Module
    if (name === 'BOE_B024JMV_AMOLED_Panel_Module') {
      amoledPanelNode = node;
      let panelBox = null;
      node.traverse((child) => {
        if (!child.isMesh) return;
        if (child.geometry) {
          child.geometry.computeBoundingBox();
          if (child.geometry.boundingBox) {
            panelBox = panelBox
              ? panelBox.union(child.geometry.boundingBox)
              : child.geometry.boundingBox.clone();
          }
        }
        // Blank baked panel mesh material to pure matte OLED void so only our live CanvasTexture renders
        const mats = Array.isArray(child.material) ? child.material : [child.material];
        const blanked = mats.map((m) => {
          const mat = m && typeof m.clone === 'function' ? m.clone() : m;
          if (!mat) return mat;
          if (mat.color) mat.color.setHex(0x040507);
          mat.map = null;
          if (mat.emissive) mat.emissive.setHex(0x000000);
          mat.emissiveMap = null;
          mat.emissiveIntensity = 0;
          mat.roughness = 0.9;
          mat.metalness = 0.0;
          mat.needsUpdate = true;
          return mat;
        });
        child.material = Array.isArray(child.material) ? blanked : blanked[0];
        snapshotMeshMaterials(child);
      });

      const min = panelBox ? panelBox.min : new THREE.Vector3(-0.0257, -0.00035, -0.0193);
      const max = panelBox ? panelBox.max : new THREE.Vector3(0.0257, 0.00055, 0.0193);
      const screenW = (max.x - min.x) * 0.96;
      const screenH = (max.z - min.z) * 0.96;
      const centerX = (min.x + max.x) * 0.5;
      const centerZ = (min.z + max.z) * 0.5;

      const screenGeo = new THREE.PlaneGeometry(screenW, screenH);
      const screenMat = new THREE.MeshStandardMaterial({
        map: amoled.texture,
        emissiveMap: amoled.texture,
        emissive: new THREE.Color(0xffffff),
        emissiveIntensity: 1.0,
        roughness: 0.14,
        metalness: 0.0,
        polygonOffset: true,
        polygonOffsetFactor: -1,
      });
      const screenMesh = new THREE.Mesh(screenGeo, screenMat);
      screenMesh.name = 'AMOLED_Live_Screen_Plane';
      // Local +Y of BOE_B024JMV_AMOLED_Panel_Module is the outward ramp normal (+35 deg tilt around X)
      screenMesh.rotation.x = -Math.PI / 2;
      screenMesh.position.set(centerX, max.y + 0.0004, centerZ);
      specialRole.set(screenMesh, 'amoledScreen');
      node.add(screenMesh);
    }
  }

  function precomputeModeCenterShifts() {
    if (!assemblyGroup) return;
    const savedMode = activeMode;
    for (const mode of BLOWOUT_MODES) {
      if (mode.id === 'assembled' || mode.id === 'cutaway') {
        modeCenterShift[mode.id].set(0, 0, 0);
        continue;
      }
      activeMode = mode.id;
      updateBlowoutTargets(1.0);
      for (const rec of boundNodes) {
        const modeEntry = getModeEntry(rec.model);
        const isVisible = modeEntry?.nodes?.[rec.name]?.visible !== false;
        rec.node.visible = isVisible;
        rec.node.position.copy(rec.targetPos);
      }
      assemblyGroup.updateWorldMatrix(true, true);
      const explodedBox = new THREE.Box3().setFromObject(assemblyGroup);
      const explodedCenter = explodedBox.getCenter(new THREE.Vector3());
      modeCenterShift[mode.id].copy(explodedCenter);
    }
    activeMode = savedMode;
  }

  // Load Terminal V3 (78 parts) + OwO Pad (80 parts) + blowout-offsets.json in parallel
  let disposed = false;
  const loader = new GLTFLoader();

  const loadGlb = (url) =>
    new Promise((resolve, reject) => {
      loader.load(url, resolve, undefined, reject);
    });

  const offsetsPromise = fetch(OFFSETS_URL).then((res) => {
    if (!res.ok) throw new Error(`blowout-offsets.json HTTP ${res.status}`);
    return res.json();
  });

  Promise.all([loadGlb(TERMINAL_GLB_URL), loadGlb(PAD_GLB_URL), offsetsPromise])
    .then(([terminalGltf, padGltf, offsetsDoc]) => {
      if (disposed) return;

      terminalBlowout = offsetsDoc?.models?.[TERMINAL_MODEL_KEY] ?? null;
      padBlowout = offsetsDoc?.models?.[PAD_MODEL_KEY] ?? null;
      if (!terminalBlowout || !padBlowout) {
        throw new Error('Missing terminal_components or pad_components in blowout-offsets.json');
      }

      terminalRoot = terminalGltf.scene;
      padRoot = padGltf.scene;

      // Exact front-to-back docking: Terminal in BACK (-Z), Pad 3 keys in FRONT (+Z), both centered on X = 0
      terminalRoot.updateWorldMatrix(true, true);
      padRoot.updateWorldMatrix(true, true);
      const tBox = new THREE.Box3().setFromObject(terminalRoot);
      const pBox = new THREE.Box3().setFromObject(padRoot);

      terminalRoot.position.set(
        -(tBox.min.x + tBox.max.x) / 2,
        0,
        0,
      );

      padBaseZ = tBox.max.z - pBox.min.z + 0.0012;
      padRoot.position.set(
        -(pBox.min.x + pBox.max.x) / 2,
        tBox.min.y - pBox.min.y,
        padBaseZ,
      );

      // Center assembled docked hardware strictly at (0, 0, 0)
      assemblyGroup = new THREE.Group();
      assemblyGroup.name = 'OwO_Docked_158_Assembly';
      assemblyGroup.add(terminalRoot, padRoot);
      assemblyGroup.updateWorldMatrix(true, true);

      const fullBox = new THREE.Box3().setFromObject(assemblyGroup);
      const fullCenter = fullBox.getCenter(new THREE.Vector3());
      assemblyGroup.position.sub(fullCenter);
      assemblyGroup.updateWorldMatrix(true, true);

      const centeredBox = new THREE.Box3().setFromObject(assemblyGroup);
      assembledMinY = centeredBox.min.y;
      deskPlane.position.y = assembledMinY - 0.002;

      // Position under-hardware RGB halo lights to match front/back layout (Terminal -Z, Pad +Z)
      const haloY = assembledMinY + 0.007;
      terminalHaloLight.position.set(0, haloY, -0.03);
      padHaloBaseZ = 0.03;
      padHaloLight.position.set(0, haloY, padHaloBaseZ);

      scene.add(assemblyGroup);

      // Bind all 78 Terminal nodes + 80 Pad nodes without name collisions
      const bindModelNodes = (rootObj, blowoutDoc, modelKey, prefix) => {
        const known = new Set();
        for (const modeEntry of Object.values(blowoutDoc.modes || {})) {
          for (const nodeName of Object.keys(modeEntry.nodes || {})) {
            known.add(nodeName);
          }
        }
        const seen = new Set();
        rootObj.traverse((obj) => {
          if (!obj.name || !known.has(obj.name) || seen.has(obj.name)) return;
          seen.add(obj.name);
          const keyMatch = KEY_ACTIONS.find((k) => k.keycapName === obj.name);
          const rec = {
            key: `${modelKey}:${obj.name}`,
            model: modelKey,
            prefix,
            name: obj.name,
            node: obj,
            basePos: obj.position.clone(),
            currentPos: obj.position.clone(),
            targetPos: obj.position.clone(),
            keyIndex: keyMatch ? keyMatch.index : -1,
          };
          boundNodes.push(rec);
          nodeToRecord.set(obj, rec);
          enhanceSpecialNode(rec);
        });
      };

      bindModelNodes(terminalRoot, terminalBlowout, 'terminal', 'OwO Terminal V3');
      bindModelNodes(padRoot, padBlowout, 'pad', 'OwO Pad');

      // Measure exact geometric center shift for each blowout mode
      precomputeModeCenterShifts();

      // Apply initial exploded pose immediately so the first rendered frame is ready
      refreshModeVisuals();
      updateBlowoutTargets(targetFactor);
      for (const rec of boundNodes) {
        rec.currentPos.copy(rec.targetPos);
        rec.node.position.copy(rec.targetPos);
      }

      computeLiveCenter(activeMode, targetFactor, currentDockSeparation, liveCenter);
      prevLiveCenter.copy(liveCenter);

      setCameraPreset(activePreset, false);
      loadingOverlay.classList.add('is-hidden');
    })
    .catch((err) => {
      if (disposed) return;
      renderFallback(
        canvasWrap,
        `3D CAD assets could not load (${err?.message || 'network error'}) — showing fallback render.`,
      );
    });

  // Render loop: blowout lerp, live geometric orbit center tracking, RGB glow, 30fps AMOLED, keycap animation
  let rafId = 0;
  let lastTime = performance.now();
  let lastAmoledDraw = 0;
  const startTime = lastTime;

  function tick(now) {
    if (disposed) return;
    rafId = requestAnimationFrame(tick);

    const dt = Math.min((now - lastTime) / 1000, 0.05);
    lastTime = now;
    const elapsedSec = (now - startTime) / 1000;
    const alpha = 1 - Math.exp(-10 * dt);

    // 1. Keycap depression & per-key LED flash animation (260ms travel + spring-back)
    const keyDepressions = [0, 0, 0];
    for (let i = 0; i < 3; i += 1) {
      const age = now - keyPressTimestamps[i];
      if (age >= 0 && age < KEY_ANIM_MS) {
        const u = age / KEY_ANIM_MS;
        let pressAmt;
        if (u < 0.27) {
          const p = u / 0.27;
          pressAmt = 1 - Math.pow(1 - p, 2);
        } else {
          const p = (u - 0.27) / 0.73;
          pressAmt = Math.pow(1 - p, 3);
        }
        keyDepressions[i] = -KEY_TRAVEL_M * pressAmt;
        keyPressStates[i] = pressAmt;
      } else {
        keyPressStates[i] = 0;
      }
    }

    // 2. Smooth blowout position lerp + keycap depression offset
    currentFactor += (targetFactor - currentFactor) * alpha;
    for (const rec of boundNodes) {
      rec.currentPos.lerp(rec.targetPos, alpha);
      if (rec.keyIndex >= 0) {
        rec.node.position.set(
          rec.currentPos.x,
          rec.currentPos.y + keyDepressions[rec.keyIndex],
          rec.currentPos.z,
        );
      } else {
        rec.node.position.copy(rec.currentPos);
      }
    }

    // 2b. Smooth magnetic dock separation along +Z (0..42mm)
    currentDockSeparation += (targetDockSeparation - currentDockSeparation) * alpha;
    if (padRoot) {
      const gapM = currentDockSeparation * DOCK_MAX_GAP_M;
      padRoot.position.z = padBaseZ + gapM;
      padHaloLight.position.z = padHaloBaseZ + gapM;
    }

    // 3. Keep OrbitControls.target dynamically locked to the live geometric center as blowout or dock gap changes
    computeLiveCenter(activeMode, currentFactor, currentDockSeparation, liveCenter);
    if (!cameraLerpActive && activePreset !== 'amoled') {
      const deltaX = liveCenter.x - prevLiveCenter.x;
      const deltaY = liveCenter.y - prevLiveCenter.y;
      const deltaZ = liveCenter.z - prevLiveCenter.z;
      if (Math.abs(deltaX) + Math.abs(deltaY) + Math.abs(deltaZ) > 1e-6) {
        controls.target.x += deltaX;
        controls.target.y += deltaY;
        controls.target.z += deltaZ;
        camera.position.x += deltaX;
        camera.position.y += deltaY;
        camera.position.z += deltaZ;
      }
    }
    prevLiveCenter.copy(liveCenter);

    // 4. Live glowing RGB LEDs + pulsing polycarbonate diffuser rims + under-hardware halo lights
    const colorAlpha = 1 - Math.exp(-7 * dt);
    liveAccentColor.lerp(targetAccentColor, colorAlpha);
    accentLight.color.copy(liveAccentColor);
    terminalHaloLight.color.copy(liveAccentColor);
    padHaloLight.color.copy(liveAccentColor);

    const pulse = 0.5 + 0.5 * Math.sin(elapsedSec * 2.6);
    const diffuserIntensity = 0.85 + 0.5 * pulse; // 0.85..1.35
    terminalHaloLight.intensity = 1.15 + 0.45 * pulse;
    padHaloLight.intensity = 1.15 + 0.45 * pulse;

    for (const mat of diffuserMaterials) {
      mat.emissive.copy(liveAccentColor);
      mat.emissiveIntensity = diffuserIntensity;
    }

    for (const mat of rgbLedMaterials) {
      mat.emissive.copy(liveAccentColor);
      mat.emissiveIntensity = 2.6;
    }

    // Per-key white -> state flash override when a key is pressed
    for (let i = 0; i < 3; i += 1) {
      const flash = keyPressStates[i];
      const mats = perKeyLedMaterials[i];
      if (flash > 0.001 && mats) {
        scratchColor.copy(liveAccentColor).lerp(flashWhiteColor, Math.min(1, flash * 1.15));
        for (const mat of mats) {
          mat.emissive.copy(scratchColor);
          mat.emissiveIntensity = 2.6 + 3.2 * flash;
        }
      }
    }

    // 5. Redraw animated 600x450 AMOLED screen at ~30fps
    if (now - lastAmoledDraw >= AMOLED_FPS_INTERVAL_MS) {
      lastAmoledDraw = now;
      amoled.render(activeState.id, activeState.hex, activeSubtitle, elapsedSec);
      amoled.texture.needsUpdate = true;
    }

    // 6. Smooth camera preset transition
    if (cameraLerpActive) {
      const camAlpha = 1 - Math.exp(-7 * dt);
      camera.position.lerp(cameraTargetPos, camAlpha);
      controls.target.lerp(cameraTargetLook, camAlpha);
      if (Math.abs(camera.fov - cameraTargetFov) > 0.05) {
        camera.fov += (cameraTargetFov - camera.fov) * camAlpha;
        camera.updateProjectionMatrix();
      }
      if (
        camera.position.distanceTo(cameraTargetPos) < 0.0008 &&
        controls.target.distanceTo(cameraTargetLook) < 0.0008
      ) {
        camera.position.copy(cameraTargetPos);
        controls.target.copy(cameraTargetLook);
        cameraLerpActive = false;
      }
    }

    controls.update();
    renderer.render(scene, camera);
  }

  rafId = requestAnimationFrame(tick);

  return {
    setMode,
    setFactor,
    setDockSeparation,
    setCamera: (presetId) => setCameraPreset(presetId, true),
    setState,
    triggerKey: triggerKeyAction,
    destroy() {
      disposed = true;
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      amoled.texture.dispose();
      terminalPcbTexture.dispose();
      padPcbTexture.dispose();
      controls.dispose();
      renderer.dispose();
    },
  };
}
