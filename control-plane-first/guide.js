(() => {
  "use strict";
  const byId = id => document.getElementById(id);

  // In this simulation the applied values always come from the most recent worker report.
  const initial = {
    desired: "r41", applied: "r41", batch: 100, health: "Healthy",
    phase: "The indexer is in sync",
    detail: "The SVM indexer processes 100 items per batch. An editor wants to reduce that to 50."
  };
  const saved = {
    ...initial, desired: "r42",
    phase: "Saved, awaiting the worker",
    detail: "The plane accepts the edit against r41 and commits r42 with a batch size of 50. The last worker report still says 100."
  };
  const received = {
    ...saved, phase: "The worker received r42",
    detail: "The indexer validates the new setting. Its current batch still uses 100 items."
  };
  const applied = {
    ...saved, applied: "r42", batch: 50, phase: "The indexer confirms r42",
    detail: "At the batch boundary the worker switches to 50 and reports its applied revision. The process stays up."
  };
  const scenarios = {
    apply: [initial, saved, received, applied],
    delay: [initial, saved, received, {
      ...saved, phase: "Still finishing a batch",
      detail: "Heartbeats are arriving with r41. The worker is reachable while the edit is still pending."
    }, applied],
    reject: [initial, saved, {
      ...saved, phase: "The worker rejects r42",
      detail: "This worker version cannot apply the setting live. It keeps using 100 and reports why. A restore would create r43."
    }],
    disconnect: [initial, saved, {
      ...saved, health: "Stale", phase: "No recent heartbeat",
      detail: "After 15 seconds of silence, r41 and 100 are the last known values. The current state is unknown."
    }, {
      ...saved, phase: "The worker reconnects",
      detail: "A fresh snapshot confirms r41. The plane resends the existing r42 update without creating another revision."
    }, applied],
    conflict: [initial, {
      ...initial, phase: "The edit conflicts",
      detail: "An editor submits a draft based on r40. The database already holds r41, so the plane refuses the write. Refresh before editing again."
    }]
  };

  const scenario = byId("scenario");
  const next = byId("next");
  const meter = byId("meter");
  let index = 0;
  function render(position) {
    const steps = scenarios[scenario.value];
    index = Math.min(position, steps.length - 1);
    for (const [field, value] of Object.entries(steps[index])) {
      byId(field).textContent = value;
    }
    meter.max = steps.length;
    meter.value = index + 1;
    byId("step").textContent = (index + 1) + " / " + steps.length;
    next.disabled = meter.value === meter.max;
  }
  scenario.addEventListener("change", () => render(0));
  byId("reset").addEventListener("click", () => render(0));
  next.addEventListener("click", () => render(index + 1));
  render(0);

  // Keep the cue times in sync with the narration. The page uses only bundled cue data.
  const cues = [
    [0, "Control Plane First"],
    [23.883, "Give each service one job"],
    [52.247, "One way to operate the system"],
    [78.221, "Change the batch size live"],
    [108.461, "Hear back from every worker"],
    [136.27, "Check every endpoint at once"],
    [160.772, "Start and update with care"],
    [185.807, "Bring it to your next system"]
  ];
  const player = byId("player");
  function play() {
    // If the browser blocks playback, leave its native controls available for manual play.
    player.play().catch(() => { player.controls = true; });
  }
  byId("play").addEventListener("click", play);
  const buttons = cues.map(([start, title]) => {
    const button = document.createElement("button");
    button.type = "button";
    const stamp = document.createElement("span");
    stamp.textContent = Math.floor(start / 60) + ":" + String(Math.floor(start % 60)).padStart(2, "0");
    button.append(stamp, title);
    button.addEventListener("click", () => {
      player.currentTime = start;
      play();
    });
    byId("chapters").append(button);
    return button;
  });
  function markChapter() {
    const current = cues.findLastIndex(([start]) => player.currentTime >= start);
    buttons.forEach((button, i) => {
      if (current === i) button.setAttribute("aria-current", "true");
      else button.removeAttribute("aria-current");
    });
  }
  player.addEventListener("timeupdate", markChapter);
  markChapter();
})();
