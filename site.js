(() => {
  const root = document.documentElement;
  const boringBtn = document.getElementById("mode-boring");
  const funBtn = document.getElementById("mode-fun");
  const previewBoring = document.getElementById("preview-boring");
  const previewFun = document.getElementById("preview-fun");
  const copyBtn = document.getElementById("copy-btn");
  const installCmd = document.getElementById("install-cmd");
  let resetTimer;

  const setMode = (fun) => {
    if (fun) root.dataset.mode = "fun";
    else delete root.dataset.mode;
    if (boringBtn) boringBtn.setAttribute("aria-pressed", String(!fun));
    if (funBtn) funBtn.setAttribute("aria-pressed", String(fun));
    if (previewBoring) previewBoring.hidden = fun;
    if (previewFun) previewFun.hidden = !fun;
  };

  if (boringBtn) boringBtn.addEventListener("click", () => setMode(false));
  if (funBtn) funBtn.addEventListener("click", () => setMode(true));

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
