// Philosophy Ledger, Rich Product Deck, and Slide-Up Real-MP4 Animatic Drawer
// The OwO Line — E3 Interactive Studio Bento

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatInlineCode(text) {
  return escapeHtml(text).replace(/`([^`]+)`/g, '<code class="e3-inline-code">$1</code>');
}

function stateVar(stateId) {
  const valid = new Set(['idle', 'thinking', 'working', 'happy', 'alert', 'sleeping']);
  const key = valid.has(stateId) ? stateId : 'idle';
  return `var(--owo-state-${key}, #7c5cff)`;
}

function stateRgbVar(stateId) {
  const valid = new Set(['idle', 'thinking', 'working', 'happy', 'alert', 'sleeping']);
  const key = valid.has(stateId) ? stateId : 'idle';
  return `var(--owo-state-${key}-rgb, 124 92 255)`;
}

function injectFallbackStyles() {
  if (typeof document === 'undefined' || document.getElementById('e3-product-deck-fallback-css')) {
    return;
  }
  const style = document.createElement('style');
  style.id = 'e3-product-deck-fallback-css';
  style.textContent = `
:where(.e3-section-head) {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 14px;
  margin-bottom: 0;
}
:where(.e3-section-eyebrow-row) {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px;
  margin-bottom: 6px;
}
:where(.e3-eyebrow-pill) {
  display: inline-flex;
  align-items: center;
  padding: 3px 10px;
  border-radius: 999px;
  font-family: var(--owo-font-mono, ui-monospace, monospace);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.09em;
  text-transform: uppercase;
  color: var(--owo-accent-text, var(--owo-accent-primary, #c8a86b));
  background: rgb(var(--owo-accent-primary-rgb, 200 168 107) / 0.14);
  border: 1px solid rgb(var(--owo-accent-primary-rgb, 200 168 107) / 0.35);
}
:where(.e3-section-kicker) {
  font-family: var(--owo-font-mono, ui-monospace, monospace);
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.07em;
  text-transform: uppercase;
  color: var(--owo-text-muted, #8c8f96);
}
:where(.e3-section-title) {
  margin: 0;
  font-family: var(--owo-font-display, ui-sans-serif, system-ui, sans-serif);
  font-size: clamp(22px, 2.5vw, 30px);
  font-weight: 800;
  line-height: 1.12;
  letter-spacing: -0.025em;
  color: var(--owo-text-primary, #eceae4);
}
:where(.e3-btn) {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
  padding: 7px 12px;
  border-radius: 7px;
  border: 1px solid var(--owo-border-subtle, #262930);
  background: var(--owo-bg-surface, #121417);
  color: var(--owo-text-primary, #eceae4);
  font-family: var(--owo-font-mono, ui-monospace, monospace);
  font-size: 11.5px;
  font-weight: 700;
  letter-spacing: 0.03em;
  cursor: pointer;
  white-space: nowrap;
  text-decoration: none;
  transition: border-color 150ms ease, background-color 150ms ease, color 150ms ease, transform 150ms ease;
}
:where(.e3-btn:hover) {
  border-color: var(--owo-accent-primary, #c8a86b);
}
:where(.e3-btn-brass) {
  background: var(--owo-accent-primary, #c8a86b);
  border-color: var(--owo-accent-primary, #c8a86b);
  color: var(--owo-accent-ink, #101113);
}
:where(.e3-btn-brass:hover) {
  background: var(--owo-accent-primary-hover, #dec084);
  border-color: var(--owo-accent-primary-hover, #dec084);
}
:where(.e3-inline-code) {
  font-family: var(--owo-font-mono, ui-monospace, monospace);
  font-size: 0.88em;
  padding: 1px 5px;
  border-radius: 4px;
  background: var(--owo-bg-surface-active, #1f2228);
  border: 1px solid var(--owo-border-subtle, #262930);
  color: var(--owo-text-primary, #eceae4);
}

/* Philosophy Ledger */
:where(.e3-ledger) {
  background: var(--owo-bg-panel, #17191d);
  border: 1px solid var(--owo-border-subtle, #262930);
  border-radius: 18px;
  overflow: hidden;
  box-shadow: var(--e3-shadow-card);
}
:where(.e3-ledger-grid) {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 1px;
  background: var(--owo-border-subtle, #262930);
}
@media (max-width: 1020px) {
  :where(.e3-ledger-grid) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
}
@media (max-width: 660px) {
  :where(.e3-ledger-grid) {
    grid-template-columns: 1fr;
  }
}
:where(.e3-tenet) {
  display: flex;
  flex-direction: column;
  gap: 10px;
  min-height: 204px;
  padding: 22px 24px;
  background: var(--owo-bg-panel, #17191d);
  cursor: pointer;
  transition: background-color 150ms ease;
}
:where(.e3-tenet:hover) {
  background: var(--owo-bg-surface-hover, #1f2228);
}
:where(.e3-tenet-top) {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
:where(.e3-tenet-num) {
  font-family: var(--owo-font-mono, ui-monospace, monospace);
  font-size: 13px;
  font-weight: 800;
  color: var(--owo-accent-text, var(--owo-accent-primary, #c8a86b));
}
:where(.e3-tenet-tag) {
  font-family: var(--owo-font-mono, ui-monospace, monospace);
  font-size: 10.5px;
  font-weight: 700;
  line-height: 1.25;
  letter-spacing: 0.06em;
  white-space: nowrap;
  padding: 3px 9px;
  border-radius: 999px;
  border: 1px solid transparent;
}
:where(.e3-tenet-title) {
  margin: 0;
  font-family: var(--owo-font-display, ui-sans-serif, system-ui, sans-serif);
  font-size: 17px;
  font-weight: 800;
  letter-spacing: -0.02em;
  color: var(--owo-text-primary, #eceae4);
}
:where(.e3-tenet-summary) {
  margin: 0;
  font-size: 13.5px;
  line-height: 1.58;
  color: var(--owo-text-secondary, #b8b6b0);
}
:where(.e3-tenet-detail) {
  display: flex;
  flex-direction: column;
  gap: 8px;
  padding-top: 10px;
  border-top: 1px dashed var(--owo-border-subtle, #262930);
}
:where(.e3-tenet-detail[hidden]) {
  display: none;
}
:where(.e3-tenet-detail-text) {
  margin: 0;
  font-size: 13px;
  line-height: 1.55;
  color: var(--owo-text-primary, #eceae4);
}
:where(.e3-tenet-contrast) {
  margin: 0;
  font-family: var(--owo-font-mono, ui-monospace, monospace);
  font-size: 11.5px;
  line-height: 1.45;
  color: var(--owo-text-muted, #8c8f96);
}
.e3-tenet-toggle {
  margin-top: auto;
  align-self: flex-start;
  padding: 6px 0 0;
  border: 0;
  background: transparent;
  font-family: var(--owo-font-mono, ui-monospace, monospace);
  font-size: 11.5px;
  font-weight: 700;
  letter-spacing: 0.03em;
  color: var(--owo-accent-text, var(--owo-accent-primary, #c8a86b));
  cursor: pointer;
}

/* Rich Product Deck */
:where(.e3-deck-grid) {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px;
  align-items: stretch;
}
@media (max-width: 860px) {
  :where(.e3-deck-grid) {
    grid-template-columns: 1fr;
    gap: 14px;
  }
}
:where(.e3-product-card) {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 22px;
  border-radius: 18px;
  background: var(--owo-bg-panel, #17191d);
  border: 1px solid var(--owo-border-subtle, #262930);
  transition: border-color 160ms ease, transform 160ms ease, box-shadow 160ms ease;
}
:where(.e3-product-card:hover) {
  border-color: rgb(var(--owo-accent-primary-rgb, 200 168 107) / 0.6);
  transform: translateY(-2px);
}
:where(.e3-product-card.is-playing) {
  border-color: var(--owo-accent-primary, #c8a86b);
  box-shadow: 0 0 0 1px var(--owo-accent-primary, #c8a86b);
}
:where(.e3-card-header) {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 14px;
  flex-wrap: nowrap;
  cursor: pointer;
}
@media (max-width: 520px) {
  :where(.e3-card-header) {
    flex-wrap: wrap;
  }
}
:where(.e3-watch-btn) {
  flex-shrink: 0;
}
:where(.e3-card-identity) {
  display: flex;
  align-items: center;
  gap: 12px;
  min-width: 0;
}
:where(.e3-card-icon-wrap) {
  width: 46px;
  height: 46px;
  flex: 0 0 46px;
  border-radius: 11px;
  background: var(--owo-bg-surface, #121417);
  border: 1px solid var(--owo-border-subtle, #262930);
  padding: 6px;
  display: grid;
  place-items: center;
}
:where(.e3-card-icon-wrap img) {
  width: 100%;
  height: 100%;
  object-fit: contain;
  display: block;
}
:where(.e3-card-title) {
  margin: 0 0 3px;
  font-family: var(--owo-font-display, ui-sans-serif, system-ui, sans-serif);
  font-size: 19px;
  font-weight: 800;
  letter-spacing: -0.02em;
  color: var(--owo-text-primary, #eceae4);
}
:where(.e3-card-layer) {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-family: var(--owo-font-mono, ui-monospace, monospace);
  font-size: 11.5px;
  color: var(--owo-text-secondary, #b8b6b0);
}
:where(.e3-state-dot) {
  width: 7px;
  height: 7px;
  border-radius: 50%;
  display: inline-block;
  flex: 0 0 7px;
}
.e3-card-layer .e3-state-dot {
  position: static;
  width: 8px;
  height: 8px;
  border-radius: 50%;
  display: inline-block;
  flex: 0 0 8px;
}
:where(.e3-replaces-pill) {
  align-self: flex-start;
  padding: 4px 9px;
  border-radius: 6px;
  background: var(--owo-bg-surface, #121417);
  border: 1px solid var(--owo-border-subtle, #262930);
  font-family: var(--owo-font-mono, ui-monospace, monospace);
  font-size: 11.5px;
  color: var(--owo-text-secondary, #b8b6b0);
}
:where(.e3-replaces-pill strong) {
  color: var(--owo-accent-primary, #c8a86b);
  font-weight: 700;
}
:where(.e3-card-copy) {
  display: flex;
  flex-direction: column;
  gap: 10px;
  font-size: 13.5px;
  line-height: 1.55;
}
:where(.e3-card-what) {
  margin: 0;
  color: var(--owo-text-secondary, #b8b6b0);
}
:where(.e3-card-why) {
  margin: 0;
  color: var(--owo-text-primary, #eceae4);
  padding: 2px 0 2px 12px;
  border-left: 2px solid rgb(var(--owo-accent-primary-rgb, 200 168 107) / 0.55);
}
:where(.e3-card-highlights) {
  display: flex;
  flex-wrap: wrap;
  gap: 7px;
}
:where(.e3-highlight-chip) {
  padding: 5px 10px;
  border-radius: 999px;
  background: var(--owo-bg-surface, #121417);
  border: 1px solid var(--owo-border-subtle, #262930);
  font-family: var(--owo-font-mono, ui-monospace, monospace);
  font-size: 11.5px;
  line-height: 1.35;
  color: var(--owo-text-primary, #eceae4);
}
.e3-highlight-chip .e3-inline-code {
  font-size: 1em;
  padding: 0 3px;
  border: 0;
  background: rgb(var(--owo-accent-primary-rgb, 200 168 107) / 0.12);
  color: var(--owo-accent-text, var(--owo-accent-primary, #c8a86b));
}
:where(.e3-card-footer) {
  margin-top: auto;
  padding-top: 12px;
  border-top: 1px solid var(--owo-border-subtle, #262930);
  display: flex;
  flex-wrap: nowrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 12px;
  font-family: var(--owo-font-mono, ui-monospace, monospace);
  font-size: 11.5px;
  color: var(--owo-text-secondary, #b8b6b0);
}
@media (max-width: 560px) {
  :where(.e3-card-footer) {
    flex-wrap: wrap;
  }
}
.e3-card-footer .e3-inline-code {
  font-size: 1em;
}
:where(.e3-card-meta-lines) {
  display: flex;
  flex-direction: column;
  gap: 3px;
}
:where(.e3-card-repo-link) {
  flex-shrink: 0;
  white-space: nowrap;
  color: var(--owo-accent-text, var(--owo-accent-primary, #c8a86b));
  text-decoration: none;
  font-weight: 700;
}
:where(.e3-card-repo-link:hover) {
  text-decoration: underline;
}

/* Slide-Up Animatic Drawer */
:where(.e3-drawer-backdrop) {
  position: fixed;
  inset: 0;
  background: rgba(4, 5, 10, 0.56);
  backdrop-filter: blur(4px);
  z-index: 8900;
  opacity: 0;
  pointer-events: none;
  transition: opacity 240ms ease;
}
:where(.e3-drawer-backdrop.is-open) {
  opacity: 1;
  pointer-events: auto;
}
:where(.e3-drawer) {
  position: fixed;
  left: 50%;
  bottom: 20px;
  width: min(1100px, calc(100vw - 28px));
  max-height: calc(100vh - 48px);
  overflow-y: auto;
  z-index: 9000;
  background: var(--owo-bg-panel, #17191d);
  border: 1.5px solid var(--owo-accent-primary, #c8a86b);
  border-radius: 18px;
  box-shadow: 0 24px 64px rgba(0, 0, 0, 0.72);
  padding: 18px 20px;
  transform: translate(-50%, 118%);
  opacity: 0;
  pointer-events: none;
  transition: transform 280ms cubic-bezier(0.22, 1, 0.36, 1), opacity 220ms ease;
}
:where(.e3-drawer.is-open) {
  transform: translate(-50%, 0);
  opacity: 1;
  pointer-events: auto;
}
@media (max-width: 780px) {
  :where(.e3-drawer) {
    left: 0;
    right: 0;
    bottom: 0;
    width: 100vw;
    max-height: 90dvh;
    border-radius: 18px 18px 0 0;
    transform: translateY(110%);
    padding: 14px 14px calc(18px + env(safe-area-inset-bottom));
  }
  :where(.e3-drawer.is-open) {
    transform: translateY(0);
  }
}
:where(.e3-drawer-header) {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding-bottom: 12px;
  border-bottom: 1px solid var(--owo-border-subtle, #262930);
  margin-bottom: 14px;
}
:where(.e3-drawer-lockup) {
  display: flex;
  align-items: center;
  gap: 10px;
}
:where(.e3-drawer-icon) {
  width: 34px;
  height: 34px;
  border-radius: 8px;
  background: var(--owo-bg-surface, #121417);
  border: 1px solid var(--owo-border-subtle, #262930);
  padding: 5px;
  object-fit: contain;
}
:where(.e3-drawer-title) {
  margin: 0;
  font-family: var(--owo-font-display, ui-sans-serif, system-ui, sans-serif);
  font-size: 17px;
  font-weight: 800;
  color: var(--owo-text-primary, #eceae4);
}
:where(.e3-drawer-subtitle) {
  font-family: var(--owo-font-mono, ui-monospace, monospace);
  font-size: 11px;
  color: var(--owo-text-muted, #8c8f96);
}
:where(.e3-drawer-controls) {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px;
}
:where(.e3-mode-group) {
  display: inline-flex;
  background: var(--owo-bg-surface, #121417);
  border: 1px solid var(--owo-border-subtle, #262930);
  border-radius: 8px;
  padding: 2px;
  gap: 2px;
}
:where(.e3-mode-btn) {
  border: 0;
  background: transparent;
  color: var(--owo-text-muted, #8c8f96);
  font-family: var(--owo-font-mono, ui-monospace, monospace);
  font-size: 11px;
  font-weight: 700;
  padding: 5px 10px;
  border-radius: 6px;
  cursor: pointer;
}
:where(.e3-mode-btn.is-active) {
  background: var(--owo-accent-primary, #c8a86b);
  color: var(--owo-accent-ink, #101113);
}
:where(.e3-drawer-stage) {
  display: grid;
  grid-template-columns: minmax(0, 1.48fr) minmax(0, 0.88fr);
  gap: 16px;
  align-items: start;
}
@media (max-width: 860px) {
  :where(.e3-drawer-stage) {
    grid-template-columns: 1fr;
  }
}
:where(.e3-video-frame) {
  background: var(--owo-void, #04050a);
  border: 1px solid var(--owo-border-subtle, #262930);
  border-radius: 12px;
  overflow: hidden;
}
:where(.e3-video-chrome) {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 6px 12px;
  background: var(--owo-bg-surface, #121417);
  border-bottom: 1px solid var(--owo-border-subtle, #262930);
  font-family: var(--owo-font-mono, ui-monospace, monospace);
  font-size: 10.5px;
  color: var(--owo-text-muted, #8c8f96);
}
:where(.e3-chrome-dots) {
  display: inline-flex;
  gap: 5px;
}
:where(.e3-chrome-dots span) {
  width: 8px;
  height: 8px;
  border-radius: 50%;
  display: inline-block;
}
:where(.e3-drawer-video) {
  width: 100%;
  aspect-ratio: 16 / 9;
  display: block;
  background: #04050a;
}
:where(.e3-storyboard-box) {
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
:where(.e3-storyboard-screen) {
  min-height: 190px;
  padding: 14px;
  border-radius: 10px;
  background: #04050a;
  border: 1px solid var(--owo-border-subtle, #262930);
  font-family: var(--owo-font-mono, ui-monospace, monospace);
  font-size: 12px;
  line-height: 1.6;
  color: #eceae4;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 6px;
}
:where(.e3-storyboard-kicker) {
  font-family: var(--owo-font-mono, ui-monospace, monospace);
  font-size: 11px;
  font-weight: 800;
  letter-spacing: 0.06em;
}
:where(.e3-storyboard-headline) {
  margin: 0;
  font-family: var(--owo-font-display, ui-sans-serif, system-ui, sans-serif);
  font-size: 19px;
  font-weight: 800;
  color: var(--owo-text-primary, #eceae4);
}
:where(.e3-storyboard-say) {
  margin: 0;
  padding: 8px 12px;
  background: var(--owo-bg-surface, #121417);
  border-left: 3px solid var(--owo-accent-primary, #c8a86b);
  border-radius: 0 8px 8px 0;
  font-size: 13px;
  line-height: 1.5;
  color: var(--owo-text-secondary, #b8b6b0);
}
:where(.e3-storyboard-controls) {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 8px;
}
:where(.e3-storyboard-steps) {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 6px;
}
:where(.e3-step-pill) {
  text-align: left;
  padding: 7px 9px;
  border-radius: 8px;
  border: 1px solid var(--owo-border-subtle, #262930);
  background: var(--owo-bg-surface, #121417);
  color: var(--owo-text-secondary, #b8b6b0);
  font-family: var(--owo-font-mono, ui-monospace, monospace);
  font-size: 10.5px;
  cursor: pointer;
}
:where(.e3-step-pill.is-active) {
  border-color: var(--owo-accent-primary, #c8a86b);
  background: var(--owo-bg-surface-active, #1f2228);
  color: var(--owo-text-primary, #eceae4);
}
:where(.e3-drawer-info) {
  background: var(--owo-bg-surface, #121417);
  border: 1px solid var(--owo-border-subtle, #262930);
  border-radius: 12px;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
:where(.e3-drawer-oneliner) {
  margin: 0;
  font-family: var(--owo-font-display, ui-sans-serif, system-ui, sans-serif);
  font-size: 16px;
  font-weight: 700;
  line-height: 1.35;
  color: var(--owo-text-primary, #eceae4);
}
:where(.e3-drawer-what) {
  margin: 0;
  font-size: 13px;
  line-height: 1.55;
  color: var(--owo-text-secondary, #b8b6b0);
}
:where(.e3-drawer-meta) {
  padding-top: 10px;
  border-top: 1px solid var(--owo-border-subtle, #262930);
  display: flex;
  flex-direction: column;
  gap: 5px;
  font-family: var(--owo-font-mono, ui-monospace, monospace);
  font-size: 11px;
  color: var(--owo-text-muted, #8c8f96);
}
`;
  document.head.appendChild(style);
}

/**
 * Renders the 6 Core Tenets Philosophy Ledger with expandable details and Expand/Collapse All.
 */
export function initPhilosophies(container, data) {
  if (!container || !data || !Array.isArray(data.philosophies)) return;
  injectFallbackStyles();

  const expandedIds = new Set();

  function render() {
    const allExpanded = expandedIds.size === data.philosophies.length;

    container.innerHTML = `
      <div class="e3-section-head">
        <div>
          <div class="e3-section-eyebrow-row">
            <span class="e3-eyebrow-pill">CORE TENETS</span>
            <span class="e3-section-kicker">6 NON-NEGOTIABLE PRINCIPLES</span>
          </div>
          <h2 class="e3-section-title">Built to Live 100% On Your Machine</h2>
        </div>
        <button
          type="button"
          id="e3-toggle-all-tenets"
          class="e3-btn"
          aria-expanded="${allExpanded ? 'true' : 'false'}"
        >
          ${allExpanded ? 'Collapse All' : 'Expand All'}
        </button>
      </div>
      <div class="e3-ledger">
        <div class="e3-ledger-grid">
          ${data.philosophies
            .map((t) => {
              const isOpen = expandedIds.has(t.id);
              const accentColor = stateVar(t.accent);
              const accentRgb = stateRgbVar(t.accent);
              return `
                <article
                  class="e3-tenet ${isOpen ? 'is-expanded' : ''}"
                  data-tenet-id="${escapeHtml(t.id)}"
                >
                  <div class="e3-tenet-top">
                    <span class="e3-tenet-num">${escapeHtml(t.num)}</span>
                    <span
                      class="e3-tenet-tag"
                      style="color: color-mix(in srgb, ${accentColor} 84%, var(--owo-text-primary, #eceae4)); background: rgb(${accentRgb} / 0.14); border-color: rgb(${accentRgb} / 0.45);"
                    >${escapeHtml(t.tag)}</span>
                  </div>
                  <h3 class="e3-tenet-title">${escapeHtml(t.title)}</h3>
                  <p class="e3-tenet-summary">${formatInlineCode(t.summary)}</p>
                  <div class="e3-tenet-detail" ${isOpen ? '' : 'hidden'}>
                    <p class="e3-tenet-detail-text">${formatInlineCode(t.detail)}</p>
                    <p class="e3-tenet-contrast">${escapeHtml(t.contrast)}</p>
                  </div>
                  <button
                    type="button"
                    class="e3-tenet-toggle"
                    aria-expanded="${isOpen ? 'true' : 'false'}"
                  >
                    ${isOpen ? '− Hide detail' : '+ Read detail'}
                  </button>
                </article>
              `;
            })
            .join('')}
        </div>
      </div>
    `;

    const toggleAllBtn = container.querySelector('#e3-toggle-all-tenets');
    toggleAllBtn?.addEventListener('click', () => {
      if (expandedIds.size === data.philosophies.length) {
        expandedIds.clear();
      } else {
        data.philosophies.forEach((t) => expandedIds.add(t.id));
      }
      render();
    });

    container.querySelectorAll('.e3-tenet').forEach((card) => {
      card.addEventListener('click', (e) => {
        if (e.target.closest('a')) return;
        const id = card.dataset.tenetId;
        if (!id) return;
        if (expandedIds.has(id)) {
          expandedIds.delete(id);
        } else {
          expandedIds.add(id);
        }
        render();
      });
    });
  }

  render();
}

/**
 * Renders the rich 2-column Product Deck filtered by Persona Suite.
 * Returns { setSuite(suiteId), setPlayingProduct(productId) }.
 */
export function initProductDeck(container, data, { onOpenAnimatic } = {}) {
  if (!container || !data || !Array.isArray(data.products)) {
    return { setSuite() {}, setPlayingProduct() {} };
  }
  injectFallbackStyles();

  let activeSuiteId = 'all';
  let playingProductId = null;

  function getSuiteMeta(suiteId) {
    if (!suiteId || suiteId === 'all') {
      return {
        kicker: `ALL ${data.products.length} INSTRUMENTS`,
        title: `All ${data.products.length} Instruments`,
        products: data.products,
      };
    }
    const suite = (data.suites || []).find((s) => s.id === suiteId);
    if (!suite) {
      return {
        kicker: `ALL ${data.products.length} INSTRUMENTS`,
        title: `All ${data.products.length} Instruments`,
        products: data.products,
      };
    }
    const filtered = data.products.filter((p) => suite.products.includes(p.id));
    return {
      kicker: `${suite.name.toUpperCase()} · ${filtered.length} INSTRUMENTS`,
      title: `${suite.name} · ${filtered.length} Instruments`,
      products: filtered,
    };
  }

  function render() {
    const meta = getSuiteMeta(activeSuiteId);

    container.innerHTML = `
      <div class="e3-section-head">
        <div>
          <div class="e3-section-eyebrow-row">
            <span class="e3-eyebrow-pill">INSTRUMENT DECK</span>
            <span id="e3-deck-kicker" class="e3-section-kicker">${escapeHtml(meta.kicker)}</span>
          </div>
          <h2 id="e3-deck-title" class="e3-section-title">${escapeHtml(meta.title)}</h2>
        </div>
      </div>
      <div class="e3-deck-grid">
        ${meta.products
          .map((p) => {
            const isPlaying = p.id === playingProductId;
            const dotColor = stateVar(p.state);
            const repoUrl = `https://github.com/${p.repo}`;
            return `
              <article
                class="e3-product-card ${isPlaying ? 'is-playing' : ''}"
                data-product-id="${escapeHtml(p.id)}"
              >
                <div class="e3-card-header" data-open-animatic="${escapeHtml(p.id)}" role="button" tabindex="0" aria-label="Watch ${escapeHtml(p.name)} animatic">
                  <div class="e3-card-identity">
                    <div class="e3-card-icon-wrap">
                      <img src="${escapeHtml(p.icon)}" alt="${escapeHtml(p.name)} icon" loading="lazy" />
                    </div>
                    <div>
                      <h3 class="e3-card-title">${escapeHtml(p.name)}</h3>
                      <div class="e3-card-layer">
                        <span class="e3-state-dot" style="background: ${dotColor};"></span>
                        <span>${escapeHtml(p.layerLabel)}</span>
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    class="e3-btn e3-btn-brass e3-watch-btn"
                    data-open-animatic="${escapeHtml(p.id)}"
                    aria-pressed="${isPlaying ? 'true' : 'false'}"
                  >
                    ${isPlaying ? '▶ Playing' : '▶ Watch Animatic'}
                  </button>
                </div>

                <div class="e3-replaces-pill">
                  <strong>Replaces:</strong> ${escapeHtml(p.replaces)}
                </div>

                <div class="e3-card-copy">
                  <p class="e3-card-what">${formatInlineCode(p.whatItIs)}</p>
                  <p class="e3-card-why">${formatInlineCode(p.whyItExists)}</p>
                </div>

                <div class="e3-card-highlights">
                  ${(p.highlights || [])
                    .slice(0, 3)
                    .map((h) => `<span class="e3-highlight-chip">${formatInlineCode(h)}</span>`)
                    .join('')}
                </div>

                <div class="e3-card-footer">
                  <div class="e3-card-meta-lines">
                    <span>CLI: <code class="e3-inline-code">${escapeHtml(p.cli)}</code></span>
                    <span>Config: <code class="e3-inline-code">${escapeHtml(p.config)}</code> · ${escapeHtml(p.license)}</span>
                  </div>
                  <a
                    class="e3-card-repo-link"
                    href="${escapeHtml(repoUrl)}"
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    ${escapeHtml(p.repo)} ↗
                  </a>
                </div>
              </article>
            `;
          })
          .join('')}
      </div>
    `;

    container.querySelectorAll('[data-open-animatic]').forEach((el) => {
      el.addEventListener('click', (e) => {
        if (e.target.closest('a')) return;
        e.stopPropagation();
        const id = el.dataset.openAnimatic;
        if (id) onOpenAnimatic?.(id);
      });
      if (el.getAttribute('role') === 'button') {
        el.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            const id = el.dataset.openAnimatic;
            if (id) onOpenAnimatic?.(id);
          }
        });
      }
    });
  }

  function updatePlayingUi() {
    container.querySelectorAll('.e3-product-card').forEach((card) => {
      const isPlaying = card.dataset.productId === playingProductId;
      card.classList.toggle('is-playing', isPlaying);
      const btn = card.querySelector('.e3-watch-btn');
      if (btn) {
        btn.textContent = isPlaying ? '▶ Playing' : '▶ Watch Animatic';
        btn.setAttribute('aria-pressed', isPlaying ? 'true' : 'false');
      }
    });
  }

  render();

  return {
    setSuite(suiteId) {
      activeSuiteId = suiteId || 'all';
      render();
    },
    setPlayingProduct(productId) {
      playingProductId = productId || null;
      updatePlayingUi();
    },
  };
}

export function resolveInitialDrawerMode(product) {
  return product?.hasMp4 === false ? 'storyboard' : 'mp4';
}

/**
 * Slide-up bottom drawer playing the real generated 1080p MP4 animatics
 * with an interactive 4-moment Storyboard fallback/toggle and optional speechSynthesis voice.
 * Returns { open(productId), close() }.
 */
export function initAnimaticDrawer(drawerEl, backdropEl, data, { onStateChange } = {}) {
  if (!drawerEl || !data || !Array.isArray(data.products)) {
    return { open() {}, close() {} };
  }
  injectFallbackStyles();

  drawerEl.classList.add('e3-drawer');
  drawerEl.setAttribute('role', 'dialog');
  drawerEl.setAttribute('aria-modal', 'true');
  drawerEl.setAttribute('aria-hidden', 'true');

  if (backdropEl) {
    backdropEl.classList.add('e3-drawer-backdrop');
    backdropEl.setAttribute('aria-hidden', 'true');
  }

  let currentProduct = null;
  let mode = 'mp4'; // 'mp4' | 'storyboard'
  let momentIndex = 0;
  let storyboardPlaying = false;
  let storyboardTimer = null;
  let voiceEnabled = false;
  let mp4FallbackNotice = '';
  let clearHtmlTimer = null;
  let lastFocusedEl = null;

  const hasSpeech = typeof window !== 'undefined' && 'speechSynthesis' in window;

  function stopSpeech() {
    if (hasSpeech) {
      try {
        window.speechSynthesis.cancel();
      } catch (_) {
        // Ignore speech cancellation errors on restricted browsers
      }
    }
  }

  function stopStoryboardTimer() {
    if (storyboardTimer) {
      clearTimeout(storyboardTimer);
      storyboardTimer = null;
    }
    storyboardPlaying = false;
  }

  function teardownVideo() {
    const video = drawerEl.querySelector('video');
    if (video) {
      try {
        video.pause();
        video.removeAttribute('src');
        video.load();
      } catch (_) {
        // Ignore media teardown errors
      }
    }
  }

  function speakMoment(moment, onDone) {
    if (!hasSpeech || !voiceEnabled || !moment?.say) {
      return false;
    }
    stopSpeech();
    try {
      const utter = new SpeechSynthesisUtterance(moment.say);
      utter.rate = 1.04;
      utter.onend = () => onDone?.();
      utter.onerror = () => onDone?.();
      window.speechSynthesis.speak(utter);
      return true;
    } catch (_) {
      return false;
    }
  }

  function scheduleStoryboardAdvance() {
    if (!storyboardPlaying || !currentProduct || mode !== 'storyboard') return;
    const moments = currentProduct.animatic || [];
    const current = moments[momentIndex];
    const advance = () => {
      if (!storyboardPlaying || !currentProduct || mode !== 'storyboard') return;
      if (momentIndex < moments.length - 1) {
        momentIndex += 1;
        renderStage();
        scheduleStoryboardAdvance();
      } else {
        stopStoryboardTimer();
        renderStage();
      }
    };

    if (voiceEnabled && hasSpeech && current?.say) {
      const started = speakMoment(current, () => {
        storyboardTimer = setTimeout(advance, 500);
      });
      if (started) return;
    }
    storyboardTimer = setTimeout(advance, 4500);
  }

  function renderStage() {
    const stageLeft = drawerEl.querySelector('#e3-drawer-stage-left');
    if (!stageLeft || !currentProduct) return;

    const p = currentProduct;
    const mp4Path = `./assets/animatics/${p.id}/animatic.mp4`;
    const sheetPath = `./assets/animatics/${p.id}/sheet.png`;

    if (mode === 'mp4') {
      stopStoryboardTimer();
      stopSpeech();
      stageLeft.innerHTML = `
        <div class="e3-video-frame">
          <div class="e3-video-chrome">
            <span class="e3-chrome-dots" aria-hidden="true">
              <span style="background: var(--owo-state-alert, #ff6a5c);"></span>
              <span style="background: var(--owo-state-working, #e3b341);"></span>
              <span style="background: var(--owo-state-happy, #56d364);"></span>
            </span>
            <span>${escapeHtml(p.id)}/animatic.mp4 · 1080p LOCAL</span>
          </div>
          <video
            class="e3-drawer-video"
            src="${escapeHtml(mp4Path)}"
            poster="${escapeHtml(sheetPath)}"
            controls
            autoplay
            playsinline
            preload="metadata"
          ></video>
        </div>
      `;

      const video = stageLeft.querySelector('video');
      if (video) {
        video.addEventListener('error', () => {
          if (currentProduct?.id === p.id && mode === 'mp4') {
            mp4FallbackNotice = 'MP4 stream unavailable — showing interactive 4-moment storyboard.';
            mode = 'storyboard';
            updateModeButtons();
            renderStage();
          }
        });
        const playPromise = video.play();
        if (playPromise && typeof playPromise.catch === 'function') {
          playPromise.catch(() => {
            // Autoplay with audio may require user click on native controls
          });
        }
      }
      return;
    }

    // Storyboard mode
    teardownVideo();
    const moments = p.animatic || [];
    const safeIdx = Math.max(0, Math.min(momentIndex, Math.max(0, moments.length - 1)));
    momentIndex = safeIdx;
    const m = moments[safeIdx] || {
      kicker: 'MOMENT 01',
      headline: p.name,
      say: p.oneLiner,
      state: p.state,
      visualType: 'terminal',
      lines: [p.cli],
    };
    const mColor = stateVar(m.state);

    stageLeft.innerHTML = `
      <div class="e3-video-frame">
        <div class="e3-video-chrome">
          <span class="e3-chrome-dots" aria-hidden="true">
            <span style="background: var(--owo-state-alert, #ff6a5c);"></span>
            <span style="background: var(--owo-state-working, #e3b341);"></span>
            <span style="background: var(--owo-state-happy, #56d364);"></span>
          </span>
          <span>STORYBOARD · ${escapeHtml((m.visualType || 'frame').toUpperCase())} · ${safeIdx + 1} / ${moments.length}</span>
        </div>
        <div class="e3-storyboard-box">
          ${mp4FallbackNotice ? `<div class="e3-drawer-subtitle">${escapeHtml(mp4FallbackNotice)}</div>` : ''}
          <div class="e3-storyboard-screen" style="border-color: ${mColor};">
            ${(m.lines || []).map((line) => `<div>${escapeHtml(line)}</div>`).join('')}
          </div>
          <div class="e3-storyboard-kicker" style="color: ${mColor};">${escapeHtml(m.kicker)}</div>
          <h4 class="e3-storyboard-headline">${escapeHtml(m.headline)}</h4>
          <p class="e3-storyboard-say" style="border-left-color: ${mColor};">${escapeHtml(m.say)}</p>
          <div class="e3-storyboard-controls">
            <div style="display:flex; gap:6px; flex-wrap:wrap;">
              <button type="button" class="e3-btn" data-sb-action="prev" ${safeIdx === 0 ? 'disabled' : ''}>← Prev</button>
              <button type="button" class="e3-btn e3-btn-brass" data-sb-action="toggle-play">
                ${storyboardPlaying ? '❚❚ Pause' : '▶ Play'}
              </button>
              <button type="button" class="e3-btn" data-sb-action="next" ${safeIdx >= moments.length - 1 ? 'disabled' : ''}>Next →</button>
            </div>
            ${
              hasSpeech
                ? `<button type="button" class="e3-btn" data-sb-action="toggle-voice" aria-pressed="${voiceEnabled ? 'true' : 'false'}">
                     ${voiceEnabled ? '🔊 Voice: On' : '🔇 Voice: Off'}
                   </button>`
                : ''
            }
          </div>
          <div class="e3-storyboard-steps">
            ${moments
              .map(
                (step, idx) => `
                  <button
                    type="button"
                    class="e3-step-pill ${idx === safeIdx ? 'is-active' : ''}"
                    data-sb-index="${idx}"
                    aria-current="${idx === safeIdx ? 'true' : 'false'}"
                  >
                    <div style="color: var(--owo-accent-primary, #c8a86b); font-weight: 700;">0${idx + 1}</div>
                    <div>${escapeHtml(step.headline)}</div>
                  </button>
                `
              )
              .join('')}
          </div>
        </div>
      </div>
    `;

    stageLeft.querySelector('[data-sb-action="prev"]')?.addEventListener('click', () => {
      stopStoryboardTimer();
      stopSpeech();
      momentIndex = Math.max(0, momentIndex - 1);
      renderStage();
    });
    stageLeft.querySelector('[data-sb-action="next"]')?.addEventListener('click', () => {
      stopStoryboardTimer();
      stopSpeech();
      momentIndex = Math.min(moments.length - 1, momentIndex + 1);
      renderStage();
    });
    stageLeft.querySelector('[data-sb-action="toggle-play"]')?.addEventListener('click', () => {
      if (storyboardPlaying) {
        stopStoryboardTimer();
        stopSpeech();
        renderStage();
      } else {
        if (momentIndex >= moments.length - 1) momentIndex = 0;
        storyboardPlaying = true;
        renderStage();
        scheduleStoryboardAdvance();
      }
    });
    stageLeft.querySelector('[data-sb-action="toggle-voice"]')?.addEventListener('click', () => {
      voiceEnabled = !voiceEnabled;
      if (!voiceEnabled) {
        stopSpeech();
      } else if (m?.say) {
        speakMoment(m);
      }
      renderStage();
    });
    stageLeft.querySelectorAll('[data-sb-index]').forEach((btn) => {
      btn.addEventListener('click', () => {
        stopStoryboardTimer();
        stopSpeech();
        momentIndex = Number(btn.dataset.sbIndex) || 0;
        renderStage();
      });
    });
  }

  function updateModeButtons() {
    drawerEl.querySelectorAll('[data-drawer-mode]').forEach((btn) => {
      const isActive = btn.dataset.drawerMode === mode;
      btn.classList.toggle('is-active', isActive);
      btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
    });
  }

  function renderDrawer() {
    if (!currentProduct) return;
    const p = currentProduct;
    const sheetPath = `./assets/animatics/${p.id}/sheet.png`;
    const dotColor = stateVar(p.state);
    const repoUrl = `https://github.com/${p.repo}`;

    const hasMp4 = p.hasMp4 !== false;

    drawerEl.setAttribute('aria-labelledby', 'e3-drawer-title');
    drawerEl.innerHTML = `
      <div class="e3-drawer-header">
        <div class="e3-drawer-lockup">
          <img class="e3-drawer-icon" src="${escapeHtml(p.icon)}" alt="${escapeHtml(p.name)} icon" />
          <div>
            <h3 id="e3-drawer-title" class="e3-drawer-title">${escapeHtml(p.name)} · Animatic</h3>
            <div class="e3-drawer-subtitle">${escapeHtml(p.repo)} · ${escapeHtml(p.layerLabel)}</div>
          </div>
        </div>
        <div class="e3-drawer-controls">
          <div class="e3-mode-group" role="group" aria-label="Player mode">
            ${
              hasMp4
                ? `<button
              type="button"
              class="e3-mode-btn ${mode === 'mp4' ? 'is-active' : ''}"
              data-drawer-mode="mp4"
              aria-pressed="${mode === 'mp4' ? 'true' : 'false'}"
            >
              ▶ MP4 Video
            </button>`
                : ''
            }
            <button
              type="button"
              class="e3-mode-btn ${mode === 'storyboard' ? 'is-active' : ''}"
              data-drawer-mode="storyboard"
              aria-pressed="${mode === 'storyboard' ? 'true' : 'false'}"
            >
              Storyboards
            </button>
          </div>
          ${
            hasMp4
              ? `<a
            class="e3-btn"
            href="${escapeHtml(sheetPath)}"
            target="_blank"
            rel="noopener noreferrer"
          >
            Sheet PNG ↗
          </a>`
              : ''
          }
          <button
            type="button"
            class="e3-btn"
            id="e3-drawer-close"
            aria-label="Close animatic drawer"
          >
            ✕
          </button>
        </div>
      </div>

      <div class="e3-drawer-stage">
        <div id="e3-drawer-stage-left"></div>
        <aside class="e3-drawer-info">
          <div class="e3-card-identity">
            <div class="e3-card-icon-wrap" style="width: 38px; height: 38px; flex-basis: 38px; padding: 6px;">
              <img src="${escapeHtml(p.icon)}" alt="${escapeHtml(p.name)} icon" />
            </div>
            <div class="e3-card-layer">
              <span class="e3-state-dot" style="background: ${dotColor};"></span>
              <span>${escapeHtml(p.layerLabel)}</span>
            </div>
          </div>
          <p class="e3-drawer-oneliner">${escapeHtml(p.oneLiner)}</p>
          <p class="e3-drawer-what">${formatInlineCode(p.whatItIs)}</p>
          <div class="e3-card-highlights">
            ${(p.highlights || [])
              .map((h) => `<span class="e3-highlight-chip">${formatInlineCode(h)}</span>`)
              .join('')}
          </div>
          <div class="e3-drawer-meta">
            <div><strong>CLI:</strong> <code class="e3-inline-code">${escapeHtml(p.cli)}</code></div>
            <div><strong>License:</strong> ${escapeHtml(p.license)}</div>
            <div>
              <a class="e3-card-repo-link" href="${escapeHtml(repoUrl)}" target="_blank" rel="noopener noreferrer">
                ${escapeHtml(p.repo)} ↗
              </a>
            </div>
          </div>
        </aside>
      </div>
    `;

    drawerEl.querySelectorAll('[data-drawer-mode]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const nextMode = btn.dataset.drawerMode;
        if (nextMode === 'mp4' && currentProduct?.hasMp4 === false) return;
        if (nextMode === mode) return;
        mp4FallbackNotice = '';
        mode = nextMode;
        updateModeButtons();
        renderStage();
      });
    });

    drawerEl.querySelector('#e3-drawer-close')?.addEventListener('click', () => close());

    renderStage();
  }

  function open(productId) {
    const product = data.products.find((p) => p.id === productId);
    if (!product) return;

    if (clearHtmlTimer) {
      clearTimeout(clearHtmlTimer);
      clearHtmlTimer = null;
    }

    teardownVideo();
    stopStoryboardTimer();
    stopSpeech();

    lastFocusedEl = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    currentProduct = product;
    mode = resolveInitialDrawerMode(product);
    momentIndex = 0;
    mp4FallbackNotice = '';

    renderDrawer();

    drawerEl.classList.add('is-open');
    drawerEl.setAttribute('aria-hidden', 'false');

    if (backdropEl) {
      backdropEl.classList.add('is-open');
      backdropEl.setAttribute('aria-hidden', 'false');
    }

    onStateChange?.({ open: true, productId: product.id });
    drawerEl.querySelector('#e3-drawer-close')?.focus?.();
  }

  function close() {
    if (!currentProduct && !drawerEl.classList.contains('is-open')) return;

    teardownVideo();
    stopStoryboardTimer();
    stopSpeech();

    currentProduct = null;
    drawerEl.classList.remove('is-open');
    drawerEl.setAttribute('aria-hidden', 'true');

    if (backdropEl) {
      backdropEl.classList.remove('is-open');
      backdropEl.setAttribute('aria-hidden', 'true');
    }

    clearHtmlTimer = setTimeout(() => {
      if (!currentProduct) {
        drawerEl.innerHTML = '';
      }
      clearHtmlTimer = null;
    }, 280);

    onStateChange?.({ open: false, productId: null });
    if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
      lastFocusedEl.focus();
    }
    lastFocusedEl = null;
  }

  backdropEl?.addEventListener('click', () => close());
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && currentProduct) {
      e.preventDefault();
      close();
    }
  });

  return { open, close };
}
