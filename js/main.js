// Main App Bootstrap — The OwO Line (E3 Interactive Studio Bento)
import { OWO_DATA } from './data.js';
import { initHardware3D } from './hardware-3d.js';
import { initSystemMap } from './system-map.js';
import {
  initPhilosophies,
  initProductDeck,
  initAnimaticDrawer,
} from './product-deck.js';

const THEME_SWATCHES = {
  owo_brass: { bg: '#101113', accent: '#c8a86b' },
  midnight: { bg: '#0b0e14', accent: '#3b82f6' },
  nord: { bg: '#2e3440', accent: '#88c0d0' },
  gruvbox: { bg: '#282828', accent: '#d79921' },
  catppuccin: { bg: '#1e1e2e', accent: '#cba6f7' },
  tokyo_night: { bg: '#1a1b26', accent: '#7aa2f7' },
  monochrome_dark: { bg: '#0c0c0d', accent: '#eceae4' },
  slate_light: { bg: '#f8fafc', accent: '#2563eb' },
  monochrome_light: { bg: '#fafafa', accent: '#18181b' },
};

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function injectMainStyles() {
  if (typeof document === 'undefined' || document.getElementById('e3-main-inline-css')) {
    return;
  }
  const style = document.createElement('style');
  style.id = 'e3-main-inline-css';
  style.textContent = `
:where(.e3-hero-head) {
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 12px;
}
:where(.e3-hero-title-row) {
  display: flex;
  align-items: center;
  gap: 12px;
}
:where(.e3-hero-mark) {
  width: 42px;
  height: 42px;
  border-radius: 10px;
  padding: 6px;
  background: var(--owo-bg-surface, #121417);
  border: 1px solid var(--owo-border-subtle, #262930);
  object-fit: contain;
  flex-shrink: 0;
}
:where(.e3-hero-title) {
  margin: 0;
  font-family: var(--owo-font-display, ui-sans-serif, system-ui, sans-serif);
  font-size: clamp(32px, 4vw, 44px);
  font-weight: 800;
  line-height: 1.04;
  letter-spacing: -0.03em;
  color: var(--owo-text-primary, #eceae4);
}
:where(.e3-hero-tagline) {
  font-size: 15px;
  line-height: 1.55;
  color: var(--owo-text-secondary, #b8b6b0);
}
:where(.e3-hero-mantra) {
  font-family: var(--owo-font-mono, ui-monospace, monospace);
  font-size: 11.5px;
  line-height: 1.5;
  color: var(--owo-accent-text, var(--owo-accent-primary));
  padding: 8px 12px;
  border-radius: 8px;
  background: rgb(var(--owo-accent-primary-rgb, 200 168 107) / 0.09);
  border: 1px solid rgb(var(--owo-accent-primary-rgb, 200 168 107) / 0.28);
  width: 100%;
}
:where(.e3-hero-agents) {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
}
:where(.e3-hero-actions) {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
:where(.e3-install-bar) {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 10px;
  padding: 8px 10px 8px 13px;
  border-radius: 10px;
  background: var(--owo-bg-surface, #121417);
  border: 1px solid var(--owo-border-subtle, #262930);
}
:where(.e3-install-cmd) {
  font-family: var(--owo-font-mono, ui-monospace, monospace);
  font-size: 12px;
  color: var(--owo-text-primary, #eceae4);
  overflow-x: auto;
  white-space: nowrap;
}
@media (max-width: 520px) {
  :where(.e3-install-bar) {
    flex-direction: column;
    align-items: stretch;
    gap: 8px;
  }
  :where(.e3-install-cmd) {
    white-space: normal;
    word-break: break-word;
    font-size: 11.5px;
  }
}
:where(.e3-hero-links) {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}

/* 9-Theme Swatch Card */
:where(.e3-theme-head) {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 8px;
}
:where(.e3-theme-readout) {
  font-family: var(--owo-font-mono, ui-monospace, monospace);
  font-size: 11px;
  color: var(--owo-text-muted, #8c8f96);
}
:where(.e3-theme-grid) {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 8px;
}
@media (max-width: 480px) {
  :where(.e3-theme-grid) {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }
  :where(.e3-theme-pill) {
    min-height: 40px;
  }
}
:where(.e3-theme-pill) {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 7px 9px;
  min-width: 0;
  overflow: hidden;
  white-space: nowrap;
  border-radius: 8px;
  border: 1px solid var(--owo-border-subtle, #262930);
  background: var(--owo-bg-surface, #121417);
  color: var(--owo-text-primary, #eceae4);
  font-family: var(--owo-font-mono, ui-monospace, monospace);
  font-size: 11px;
  font-weight: 600;
  cursor: pointer;
  text-align: left;
  transition: border-color 150ms ease, background-color 150ms ease, color 150ms ease;
}
:where(.e3-theme-pill) > span:last-child {
  overflow: hidden;
  text-overflow: ellipsis;
}
:where(.e3-theme-pill:hover) {
  border-color: var(--owo-accent-primary, #c8a86b);
}
:where(.e3-theme-pill.is-active) {
  background: var(--owo-accent-primary, #c8a86b);
  border-color: var(--owo-accent-primary, #c8a86b);
  color: var(--owo-accent-ink, #101113);
}
:where(.e3-theme-swatch) {
  width: 14px;
  height: 14px;
  border-radius: 50%;
  flex: 0 0 14px;
  border: 2px solid var(--owo-border-subtle, #262930);
  display: inline-block;
}

/* Footer Colophon */
:where(.e3-footer-wrap) {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 14px;
}
:where(.e3-footer-row) {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 10px 18px;
}
:where(.e3-footer-brand) {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  color: var(--owo-text-primary, #eceae4);
  font-size: 13px;
  font-weight: 700;
}
:where(.e3-footer-brand img) {
  width: 22px;
  height: 22px;
  object-fit: contain;
}
:where(.e3-footer-links) {
  display: inline-flex;
  flex-wrap: wrap;
  gap: 18px;
  font-size: 12px;
}
:where(.e3-footer-meta-grid) {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 10px 28px;
  color: var(--owo-text-secondary, #b8b6b0);
  font-size: 12px;
}
@media (max-width: 720px) {
  :where(.e3-footer-meta-grid) {
    grid-template-columns: 1fr;
  }
}
:where(.e3-footer-legal) {
  padding: 14px 16px;
  border-radius: 8px;
  background: var(--owo-bg-surface, #121417);
  border: 1px solid var(--owo-border-subtle, #262930);
  font-family: var(--owo-font-sans, ui-sans-serif, system-ui, sans-serif);
  font-size: 12px;
  line-height: 1.6;
  color: var(--owo-text-secondary, #b8b6b0);
  display: flex;
  flex-direction: column;
  gap: 6px;
}
`;
  document.head.appendChild(style);
}

async function copyToClipboard(text) {
  if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (_) {
      // Fallback below
    }
  }
  try {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly', '');
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(ta);
    return ok;
  } catch (_) {
    return false;
  }
}

function renderHeroPitch(container, data) {
  if (!container || !data) return;
  const { brand, agents = [] } = data;

  container.innerHTML = `
    <div class="e3-hero-head">
      <span class="e3-kicker">OWO-WORKSHOP · LOCAL-FIRST AGENT TOOLSET</span>
      <div class="e3-hero-title-row">
        <img class="e3-hero-mark" src="./assets/icons/owo-line.svg" alt="The OwO Line mark" />
        <h1 class="e3-hero-title">${escapeHtml(brand.name)}</h1>
      </div>
      <p class="e3-hero-tagline">${escapeHtml(brand.tagline)}</p>
      <div class="e3-hero-mantra">${escapeHtml(brand.mantra)}</div>
      <div class="e3-hero-agents" aria-label="Compatible coding agents">
        ${agents.map((a) => `<span class="e3-chip">${escapeHtml(a)}</span>`).join('')}
      </div>
    </div>

    <div class="e3-hero-actions">
      <div class="e3-install-bar">
        <code class="e3-install-cmd" id="e3-hero-install-cmd">${escapeHtml(brand.installCore)}</code>
        <button type="button" class="e3-btn e3-btn-primary" id="e3-hero-copy-btn">
          Copy Homebrew
        </button>
      </div>
      <div class="e3-hero-links">
        <a
          class="e3-btn"
          href="${escapeHtml(brand.github)}"
          target="_blank"
          rel="noopener noreferrer"
        >
          OwO-Workshop on GitHub ↗
        </a>
        <a class="e3-btn" href="#e3-system-map">
          Explore System Map ↓
        </a>
      </div>
    </div>
  `;

  const copyBtn = container.querySelector('#e3-hero-copy-btn');
  let copyTimer = null;
  copyBtn?.addEventListener('click', async () => {
    const ok = await copyToClipboard(brand.installCore);
    copyBtn.textContent = ok ? 'Copied ✓' : 'Copy Failed';
    if (copyTimer) clearTimeout(copyTimer);
    copyTimer = setTimeout(() => {
      copyBtn.textContent = 'Copy Homebrew';
      copyTimer = null;
    }, 1600);
  });
}

function renderThemeCard(container, data) {
  if (!container || !data || !Array.isArray(data.themes)) return;

  const validIds = new Set(data.themes.map((t) => t.id));
  const initialTheme = validIds.has(document.documentElement.dataset.owoTheme)
    ? document.documentElement.dataset.owoTheme
    : 'owo_brass';

  function applyTheme(themeId) {
    const resolved = validIds.has(themeId) ? themeId : 'owo_brass';
    document.documentElement.dataset.owoTheme = resolved;
    try {
      localStorage.setItem('owo-theme', resolved);
    } catch (_) {
      // Ignore storage restrictions in private contexts
    }

    const readout = container.querySelector('#e3-theme-readout');
    if (readout) {
      readout.textContent = `data-owo-theme="${resolved}"`;
    }

    container.querySelectorAll('[data-theme-id]').forEach((btn) => {
      const isActive = btn.dataset.themeId === resolved;
      btn.classList.toggle('is-active', isActive);
      btn.setAttribute('aria-pressed', isActive ? 'true' : 'false');
    });
  }

  container.innerHTML = `
    <div class="e3-theme-head">
      <span class="e3-kicker">9 CANONICAL THEMES</span>
      <code class="e3-theme-readout" id="e3-theme-readout">data-owo-theme="${escapeHtml(initialTheme)}"</code>
    </div>
    <div class="e3-theme-grid" role="group" aria-label="Live theme switcher">
      ${data.themes
        .map((theme) => {
          const swatch = THEME_SWATCHES[theme.id] || { bg: '#101113', accent: '#c8a86b' };
          const isActive = theme.id === initialTheme;
          return `
            <button
              type="button"
              class="e3-theme-pill ${isActive ? 'is-active' : ''}"
              data-theme-id="${escapeHtml(theme.id)}"
              aria-pressed="${isActive ? 'true' : 'false'}"
            >
              <span
                class="e3-theme-swatch"
                style="background: linear-gradient(135deg, ${swatch.bg} 50%, ${swatch.accent} 50%);"
                aria-hidden="true"
              ></span>
              <span>${escapeHtml(theme.label)}</span>
            </button>
          `;
        })
        .join('')}
    </div>
  `;

  container.querySelectorAll('[data-theme-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.themeId;
      if (id) applyTheme(id);
    });
  });

  applyTheme(initialTheme);
}

function renderFooter(container, data) {
  if (!container || !data) return;
  const { brand, agents = [] } = data;

  container.innerHTML = `
    <div class="e3-footer-wrap">
      <div class="e3-footer-row">
        <div class="e3-footer-brand">
          <img src="./assets/icons/owo-line.svg" alt="The OwO Line mark" />
          <span>${escapeHtml(brand.name)} · ${escapeHtml(brand.org)}</span>
        </div>
        <nav class="e3-footer-links" aria-label="OwO-Workshop Links">
          <a href="${escapeHtml(brand.github)}" target="_blank" rel="noopener noreferrer">GitHub Org ↗</a>
          <a href="${escapeHtml(brand.github)}/owo-spec" target="_blank" rel="noopener noreferrer">owo-spec ↗</a>
          <a href="${escapeHtml(brand.github)}/owo-control" target="_blank" rel="noopener noreferrer">owo-control ↗</a>
          <a href="${escapeHtml(brand.site)}" target="_blank" rel="noopener noreferrer">constdecimalserrno.dev ↗</a>
        </nav>
      </div>

      <div class="e3-footer-meta-grid">
        <span>Works with: ${escapeHtml(agents.join(' · '))}</span>
        <span>Licenses: Apache-2.0 · MIT (owo-harness) · CERN-OHL-P-2.0 (owo-hardware) · GPLv2 QMK · OFL-1.1 Fonts</span>
      </div>

      <div class="e3-footer-legal">
        <p>${escapeHtml(brand.nonAffiliation)}</p>
        <p>
          Claude is a trademark of Anthropic, PBC. Codex and OpenAI are trademarks of OpenAI.
          Antigravity is a trademark of Google LLC. Wooting and UwU are trademarks of Wooting.
          References are strictly for nominative compatibility with zero implied endorsement.
        </p>
      </div>
    </div>
  `;
}

function bootstrap() {
  injectMainStyles();

  const heroPitchEl = document.getElementById('e3-hero-pitch');
  const themeCardEl = document.getElementById('e3-theme-card');
  const hardwareEl = document.getElementById('e3-hardware-3d');
  const philosophiesEl = document.getElementById('e3-philosophies');
  const systemMapEl = document.getElementById('e3-system-map');
  const productDeckEl = document.getElementById('e3-product-deck');
  const drawerEl = document.getElementById('e3-drawer');
  const drawerBackdropEl = document.getElementById('e3-drawer-backdrop');
  const footerEl = document.getElementById('e3-footer');

  renderHeroPitch(heroPitchEl, OWO_DATA);
  renderThemeCard(themeCardEl, OWO_DATA);

  if (hardwareEl) {
    initHardware3D(hardwareEl, OWO_DATA);
  }

  if (philosophiesEl) {
    initPhilosophies(philosophiesEl, OWO_DATA);
  }

  let deckApi = null;
  let mapApi = null;

  const drawerApi = initAnimaticDrawer(drawerEl, drawerBackdropEl, OWO_DATA, {
    onStateChange({ open, productId }) {
      const activeId = open ? productId : null;
      deckApi?.setPlayingProduct?.(activeId);
      mapApi?.setPlayingProduct?.(activeId);
    },
  });

  if (productDeckEl) {
    deckApi = initProductDeck(productDeckEl, OWO_DATA, {
      onOpenAnimatic(productId) {
        drawerApi.open(productId);
      },
    });
  }

  if (systemMapEl) {
    mapApi = initSystemMap(systemMapEl, OWO_DATA, {
      onSuiteChange(suiteId) {
        deckApi?.setSuite?.(suiteId);
      },
      onSelectProduct(productId) {
        drawerApi.open(productId);
      },
    });
  }

  renderFooter(footerEl, OWO_DATA);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', bootstrap, { once: true });
} else {
  bootstrap();
}
