(() => {
  const STORAGE_KEY = "owo.biome";
  const DEFAULT_BIOME = "owo-brass";

  const BIOMES = Object.freeze([
    Object.freeze({
      id: "owo-brass",
      label: "OwO Brass",
      tag: "Quiet default",
      habitat: false,
      icon: "/assets/icons/biome-owo-brass.svg",
      quips: Object.freeze(["quiet machined focus"]),
    }),
    Object.freeze({
      id: "slate-dark",
      label: "Slate Dark",
      tag: "Default dark",
      habitat: false,
      icon: "/assets/icons/biome-slate-dark.svg",
      quips: Object.freeze(["quiet slate workspace"]),
    }),
    Object.freeze({
      id: "paper-light",
      label: "Paper Light",
      tag: "High-contrast",
      habitat: false,
      icon: "/assets/icons/biome-paper-light.svg",
      quips: Object.freeze(["crisp daylight ink"]),
    }),
    Object.freeze({
      id: "nord-clean",
      label: "Nord Clean",
      tag: "Arctic slate",
      habitat: false,
      icon: "/assets/icons/biome-nord-clean.svg",
      quips: Object.freeze(["arctic slate focus"]),
    }),
    Object.freeze({
      id: "cozy-studio",
      label: "Cozy Studio",
      tag: "Pegboard",
      habitat: true,
      icon: "/assets/biomes/cozy-studio/prop_left_a.png",
      quips: Object.freeze(["warm desk lamp...", "beep boop, all green!", "120Hz Metal smooth"]),
    }),
    Object.freeze({
      id: "deep-ocean",
      label: "Deep Ocean",
      tag: "Kelp + Sonar",
      habitat: true,
      icon: "/assets/biomes/deep-ocean/jellyfish_0.png",
      quips: Object.freeze(["watch the kelp sway~", "glub glub, zero cloud", "deep ocean telemetry ok"]),
    }),
    Object.freeze({
      id: "halloween",
      label: "Halloween",
      tag: "Pumpkins + Bats",
      habitat: true,
      icon: "/assets/biomes/halloween/jack_o_lantern_a.png",
      quips: Object.freeze(["boo! cozy pumpkin glow", "little spider saying hi", "all checks green, no ghosts"]),
    }),
    Object.freeze({
      id: "ancient-temple",
      label: "Ancient Temple",
      tag: "Torch + Moss",
      habitat: true,
      icon: "/assets/biomes/ancient-temple/torch_a.png",
      quips: Object.freeze(["torchlit build green", "ancient stone, zero lag", "temple telemetry steady"]),
    }),
    Object.freeze({
      id: "space",
      label: "Space",
      tag: "PCB + LEDs",
      habitat: true,
      icon: "/assets/biomes/space/prop_left_a.png",
      quips: Object.freeze(["entering low earth orbit", "telemetry lock acquired", "zero cloud, pure vacuum"]),
    }),
    Object.freeze({
      id: "sakura-shrine",
      label: "Sakura Shrine",
      tag: "Shoji + Lantern",
      habitat: true,
      icon: "/assets/biomes/sakura-shrine/lantern.png",
      quips: Object.freeze(["drifting petals, quiet diff", "shoji lantern glowing", "peaceful local compile"]),
    }),
    Object.freeze({
      id: "cyber-arcade",
      label: "Cyber Arcade",
      tag: "CRT + Neon",
      habitat: true,
      icon: "/assets/biomes/cyber-arcade/prop_left_a.png",
      quips: Object.freeze(["insert coin: 0 telemetry", "120Hz CRT scan locked", "high score: 0 open debt"]),
    }),
    Object.freeze({
      id: "enchanted-forest",
      label: "Enchanted Forest",
      tag: "Shrooms + Spore",
      habitat: true,
      icon: "/assets/biomes/enchanted-forest/mushroom_cluster.png",
      quips: Object.freeze(["fireflies in the canopy", "mossy local daemon online", "quiet forest focus"]),
    }),
    Object.freeze({
      id: "christmas",
      label: "Christmas",
      tag: "Snow + Pine",
      habitat: true,
      icon: "/assets/biomes/christmas/prop_left_a.png",
      quips: Object.freeze(["cozy snow by the hearth", "shipping gifts locally", "pine fresh workspace"]),
    }),
    Object.freeze({
      id: "fourth-of-july",
      label: "4th of July",
      tag: "Fireworks",
      habitat: true,
      icon: "/assets/biomes/fourth-of-july/sparkler_a.png",
      quips: Object.freeze(["sparklers over the shell", "local builds booming", "bright night sky, 0 cloud"]),
    }),
  ]);

  const BY_ID = new Map(BIOMES.map((biome) => [biome.id, biome]));
  const root = document.documentElement;
  const pickers = [];
  let active = BY_ID.get(DEFAULT_BIOME);
  let docEventsBound = false;

  const reducedMotion = () =>
    typeof matchMedia === "function" && Boolean(matchMedia("(prefers-reduced-motion: reduce)").matches);

  const readStoredBiome = () => {
    try {
      const id = globalThis.localStorage?.getItem(STORAGE_KEY);
      return BY_ID.has(id) ? id : null;
    } catch {
      return null;
    }
  };

  const writeStoredBiome = (id) => {
    try {
      globalThis.localStorage?.setItem(STORAGE_KEY, id);
    } catch {
      // Storage may be unavailable or denied in strict privacy contexts.
    }
  };

  const buildIcon = (biome) => {
    const img = document.createElement("img");
    img.className = "mux-biome-icon";
    img.setAttribute("src", biome.icon);
    img.setAttribute("width", "14");
    img.setAttribute("height", "14");
    img.setAttribute("alt", "");
    img.setAttribute("aria-hidden", "true");
    return img;
  };

  const setPopoverOpen = (picker, open, { focusTrigger = false, focusOption = false } = {}) => {
    picker.open = Boolean(open);
    picker.pop.hidden = !picker.open;
    picker.trigger.setAttribute("aria-expanded", String(picker.open));
    if (picker.open && focusOption) {
      const target = picker.options.find((opt) => opt.getAttribute("data-mux-biome") === active.id) ?? picker.options[0];
      if (target && typeof target.focus === "function") target.focus();
    } else if (!picker.open && focusTrigger && typeof picker.trigger.focus === "function") {
      picker.trigger.focus();
    }
  };

  const syncPicker = (picker) => {
    picker.triggerIcon.replaceChildren(buildIcon(active));
    picker.triggerLabel.textContent = active.label;
    for (const opt of picker.options) {
      opt.setAttribute("aria-pressed", String(opt.getAttribute("data-mux-biome") === active.id));
    }
  };

  const syncExternalButtons = () => {
    const buttons = document.querySelectorAll('button[data-biome], [role="button"][data-biome]');
    for (const btn of buttons) {
      if (btn === root) continue;
      btn.setAttribute("aria-pressed", String(btn.dataset.biome === active.id));
    }
  };

  const emitBiomeChange = () => {
    if (typeof CustomEvent !== "function" || typeof document.dispatchEvent !== "function") return;
    document.dispatchEvent(new CustomEvent("owo:biomechange", {
      bubbles: true,
      detail: {
        id: active.id,
        label: active.label,
        tag: active.tag,
        habitat: active.habitat,
        quips: [...active.quips],
      },
    }));
  };

  const setBiome = (id, opts) => {
    const next = BY_ID.get(id);
    if (!next) return null;
    const persist = opts?.persist !== false;
    active = next;
    root.dataset.biome = active.id;
    root.dataset.habitat = String(active.habitat);
    if (persist) writeStoredBiome(active.id);
    for (const picker of pickers) syncPicker(picker);
    syncExternalButtons();
    emitBiomeChange();
    return active;
  };

  const stepBiome = (delta) => {
    if (!Number.isInteger(delta)) return null;
    const idx = BIOMES.indexOf(active);
    const len = BIOMES.length;
    const nextIdx = (((idx + delta) % len) + len) % len;
    return setBiome(BIOMES[nextIdx].id);
  };

  const bindDocumentListeners = () => {
    if (docEventsBound || typeof document.addEventListener !== "function") return;
    docEventsBound = true;
    document.addEventListener("click", (event) => {
      for (const picker of pickers) {
        if (picker.open && !picker.ctrl.contains(event.target)) {
          setPopoverOpen(picker, false);
        }
      }
    });
    document.addEventListener("keydown", (event) => {
      if (event.key !== "Escape") return;
      for (const picker of pickers) {
        if (picker.open) {
          const shouldFocus = Boolean(document.activeElement && picker.ctrl.contains(document.activeElement));
          setPopoverOpen(picker, false, { focusTrigger: shouldFocus });
        }
      }
    });
  };

  const mountPicker = (host) => {
    if (!host || !host.dataset || host.dataset.muxMounted === "true") return null;
    host.dataset.muxMounted = "true";

    const ctrl = document.createElement("div");
    ctrl.className = "mux-biome-ctrl";

    const prevBtn = document.createElement("button");
    prevBtn.setAttribute("type", "button");
    prevBtn.className = "mux-biome-step";
    prevBtn.setAttribute("data-mux-step", "prev");
    prevBtn.setAttribute("aria-label", "Previous biome");
    prevBtn.setAttribute("title", "Previous biome");
    prevBtn.textContent = "‹";

    const trigger = document.createElement("button");
    trigger.setAttribute("type", "button");
    trigger.className = "mux-biome-trigger";
    trigger.setAttribute("aria-haspopup", "dialog");
    trigger.setAttribute("aria-expanded", "false");
    trigger.setAttribute("title", "Choose biome");

    const triggerIcon = document.createElement("span");
    triggerIcon.className = "mux-biome-trigger-icon";
    triggerIcon.setAttribute("aria-hidden", "true");

    const triggerLabel = document.createElement("span");
    triggerLabel.className = "mux-biome-trigger-label";

    const caret = document.createElement("span");
    caret.className = "mux-biome-caret";
    caret.setAttribute("aria-hidden", "true");
    caret.textContent = "▾";

    trigger.appendChild(triggerIcon);
    trigger.appendChild(triggerLabel);
    trigger.appendChild(caret);

    const nextBtn = document.createElement("button");
    nextBtn.setAttribute("type", "button");
    nextBtn.className = "mux-biome-step";
    nextBtn.setAttribute("data-mux-step", "next");
    nextBtn.setAttribute("aria-label", "Next biome");
    nextBtn.setAttribute("title", "Next biome");
    nextBtn.textContent = "›";

    const pop = document.createElement("div");
    pop.className = "mux-biome-pop";
    pop.setAttribute("role", "dialog");
    pop.setAttribute("aria-label", "Choose biome");
    pop.hidden = true;

    const popHdr = document.createElement("div");
    popHdr.className = "mux-biome-pop-hdr";
    const hdrTitle = document.createElement("span");
    hdrTitle.textContent = "OwO Mux Biomes";
    const hdrCount = document.createElement("span");
    hdrCount.textContent = `${BIOMES.length} skins`;
    popHdr.appendChild(hdrTitle);
    popHdr.appendChild(hdrCount);

    const grid = document.createElement("div");
    grid.className = "mux-biome-grid";
    grid.setAttribute("role", "group");
    grid.setAttribute("aria-label", "Biomes");

    const options = [];
    const picker = { host, ctrl, trigger, triggerIcon, triggerLabel, pop, options, open: false };

    for (const biome of BIOMES) {
      const opt = document.createElement("button");
      opt.setAttribute("type", "button");
      opt.className = "mux-biome-opt";
      opt.setAttribute("data-mux-biome", biome.id);
      opt.setAttribute("aria-pressed", "false");

      const top = document.createElement("span");
      top.className = "mux-biome-opt-top";
      top.appendChild(buildIcon(biome));
      const name = document.createElement("span");
      name.textContent = biome.label;
      top.appendChild(name);

      const tag = document.createElement("span");
      tag.className = "mux-biome-opt-tag";
      tag.textContent = biome.tag;

      opt.appendChild(top);
      opt.appendChild(tag);
      opt.addEventListener("click", () => {
        setBiome(biome.id);
        setPopoverOpen(picker, false, { focusTrigger: true });
      });
      grid.appendChild(opt);
      options.push(opt);
    }

    pop.appendChild(popHdr);
    pop.appendChild(grid);

    prevBtn.addEventListener("click", () => stepBiome(-1));
    nextBtn.addEventListener("click", () => stepBiome(1));
    trigger.addEventListener("click", () => setPopoverOpen(picker, !picker.open, { focusOption: !picker.open }));

    ctrl.appendChild(prevBtn);
    ctrl.appendChild(trigger);
    ctrl.appendChild(nextBtn);
    ctrl.appendChild(pop);
    host.appendChild(ctrl);

    pickers.push(picker);
    syncPicker(picker);
    bindDocumentListeners();
    return picker;
  };

  const initialId = readStoredBiome() ?? (BY_ID.has(root.dataset.biome) ? root.dataset.biome : DEFAULT_BIOME);
  active = BY_ID.get(initialId);

  for (const host of document.querySelectorAll("[data-mux-biome-picker]")) {
    mountPicker(host);
  }

  setBiome(initialId, { persist: false });

  globalThis.OwOBiomes = Object.freeze({
    STORAGE_KEY,
    DEFAULT_BIOME,
    BIOMES,
    getBiome: () => active,
    setBiome,
    stepBiome,
    mountPicker,
    reducedMotion,
  });
})();
