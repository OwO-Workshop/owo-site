(() => {
  const canvas = document.getElementById("board-canvas");
  const svg = document.getElementById("board-svg");
  if (!canvas || !svg) return;

  const pctEl = document.getElementById("z-pct");
  const noteEl = document.getElementById("board-note");
  const viewBtns = [...document.querySelectorAll("[data-view]")];
  const nodes = [...svg.querySelectorAll("[data-node]")];

  const FULL = { x: 0, y: 0, w: 1200, h: 660 };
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

  const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
  const render = () => {
    vb.w = clamp(vb.w, 340, 1500);
    vb.h = (vb.w * FULL.h) / FULL.w;
    vb.x = clamp(vb.x, -260, FULL.w - vb.w + 260);
    vb.y = clamp(vb.y, -180, FULL.h - vb.h + 180);
    svg.setAttribute("viewBox", `${vb.x.toFixed(1)} ${vb.y.toFixed(1)} ${vb.w.toFixed(1)} ${vb.h.toFixed(1)}`);
    if (pctEl) pctEl.textContent = `${Math.round((FULL.w / vb.w) * 100)}%`;
  };

  const setView = (name) => {
    const target = VIEWS[name];
    if (!target) return;
    vb = { ...target };
    for (const b of viewBtns) b.setAttribute("aria-pressed", String(b.dataset.view === name));
    render();
  };

  const zoomAt = (factor, fx = 0.5, fy = 0.5) => {
    const nw = clamp(vb.w * factor, 340, 1500);
    const nh = (nw * FULL.h) / FULL.w;
    vb.x += (vb.w - nw) * fx;
    vb.y += (vb.h - nh) * fy;
    vb.w = nw;
    vb.h = nh;
    for (const b of viewBtns) b.setAttribute("aria-pressed", "false");
    render();
  };

  const selectNode = (id) => {
    const info = NOTES[id];
    if (!info) return;
    for (const n of nodes) n.classList.toggle("fj-selected", n.dataset.node === id);
    if (noteEl) {
      noteEl.textContent = "";
      const strong = document.createElement("strong");
      strong.textContent = info[0];
      noteEl.append(strong, ` \u2014 ${info[1]}`);
    }
  };

  for (const b of viewBtns) b.addEventListener("click", () => setView(b.dataset.view));
  const zIn = document.getElementById("z-in"), zOut = document.getElementById("z-out"), zFit = document.getElementById("z-fit");
  if (zIn) zIn.addEventListener("click", () => zoomAt(0.8));
  if (zOut) zOut.addEventListener("click", () => zoomAt(1.25));
  if (zFit) zFit.addEventListener("click", () => setView("all"));

  canvas.addEventListener("pointerdown", (e) => {
    if (e.button !== 0) return;
    drag = { id: e.pointerId, sx: e.clientX, sy: e.clientY, vx: vb.x, vy: vb.y, moved: false };
  });
  canvas.addEventListener("pointermove", (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.sx, dy = e.clientY - drag.sy;
    if (!drag.moved && Math.hypot(dx, dy) > 4) {
      drag.moved = true;
      canvas.classList.add("dragging");
      if (canvas.setPointerCapture) canvas.setPointerCapture(e.pointerId);
    }
    if (!drag.moved) return;
    const rect = canvas.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    vb.x = drag.vx - (dx / rect.width) * vb.w;
    vb.y = drag.vy - (dy / rect.height) * vb.h;
    render();
  });
  const endDrag = (e) => {
    if (!drag || e.pointerId !== drag.id) return;
    const wasMoved = drag.moved;
    drag = null;
    canvas.classList.remove("dragging");
    if (!wasMoved) {
      const hit = e.target?.closest?.("[data-node]");
      if (hit) selectNode(hit.dataset.node);
    }
  };
  canvas.addEventListener("pointerup", endDrag);
  canvas.addEventListener("pointercancel", endDrag);

  canvas.addEventListener("wheel", (e) => {
    if (!e.ctrlKey && !e.metaKey) return;
    e.preventDefault();
    const rect = canvas.getBoundingClientRect();
    const fx = rect.width ? (e.clientX - rect.left) / rect.width : 0.5;
    const fy = rect.height ? (e.clientY - rect.top) / rect.height : 0.5;
    zoomAt(e.deltaY > 0 ? 1.12 : 0.88, fx, fy);
  }, { passive: false });

  canvas.addEventListener("dblclick", (e) => {
    const rect = canvas.getBoundingClientRect();
    const fx = rect.width ? (e.clientX - rect.left) / rect.width : 0.5;
    const fy = rect.height ? (e.clientY - rect.top) / rect.height : 0.5;
    zoomAt(0.75, fx, fy);
  });

  for (const n of nodes) {
    n.addEventListener("keydown", (e) => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); selectNode(n.dataset.node); }
    });
  }
  render();
})();
