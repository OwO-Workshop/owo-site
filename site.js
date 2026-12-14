(() => {
  const $ = (id) => document.getElementById(id);
  const root = document.documentElement;
  const boringBtn = $("mode-boring"), funBtn = $("mode-fun");
  const previewBoring = $("preview-boring"), previewFun = $("preview-fun");
  const buddyStage = $("buddy-stage"), buddyQuip = $("buddy-quip"), camTheme = $("cam-theme");
  const copyBtn = $("copy-btn"), installCmd = $("install-cmd");
  const biomeBtns = [...document.querySelectorAll("[data-biome]")].filter((el) => el !== previewFun);

  const BIOMES = ["cozy", "ocean", "spooky"];
  const META = {
    cozy: { label: "Cozy Studio", quips: ["warm desk lamp...", "beep boop, all green!", "sipping pixel brew", "120Hz Metal smooth", "compiling with a smile"] },
    ocean: { label: "Deep Ocean", quips: ["watch the kelp sway~", "glub glub, zero cloud", "tiny fish spotted!", "drifting by kelp", "deep ocean telemetry ok"] },
    spooky: { label: "Spooky", quips: ["boo! cozy pumpkin glow", "little spider saying hi", "spooky builds ahead!", "all checks green, no ghosts"] },
  };

  const reducedMotion = () => typeof matchMedia === "function" && matchMedia("(prefers-reduced-motion: reduce)").matches;
  let biomeIdx = 0, quipIdx = 0, funActive = false;
  let quipTimer = null, biomeTimer = null, resumeTimer = null, copyTimer = null;

  const renderQuip = (name) => {
    const list = META[name].quips;
    if (buddyQuip) buddyQuip.textContent = list[quipIdx % list.length];
  };

  const stopFunTimers = () => {
    if (quipTimer !== null) { clearInterval(quipTimer); quipTimer = null; }
    if (biomeTimer !== null) { clearInterval(biomeTimer); biomeTimer = null; }
    if (resumeTimer !== null) { clearTimeout(resumeTimer); resumeTimer = null; }
  };

  const startBiomeLoop = () => {
    if (biomeTimer !== null) clearInterval(biomeTimer);
    if (!funActive || reducedMotion()) return;
    biomeTimer = setInterval(() => setBiome(BIOMES[(biomeIdx + 1) % BIOMES.length]), 9500);
  };

  const startFunTimers = () => {
    stopFunTimers();
    if (!funActive || reducedMotion()) return;
    quipTimer = setInterval(() => { quipIdx += 1; renderQuip(BIOMES[biomeIdx]); }, 3800);
    startBiomeLoop();
  };

  const setBiome = (name, manual = false) => {
    const idx = BIOMES.indexOf(name);
    if (idx === -1) return;
    biomeIdx = idx;
    quipIdx = 0;
    const info = META[name];
    if (previewFun) previewFun.dataset.biome = name;
    for (const btn of biomeBtns) btn.setAttribute("aria-pressed", String(btn.dataset.biome === name));
    if (camTheme) camTheme.textContent = `${info.label} Theme`;
    if (buddyStage) buddyStage.setAttribute("aria-label", `OwO Buddy pixel bot roaming in ${info.label} biome`);
    renderQuip(name);
    if (manual && funActive && !reducedMotion()) {
      if (biomeTimer !== null) { clearInterval(biomeTimer); biomeTimer = null; }
      if (resumeTimer !== null) clearTimeout(resumeTimer);
      resumeTimer = setTimeout(() => { resumeTimer = null; startBiomeLoop(); }, 18000);
    }
  };

  const setMode = (fun) => {
    funActive = fun;
    if (fun) root.dataset.mode = "fun";
    else delete root.dataset.mode;
    if (boringBtn) boringBtn.setAttribute("aria-pressed", String(!fun));
    if (funBtn) funBtn.setAttribute("aria-pressed", String(fun));
    if (previewBoring) previewBoring.hidden = fun;
    if (previewFun) previewFun.hidden = !fun;
    if (fun) { setBiome(BIOMES[biomeIdx]); startFunTimers(); }
    else stopFunTimers();
  };

  if (boringBtn) boringBtn.addEventListener("click", () => setMode(false));
  if (funBtn) funBtn.addEventListener("click", () => setMode(true));
  for (const btn of biomeBtns) btn.addEventListener("click", () => setBiome(btn.dataset.biome, true));

  if (copyBtn && installCmd) {
    copyBtn.addEventListener("click", async () => {
      try { await navigator.clipboard.writeText(installCmd.textContent.trim()); copyBtn.textContent = "Copied"; }
      catch { copyBtn.textContent = "Copy failed"; }
      if (copyTimer !== null) clearTimeout(copyTimer);
      copyTimer = setTimeout(() => { copyBtn.textContent = "Copy"; copyTimer = null; }, 1600);
    });
  }
})();
