(() => {
  "use strict";
  const byId = id => document.getElementById(id);

  // The two simulated owners register their schemas and handlers together.
  const record = properties => ({
    type: "object", required: Object.keys(properties), additionalProperties: false, properties
  });
  const mode = { type: "string", enum: ["running", "paused"] };
  const revision = { type: "integer", minimum: 1 };
  const serviceOne = {
    service: "service-one", schema_version: 1, catalog_revision: 8,
    state: { status: "running", applied_revision: 41, log_level: "normal" },
    state_schema: record({ status: mode, applied_revision: revision, log_level: { type: "string" } }),
    actions: [
      {
        action: "status", effect: "read", input_schema: record({}), result_schema: record({ status: mode }),
        run: () => ({ status: serviceOne.state.status })
      },
      {
        action: "reload_config", effect: "write",
        input_schema: record({ revision: { type: "integer", minimum: 42, maximum: 42, default: 42 } }),
        result_schema: record({ applied_revision: revision }),
        run: ({ revision }) => {
          serviceOne.state = { ...serviceOne.state, applied_revision: revision, log_level: "detailed" };
          return { applied_revision: revision };
        }
      }
    ]
  };
  const items = ["A", "B", "C", "D", "E", "F", "G", "H"];
  const serviceTwo = {
    service: "service-two", schema_version: 1, catalog_revision: 7,
    state: { status: "running", available: items.length },
    state_schema: record({ status: mode, available: { type: "integer", minimum: 0 } }),
    actions: [{
      action: "preview", effect: "read",
      input_schema: record({ limit: { type: "integer", minimum: 1, maximum: 10, default: 3 } }),
      result_schema: record({ items: { type: "array", items: { type: "string" }, maxItems: 10 } }),
      run: ({ limit }) => ({ items: items.slice(0, limit) })
    }]
  };

  // Each simulated connection is bound to one owner for its lifetime.
  const connect = owner => (method, params) => {
    if (method === "service.discover") {
      const { state, actions, ...schema } = owner;
      return { result: { ...schema, actions: actions.map(({ run, ...definition }) => definition) } };
    }
    if (params.service !== owner.service || params.catalog_revision !== owner.catalog_revision) {
      return { error: { code: "catalog_changed", message: "Refresh the catalog." } };
    }
    if (method === "state.get") {
      return { result: {
        service: owner.service, schema_version: owner.schema_version,
        heartbeat_age_ms: 2000, state_age_ms: 1000, stale: false, state: owner.state
      } };
    }
    const action = owner.actions.find(entry => entry.action === params.action);
    if (!action || method !== "service.call") {
      return { error: { code: "unknown_action", message: "Choose a listed action." } };
    }
    // All inputs in these two manifests are required, bounded integers.
    for (const [key, field] of Object.entries(action.input_schema.properties)) {
      const value = params.arguments[key];
      if (!Number.isInteger(value) || value < field.minimum || value > field.maximum) {
        const range = field.minimum === field.maximum ? field.minimum : field.minimum + "–" + field.maximum;
        return { error: { code: "invalid_input", message: key + " must be an integer in the allowed range " + range + "." } };
      }
    }
    return { result: action.run(params.arguments) };
  };
  const endpoints = [serviceTwo, serviceOne];
  const connections = new Map(endpoints.map(owner => [owner.service, connect(owner)]));
  let sequence = 0;
  function send(method, params) {
    const envelope = { version: 1, id: "q" + ++sequence };
    const response = connections.get(service.value)(method, params);
    byId("request-json").textContent = JSON.stringify({ ...envelope, method, params }, null, 2);
    byId("response-json").textContent = JSON.stringify({ ...envelope, ok: !response.error, ...response }, null, 2);
    byId("notice").textContent = response.error?.message || method + " completed";
    return response.result;
  }

  // The client builds its controls from the returned catalog, with no per-action branches.
  const service = byId("service");
  const action = byId("action");
  let catalog;
  let inputs;
  function populate(select, values) {
    select.replaceChildren(...values.map(value => {
      const option = document.createElement("option");
      option.value = value;
      option.textContent = value;
      return option;
    }));
    select.value = values[0];
  }
  function parameters() {
    const entry = catalog.actions.find(entry => entry.action === action.value);
    inputs = new Map();
    const fields = Object.entries(entry.input_schema.properties).map(([key, field]) => {
      const label = document.createElement("label");
      const input = document.createElement("input");
      input.type = field.type === "integer" ? "number" : "text";
      input.min = field.minimum;
      input.max = field.maximum;
      input.value = String(field.default);
      label.append(key + " · " + field.type, input);
      inputs.set(key, input);
      return label;
    });
    byId("parameters").replaceChildren(...fields);
    byId("fields").textContent = Object.entries(catalog.state_schema.properties)
      .map(([key, field]) => key + " (" + field.type + ")").join(", ");
  }
  function discover() {
    catalog = send("service.discover", {});
    populate(action, catalog.actions.map(entry => entry.action));
    parameters();
    byId("registry").textContent = "Direct · " + catalog.service + " · schema " + catalog.schema_version;
  }
  function refreshConnections() {
    populate(service, endpoints.map(owner => owner.service).filter(name => connections.has(name)));
    discover();
  }
  const target = () => ({ catalog_revision: catalog.catalog_revision, service: service.value });
  service.addEventListener("change", discover);
  action.addEventListener("change", parameters);
  byId("discover").addEventListener("click", discover);
  byId("membership").addEventListener("click", () => {
    const leaving = connections.has(serviceTwo.service);
    if (leaving) connections.delete(serviceTwo.service);
    else connections.set(serviceTwo.service, connect(serviceTwo));
    byId("membership").textContent = leaving ? "Connect Service Two" : "Disconnect Service Two";
    refreshConnections();
  });
  byId("read-state").addEventListener("click", () => send("state.get", target()));
  byId("invoke").addEventListener("click", () => {
    const args = Object.fromEntries([...inputs].map(([key, input]) => [key, input.value === "" ? null : Number(input.value)]));
    send("service.call", { ...target(), action: action.value, arguments: args });
  });
  refreshConnections();

  // Each step is a snapshot of a simulated exchange, with no live service connection.
  const idle = {
    condition: "—", heartbeat: "—", stored: "—", running: "—",
    request: "Connect directly to Service One and ask for its state and settings schema.",
    reply: "No request sent yet.", advance: "Check status →"
  };
  const status = {
    condition: "Running", heartbeat: "2 s", stored: "r41", running: "r41",
    request: "service.discover + state.get · What settings can I edit?",
    reply: "Service One is running at r41. Last heartbeat 2 seconds ago. Its log_level accepts normal or detailed. Current value is normal.",
    advance: "Save detailed logging →"
  };
  const edit = {
    ...status, stored: "r42", request: "config.patch · Set log_level to detailed if r41 is current.",
    reply: "Service One validated and saved r42. It still uses normal logging at r41.",
    advance: "Reload now →"
  };
  const pending = {
    ...edit, request: "service.call · Ask Service One to reload_config at r42 on this connection.",
    reply: "Service One received the request. Confirmation is pending.",
    advance: "Read reply →"
  };
  const success = [idle, status, edit, pending, {
    ...pending, running: "r42", reply: "Service One applied r42. Detailed logging is active without a restart.",
    advance: "Applied"
  }];
  const exchanges = {
    apply: success,
    "brain-offline": success,
    refuse: [idle, status, edit, pending, {
      ...pending, reply: "Service One refused the reload because this build only supports normal logging. It kept r41. The saved r42 still needs attention.",
      advance: "Refused"
    }],
    offline: [idle, {
      ...idle, request: status.request, condition: "Unknown",
      reply: "Service One is unavailable. No edit was sent. Other connections still work. Reconnect to Service One and request fresh state.",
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
    byId("observer").textContent = outcome.value === "brain-offline"
      ? "Brain offline · The CLI still has its own connection."
      : outcome.value === "offline" && exchangeIndex > 0
        ? "Brain listening · No current report from Service One."
        : "Brain listening · Reports only.";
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
    detail: "OwO Control accepts the edit against r41 and announces r42. Neither display has confirmed a change yet."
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
      detail: "An editor submits a draft based on r40. The database already holds r41, so OwO Control refuses the write. Refresh before editing again."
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
    [26.806, "The brain is a read-only observer"],
    [48.3, "Discover actions and state"],
    [69.453, "How is Service One?"],
    [86.061, "Request a live reload"],
    [110.265, "OwO Control discovers actions", "watch-control"],
    [130.372, "OwO Mux reconnects to a session", "watch-mux"],
    [147.322, "OwO Macros routes a shortcut", "watch-macros"],
    [163.12, "OwO Speak owns dictation", "watch-speak"],
    [179.025, "OwO Harness verifies a change", "watch-harness"],
    [198.641, "OwO Buddy adds an optional layer", "watch-buddy"],
    [215.997, "OwO Hardware is planned", "watch-hardware"],
    [233.501, "One edit, two windows"],
    [251.667, "What if a window falls behind?"],
    [269.108, "Prove control parity"],
    [284.607, "Build the first slice"]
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
