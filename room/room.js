import { parseJoinLocation } from './join-logic.js';

function renderBridge() {
  const emptyView = document.getElementById('room-view-empty');
  const readyView = document.getElementById('room-view-ready');
  const errorView = document.getElementById('room-view-error');
  const hostEl = document.getElementById('room-host-value');
  const idEl = document.getElementById('room-id-value');
  const errorMsgEl = document.getElementById('room-error-message');
  const muxCta = document.getElementById('room-cta-mux');
  const browserCta = document.getElementById('room-cta-browser');

  if (!emptyView || !readyView || !errorView) {
    return;
  }

  // Always clear CTA hrefs before evaluating the current URL (fail closed).
  if (muxCta) muxCta.removeAttribute('href');
  if (browserCta) browserCta.removeAttribute('href');
  if (hostEl) hostEl.textContent = '';
  if (idEl) idEl.textContent = '';
  if (errorMsgEl) errorMsgEl.textContent = '';

  let state;
  try {
    state = parseJoinLocation({
      pathname: window.location.pathname,
      hash: window.location.hash,
    });
  } catch (err) {
    console.error('Failed to validate room invite link:', err);
    state = { kind: 'error', code: 'unexpected_error', message: 'Unable to validate invite link.' };
  }

  emptyView.hidden = state.kind !== 'empty';
  readyView.hidden = state.kind !== 'ready';
  errorView.hidden = state.kind !== 'error';

  if (state.kind === 'ready') {
    if (hostEl) hostEl.textContent = state.host;
    if (idEl) idEl.textContent = state.roomId;
    if (muxCta) muxCta.setAttribute('href', state.muxUrl);
    if (browserCta) browserCta.setAttribute('href', state.browserUrl);
  } else if (state.kind === 'error') {
    if (errorMsgEl) errorMsgEl.textContent = state.message;
  }
}

renderBridge();
window.addEventListener('hashchange', renderBridge);
