(() => {
  "use strict";
  const byId = id => document.getElementById(id);

  // Each step is a snapshot of a simulated exchange, with no live service connection.
  const idle = {
    condition: "—", heartbeat: "—", stored: "—", running: "—",
    request: "Ask the control plane for the latest status of Service One.",
    reply: "No request sent yet.", advance: "Check status →"
  };
  const status = {
    condition: "Running", heartbeat: "2 s", stored: "r41", running: "r41",
    request: "How is Service One?",
    reply: "Service One is running with normal logging at r41. Its last heartbeat arrived 2 seconds ago.",
    advance: "Save detailed logging →"
  };
  const edit = {
    ...status, stored: "r42", request: "Change the log level from normal to detailed against r41.",
    reply: "The plane saved r42. Service One still reports normal logging at r41.",
    advance: "Reload now →"
  };
  const pending = {
    ...edit, request: "Tell Service One to reload r42 immediately.",
    reply: "The plane sent the reload request. Confirmation is pending.",
    advance: "Read reply →"
  };
  const exchanges = {
    apply: [idle, status, edit, pending, {
      ...pending, running: "r42", reply: "Service One applied r42. Detailed logging is active without a restart.",
      advance: "Applied"
    }],
    refuse: [idle, status, edit, pending, {
      ...pending, reply: "Service One refused the reload because this build only supports normal logging. It kept r41. The saved r42 still needs attention.",
      advance: "Refused"
    }],
    offline: [idle, {
      ...idle, request: status.request, condition: "Unknown",
      reply: "The control service is unavailable. Wait for the supervisor to recover it. No direct request reached Service One.",
      advance: "Unavailable"
    }]
  };
  const outcome = byId("outcome");
  const advance = byId("advance");
  let exchangeIndex = 0;
  function exchange(position) {
    const path = exchanges[outcome.value];
    exchangeIndex = Math.min(position, path.length - 1);
    for (const [field, value] of Object.entries(path[exchangeIndex])) {
      byId(field).textContent = value;
    }
    advance.disabled = exchangeIndex === path.length - 1;
  }
  outcome.addEventListener("change", () => exchange(0));
  byId("restart").addEventListener("click", () => exchange(0));
  advance.addEventListener("click", () => exchange(exchangeIndex + 1));
  exchange(0);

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
    [16.545, "One route for every request"],
    [34.689, "How is Service One?"],
    [51.234, "Request a live reload"],
    [73.048, "OwO Control discovers actions", "watch-control"],
    [91.342, "OwO Mux reconnects to a session", "watch-mux"],
    [108.292, "OwO Macros routes a shortcut", "watch-macros"],
    [124.09, "OwO Speak owns dictation", "watch-speak"],
    [139.995, "OwO Harness verifies a change", "watch-harness"],
    [159.611, "OwO Buddy adds an optional layer", "watch-buddy"],
    [176.967, "OwO Hardware is planned", "watch-hardware"],
    [194.471, "One edit, two windows"],
    [212.637, "What if a window falls behind?"],
    [230.078, "Prove control parity"],
    [245.577, "Build the first slice"]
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
