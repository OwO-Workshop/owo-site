(() => {
  const canvas = document.getElementById("board-canvas");
  const svg = document.getElementById("board-svg");
  if (!canvas || !svg) return;

  const pctEl = document.getElementById("z-pct");
  const noteEl = document.getElementById("board-note");
  const viewBtns = [...document.querySelectorAll("[data-view]")];
  const nodes = [...svg.querySelectorAll("[data-node]")];

  const FULL = { x: 0, y: 0, w: 1200, h: 660 };
  const ASPECT = FULL.w / FULL.h;
  const VIEWS = {
    all: { x: 0, y: 0, w: 1200, h: 660 },
    control: { x: 16, y: 18, w: 784, h: 312 },
    silicon: { x: 24, y: 332, w: 416, h: 306 },
    input: { x: 404, y: 332, w: 392, h: 306 },
    harness: { x: 804, y: 18, w: 380, h: 622 },
  };
  const NOTES = {
    bus: ["OwO Control Brain (owod.sock)", "Single local Unix socket routing typed requests from UI, CLI, hotkeys, and coding agents to each owning service."],
    mux: ["OwO Core & Mux", "120Hz Metal multi-agent terminal cockpit with live CTX/5H/7D/PACE telemetry, 14 unified biomes, and local Metal OwO Buddy."],
    speak: ["OwO Speak", "Zero-network CoreML & Neural Engine dictation, meetings, snippets, 3-state floating bar, and sandboxed CMIOExtension virtual camera."],
    macros: ["OwO Macros", "Native macOS Wooting UwU HID keypad & global hotkey router with optional exclusive seize over owod.sock."],
    frame: ["OwO Frame", "Swift 6 zero-dependency window snapper using Carbon global hotkeys, pure geometry math, and fail-closed AXUIElement bounds."],
    harness: ["OwO Harness", "Agent-agnostic Plan -> Ticket -> Parallel Waves -> Verified PR workflow with AGENTS.md, portable skills, and OwO Monitor."],
    silicon: ["Apple Silicon Engines", "Direct Metal 120Hz rendering and CoreML / Apple Neural Engine inference keep audio, glyphs, and telemetry strictly on device."],
  };

  let vb = { ...FULL };
  let drag = null;
  let suppressClick = false;

  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const clearViews = () => {
    for (const b of viewBtns) b.setAttribute("aria-pressed", "false");
  };

  const render = () => {
    vb.w = clamp(vb.w, 340, 1500);
    vb.h = vb.w / ASPECT;
    vb.x = clamp(vb.x, -260, FULL.w - vb.w + 260);
    vb.y = clamp(vb.y, -180, FULL.h - vb.h + 180);
    svg.setAttribute("viewBox", `${vb.x.toFixed(1)} ${vb.y.toFixed(1)} ${vb.w.toFixed(1)} ${vb.h.toFixed(1)}`);
    if (pctEl) pctEl.textContent = `${Math.round((FULL.w / vb.w) * 100)}%`;
  };

  const setView = (name) => {
    const target = VIEWS[name];
    if (!target) return;
    const w = Math.max(target.w, target.h * ASPECT);
    const h = w / ASPECT;
    vb = {
      x: target.x - (w - target.w) / 2,
      y: target.y - (h - target.h) / 2,
      w,
      h,
    };
    for (const b of viewBtns) b.setAttribute("aria-pressed", String(b.dataset.view === name));
    render();
  };

  const zoomAt = (factor, fx = 0.5, fy = 0.5) => {
    const nw = clamp(vb.w * factor, 340, 1500);
    const nh = nw / ASPECT;
    vb.x += (vb.w - nw) * fx;
    vb.y += (vb.h - nh) * fy;
    vb.w = nw;
    vb.h = nh;
    clearViews();
    render();
  };

  const selectNode = (id) => {
    const info = NOTES[id];
    if (!info) return;
    for (const n of nodes) {
      const selected = n.dataset.node === id;
      n.classList.toggle("fj-selected", selected);
      n.setAttribute("aria-pressed", String(selected));
    }
    if (noteEl) {
      noteEl.textContent = "";
      const strong = document.createElement("strong");
      strong.textContent = info[0];
      noteEl.append(strong, ` \u2014 ${info[1]}`);
    }
  };

  const finishDrag = (e) => {
    if (!drag || (e.pointerId !== undefined && e.pointerId !== drag.id)) return;
    const wasMoved = drag.moved;
    const pointerId = drag.id;
    drag = null;
    canvas.classList.remove("dragging");
    try {
      if (wasMoved && canvas.releasePointerCapture) canvas.releasePointerCapture(pointerId);
    } catch {
      // Pointer capture may already be released by the browser.
    }
    suppressClick = wasMoved;
  };

  for (const b of viewBtns) b.addEventListener("click", () => setView(b.dataset.view));
  const zIn = document.getElementById("z-in"), zOut = document.getElementById("z-out"), zFit = document.getElementById("z-fit");
  if (zIn) zIn.addEventListener("click", () => zoomAt(0.8));
  if (zOut) zOut.addEventListener("click", () => zoomAt(1.25));
  if (zFit) zFit.addEventListener("click", () => setView("all"));

  canvas.addEventListener("pointerdown", (e) => {
    if (e.button !== 0 || drag) return;
    suppressClick = false;
    drag = { id: e.pointerId, sx: e.clientX, sy: e.clientY, vx: vb.x, vy: vb.y, moved: false };
  });
  canvas.addEventListener("pointermove", (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    if (e.pointerType === "mouse" && typeof e.buttons === "number" && (e.buttons & 1) === 0) {
      finishDrag(e);
      return;
    }
    const dx = e.clientX - drag.sx, dy = e.clientY - drag.sy;
    if (!drag.moved && Math.hypot(dx, dy) > 4) {
      drag.moved = true;
      canvas.classList.add("dragging");
      clearViews();
      try {
        if (canvas.setPointerCapture) canvas.setPointerCapture(e.pointerId);
      } catch {
        // Synthetic or inactive pointers cannot be captured.
      }
    }
    if (!drag.moved) return;
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    const scale = Math.max(vb.w / rect.width, vb.h / rect.height);
    vb.x = drag.vx - dx * scale;
    vb.y = drag.vy - dy * scale;
    render();
  });
  canvas.addEventListener("pointerup", finishDrag);
  canvas.addEventListener("pointercancel", finishDrag);
  canvas.addEventListener("lostpointercapture", finishDrag);

  const clientFrac = (e) => {
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return [0.5, 0.5];
    const scale = Math.min(rect.width / vb.w, rect.height / vb.h);
    const rw = vb.w * scale;
    const rh = vb.h * scale;
    const ox = rect.left + (rect.width - rw) / 2;
    const oy = rect.top + (rect.height - rh) / 2;
    return [clamp((e.clientX - ox) / rw, 0, 1), clamp((e.clientY - oy) / rh, 0, 1)];
  };

  canvas.addEventListener("wheel", (e) => {
    if (!e.ctrlKey && !e.metaKey) return;
    e.preventDefault();
    const [fx, fy] = clientFrac(e);
    zoomAt(e.deltaY > 0 ? 1.12 : 0.88, fx, fy);
  }, { passive: false });

  canvas.addEventListener("dblclick", (e) => {
    const [fx, fy] = clientFrac(e);
    zoomAt(0.75, fx, fy);
  });

  for (const n of nodes) {
    n.addEventListener("click", () => {
      if (suppressClick) {
        suppressClick = false;
        return;
      }
      selectNode(n.dataset.node);
    });
    n.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        selectNode(n.dataset.node);
      }
    });
  }
  render();
})();
