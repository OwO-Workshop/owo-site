(() => {
  const root = document.documentElement;
  const modeBtn = document.getElementById("mode-toggle");
  const copyBtn = document.getElementById("copy-btn");
  const installCmd = document.getElementById("install-cmd");
  let resetTimer;

  if (modeBtn) {
    modeBtn.addEventListener("click", () => {
      const fun = root.dataset.mode !== "fun";
      if (fun) root.dataset.mode = "fun";
      else delete root.dataset.mode;
      modeBtn.setAttribute("aria-pressed", String(fun));
    });
  }

  if (copyBtn && installCmd) {
    copyBtn.addEventListener("click", async () => {
      const text = installCmd.textContent.trim();
      try {
        await navigator.clipboard.writeText(text);
        copyBtn.textContent = "Copied";
      } catch {
        copyBtn.textContent = "Copy failed";
      }
      clearTimeout(resetTimer);
      resetTimer = setTimeout(() => { copyBtn.textContent = "Copy"; }, 1600);
    });
  }
})();
