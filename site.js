(() => {
  const $ = (id) => document.getElementById(id);
  const biomeName = $("biome-name");
  const biomeTag = $("biome-tag");
  const buddyStage = $("buddy-stage");
  const buddyQuip = $("buddy-quip");
  const copyBtn = $("copy-btn");
  const installCmd = $("install-cmd");
  const biomeBtns = [...document.querySelectorAll("button[data-biome]")];
  const api = globalThis.OwOBiomes;

  const reducedMotion = () =>
    typeof api?.reducedMotion === "function"
      ? api.reducedMotion()
      : typeof matchMedia === "function" && Boolean(matchMedia("(prefers-reduced-motion: reduce)").matches);

  let activeQuips = [];
  let quipIdx = 0;
  let quipTimer = null;
  let copyTimer = null;

  const stopTimers = () => {
    if (quipTimer !== null) {
      clearInterval(quipTimer);
      quipTimer = null;
    }
  };

  const renderQuip = () => {
    if (buddyQuip && activeQuips.length > 0) {
      buddyQuip.textContent = activeQuips[quipIdx % activeQuips.length];
    }
  };

  const syncBiomeUI = (biome) => {
    if (!biome) return;
    activeQuips = Array.isArray(biome.quips) ? biome.quips : [];
    quipIdx = 0;
    if (biomeName) biomeName.textContent = biome.label;
    if (biomeTag) biomeTag.textContent = biome.tag;
    if (buddyStage) {
      buddyStage.setAttribute(
        "aria-label",
        biome.habitat ? `OwO Buddy roaming in ${biome.label} biome` : `${biome.label} quiet biome oscilloscope`
      );
    }
    renderQuip();
    stopTimers();
    if (biome.habitat && activeQuips.length > 1 && !reducedMotion()) {
      quipTimer = setInterval(() => {
        quipIdx += 1;
        renderQuip();
      }, 3800);
    }
  };

  if (api) {
    for (const btn of biomeBtns) {
      btn.addEventListener("click", () => api.setBiome(btn.dataset.biome));
    }
    document.addEventListener("owo:biomechange", (event) => syncBiomeUI(event.detail));
    syncBiomeUI(api.getBiome());
  }

  if (copyBtn && installCmd) {
    copyBtn.addEventListener("click", async () => {
      try {
        await navigator.clipboard.writeText(installCmd.textContent.trim());
        copyBtn.textContent = "Copied";
      } catch {
        copyBtn.textContent = "Copy failed";
      }
      if (copyTimer !== null) clearTimeout(copyTimer);
      copyTimer = setTimeout(() => {
        copyBtn.textContent = "Copy";
        copyTimer = null;
      }, 1600);
    });
  }
})();
