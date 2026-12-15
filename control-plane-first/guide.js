(() => {
  "use strict";
  const byId = id => document.getElementById(id);

  // Saved preference and last confirmed mode can differ for each subscriber.
  const initial = {
    desired: "r41", storedMode: "Boring", mux: "r41", muxMode: "Boring",
    speak: "r41", speakMode: "Boring", health: "Fresh",
    phase: "Both displays use Boring",
    detail: "The current revision is 41. Advance to simulate clicking the Mux badge."
  };
  const saved = {
    ...initial, desired: "r42", storedMode: "Fun",
    phase: "Control saves Fun",
    detail: "The broker accepts the edit against r41 and announces r42. Neither display has confirmed a change yet."
  };
  const partial = {
    ...saved, mux: "r42", muxMode: "Fun", phase: "Mux switches to Fun",
    detail: "Mux applies the change. Speak last reported Boring at r41, so only one of two displays has confirmed r42."
  };
  const applied = {
    ...partial, speak: "r42", speakMode: "Fun", phase: "Both displays confirm Fun",
    detail: "Speak has applied r42 too. Both displays now match the saved mode. Neither app had to restart."
  };
  const scenarios = {
    apply: [initial, saved, partial, applied],
    delay: [initial, saved, partial, {
      ...partial, phase: "Speak is still on Boring",
      detail: "Speak responds with r41. It is reachable, but the display change is still pending."
    }, applied],
    reject: [initial, saved, partial, {
      ...partial, phase: "Speak rejects the change",
      detail: "This simulated Speak version cannot load the new theme. It keeps Boring and reports the error. Restoring the shared setting would create r43."
    }],
    disconnect: [initial, saved, {
      ...partial, health: "Stale", phase: "Mux updates while Speak is offline",
      detail: "Mux confirms Fun. The last Speak report said Boring at r41, but it is too old to tell us what the window shows now."
    }, {
      ...partial, phase: "Speak reconnects",
      detail: "Speak confirms it still uses Boring and reads the current snapshot. The saved preference is already Fun at r42."
    }, applied],
    conflict: [initial, {
      ...initial, phase: "The edit conflicts",
      detail: "An editor submits a draft based on r40. The database already holds r41, so the plane refuses the write. Refresh before editing again."
    }],
    noop: [initial, saved, partial, applied, {
      ...applied, phase: "Fun is already saved",
      detail: "Another editor requests Fun at r42. Control returns r42 with no new revision or broadcast. Neither display needs to apply the change twice."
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
    [14.262, "A shared contract"],
    [29.761, "OwO Control discovers actions", "watch-control"],
    [48.055, "OwO Mux reconnects to a session", "watch-mux"],
    [65.005, "OwO Macros routes a shortcut", "watch-macros"],
    [80.803, "OwO Speak owns dictation", "watch-speak"],
    [96.708, "OwO Harness verifies a change", "watch-harness"],
    [116.325, "OwO Buddy adds an optional layer", "watch-buddy"],
    [133.68, "OwO Hardware is planned", "watch-hardware"],
    [151.185, "One edit, two windows"],
    [169.351, "What if a window falls behind?"],
    [186.791, "Prove control parity"],
    [202.291, "Build the first slice"]
  ];
  const player = byId("player");
  function play() {
    // If the browser blocks playback, leave its native controls available for manual play.
    player.play().catch(() => { player.controls = true; });
  }
  byId("play").addEventListener("click", play);
  const buttons = cues.map(([start, title, linkId]) => {
    const button = document.createElement("button");
    button.type = "button";
    const stamp = document.createElement("span");
    stamp.textContent = Math.floor(start / 60) + ":" + String(Math.floor(start % 60)).padStart(2, "0");
    button.append(stamp, title);
    function playChapter() {
      player.currentTime = start;
      play();
      player.scrollIntoView({ block: "nearest" });
    }
    button.addEventListener("click", playChapter);
    if (linkId) byId(linkId).addEventListener("click", playChapter);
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
