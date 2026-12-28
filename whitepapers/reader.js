const links = [...document.querySelectorAll("nav a")];
const headings = links.map(link => document.getElementById(link.hash.slice(1)));
const progress = document.querySelector("progress");
const menu = document.querySelector("aside details");
let compact = innerWidth <= 860;
if (compact) menu.open = false;
addEventListener("resize", () => {
  if (compact === (innerWidth <= 860)) return;
  compact = !compact;
  menu.open = !compact;
});

function syncReadingPosition() {
  let current = 0;
  headings.forEach((heading, index) => {
    if (heading.getBoundingClientRect().top <= 100) current = index;
  });
  progress.value = scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight);
  if (progress.value >= 0.999) current = headings.length - 1;
  links.forEach((link, index) => {
    link.classList.toggle("on", index === current);
    if (index === current) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
}

addEventListener("scroll", syncReadingPosition, { passive: true });
addEventListener("resize", syncReadingPosition);
syncReadingPosition();

addEventListener("beforeprint", () => {
  const label = document.createElement("strong");
  const list = document.createElement("div");
  label.textContent = "Contents";
  list.append(...links.map(link => link.cloneNode(true)));
  document.querySelector("#print-index").replaceChildren(label, list);
});

const button = document.getElementById("copy-prompt");
const prompt = document.getElementById("install-prompt");
button.hidden = false;
button.addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(prompt.textContent);
    button.textContent = "Copied";
  } catch {
    getSelection().selectAllChildren(prompt);
    button.textContent = "Text selected";
  }
  setTimeout(() => { button.textContent = "Copy prompt"; }, 2500);
});

const player = document.getElementById("listen-player");
const message = document.querySelector(".playback-message");
const plainClick = event => !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey && event.button === 0;

function wordAt(times, ms) {
  let low = 0, high = times.length;
  while (low + 1 < high) {
    const mid = Math.floor((low + high) / 2);
    if (times[mid][0] <= ms) low = mid;
    else high = mid;
  }
  return low;
}

function includedTime(skips, ms) {
  for (const { from, to, control } of skips) {
    if (from > ms) break;
    if (ms < to && !control.checked) ms = to;
  }
  return ms;
}

// WebKit can finish the old seek after a newer assignment. Let it settle before applying the latest request.
function seekQueue(media) {
  let pending, requested, retry, retried;
  function seek(seconds) {
    if (media.seeking) {
      pending = seconds;
    } else {
      pending = undefined;
      media.currentTime = seconds;
    }
  }
  media.addEventListener("seeking", () => {
    clearTimeout(retry);
    requested = media.currentTime;
  });
  media.addEventListener("seeked", () => {
    if (pending !== undefined) return seek(pending);
    const target = requested;
    requested = undefined;
    if (target === undefined || target === retried) {
      retried = undefined;
      return;
    }
    // Some WebKit seeks report completion and then roll back to the previous position.
    const settled = Date.now();
    retry = setTimeout(() => {
      if (media.seeking || media.ended || Date.now() - settled > 450) return;
      if (Math.abs(media.currentTime - target) > 0.95) {
        retried = target;
        seek(target);
      }
    }, 150);
  });
  return seek;
}

async function playAt(seconds) {
  try {
    if (seconds !== undefined) player.currentTime = seconds;
    await player.play();
  } catch (error) {
    if (error.name === "AbortError" && player.paused) return;
    message.textContent = "Choose Play in the controls or download the recording below.";
    if (reading) reading.report("Can’t play the audio. Try Play again or use the download under Listen to the paper.");
  }
}

// Mark text nodes in place so links, emphasis, whitespace and copied text survive.
function markWords(block, words) {
  const walker = document.createTreeWalker(block, NodeFilter.SHOW_TEXT);
  const nodes = [];
  while (walker.nextNode()) nodes.push(walker.currentNode);
  let joined = false;
  for (const node of nodes) {
    const fragment = document.createDocumentFragment();
    for (const part of node.data.match(/\s+|\S+/g) || []) {
      const space = /^\s/.test(part);
      if (space || joined) {
        // Punctuation immediately after a link or emphasis belongs to the preceding token.
        fragment.append(part);
      } else {
        const span = document.createElement("span");
        span.dataset.word = words.length;
        span.textContent = part;
        words.push(span);
        fragment.append(span);
      }
      joined = !space;
    }
    node.replaceWith(fragment);
  }
}

function readAlong(times) {
  const main = document.querySelector("main");
  const blocks = [...main.querySelectorAll("h1, h2, h3, p, th, td, #install-title")]
    .filter(block => !block.closest("#listen"));
  if (blocks.reduce((n, block) => n + block.textContent.trim().split(/\s+/).length, 0) !== times.length) return;

  const byId = id => document.getElementById(id);
  const dock = byId("audio-dock");
  const play = byId("play-toggle");
  const follow = byId("follow");
  const pick = byId("pick-word");
  const seek = byId("seek");
  const speed = byId("speed");
  const elapsed = byId("elapsed");
  const section = byId("audio-section");
  const report = text => { byId("audio-status").textContent = text; };
  const seekTo = seekQueue(player);
  const words = [], sections = [];
  for (const block of blocks) {
    if (block.matches("h1, h2, h3")) {
      const label = block.matches("h1") ? "Opening" : block.textContent;
      section.add(new Option(label, block.id));
      sections.push({ id: block.id, index: words.length });
    }
    markWords(block, words);
  }

  const skips = [...main.querySelectorAll(".install, .ask, .story, [data-prompts]")].map(block => {
    const spans = block.querySelectorAll("[data-word]");
    const first = Number(spans[0].dataset.word);
    const next = Number(spans[spans.length - 1].dataset.word) + 1;
    const control = byId(block.matches(".story") ? "include-stories" : "include-prompts");
    // Use the silence on either side. Consecutive disabled blocks skip in one seek.
    const from = Math.max(times[first - 1][1], times[first][0] - 240);
    const to = Math.max(times[next - 1][1], times[next][0] - 100);
    return { first, next, from, to, control };
  });

  let current = -1, passage, following = true, picking = false;
  let frame, expectedScroll = scrollY, second = -1;
  let dragging = false, resume = false, settle;

  function reveal(word) {
    const rect = word.getBoundingClientRect();
    const topbarBottom = document.querySelector(".topbar")?.getBoundingClientRect?.()?.bottom || 0;
    const swagBottom = document.querySelector(".topbar-swag")?.getBoundingClientRect?.()?.bottom || 0;
    const top = Math.max(topbarBottom, swagBottom) + 16;
    const bottom = dock.getBoundingClientRect().top;
    if (rect.top < top || rect.bottom > bottom - 24) {
      scrollBy(0, rect.top - Math.max(top, (bottom - rect.height) * 0.4));
    }
    expectedScroll = scrollY;
    const table = word.closest(".scroll");
    if (table) {
      const edge = table.getBoundingClientRect();
      if (rect.left < edge.left || rect.right > edge.right) {
        table.scrollLeft += rect.left - edge.left - (edge.width - rect.width) / 2;
      }
    }
  }

  function setFollow(on) {
    following = on;
    follow.setAttribute("aria-pressed", String(on));
    follow.querySelector("span").textContent = on ? "Follow" : "Resume";
    follow.title = on ? "Pause automatic scrolling" : "Resume following the spoken word";
    if (on && current >= 0) reveal(words[current]);
  }

  function setPick(on) {
    picking = on;
    main.classList.toggle("picking", on);
    pick.setAttribute("aria-pressed", String(on));
    pick.textContent = on ? "Cancel" : "Pick word";
    report(on ? "Choose a word anywhere in the paper, including inside a link." : "");
  }

  function highlight(index) {
    if (index === current) return;
    words[current]?.classList.remove("speaking");
    passage?.classList.remove("current-passage");
    current = index;
    if (index < 0) return;
    const word = words[index];
    word.classList.add("speaking");
    passage = word.closest("h1, h2, h3, p, th, td, #install-title");
    passage.classList.add("current-passage");
    const active = sections.findLast(item => item.index <= index);
    if (section.value !== active.id) section.value = active.id;
    if (following && !picking) reveal(word);
  }

  function clock(seconds) {
    const minutes = Math.floor(seconds / 60);
    const pad = n => String(n).padStart(2, "0");
    return (minutes >= 60 ? Math.floor(minutes / 60) + ":" + pad(minutes % 60) : minutes) + ":" + pad(seconds % 60);
  }

  function render(ms) {
    const value = Math.floor(ms / 1000);
    if (value !== second || Number(seek.value) !== value) {
      second = value;
      elapsed.textContent = clock(second);
      seek.value = second;
      seek.setAttribute("aria-valuetext", elapsed.textContent + " of 1:14:52");
    }
    if (player.ended || (!ms && player.paused && current < 0)) {
      highlight(-1);
      return;
    }
    let index = wordAt(times, ms);
    // A seek can land in the quiet lead-in before the first included word.
    if (times[index + 1]?.[0] - ms <= 100 && ms >= times[index][1]) index++;
    highlight(index);
  }

  const playing = () => !player.paused && !player.ended;

  function sync(event) {
    if (player.seeking || dragging || settle) return;
    const position = Math.round(player.currentTime * 1000);
    const ms = playing() || event?.type === "seeked" ? includedTime(skips, position) : position;
    if (ms !== position) seekTo(ms / 1000);
    render(ms);
  }

  function paint() {
    sync();
    if (playing() && !document.hidden) frame = requestAnimationFrame(paint);
  }

  function updatePlayback() {
    cancelAnimationFrame(frame);
    play.setAttribute("aria-label", playing() ? "Pause" : "Play");
    paint();
  }

  function move(seconds) {
    clearTimeout(settle);
    settle = undefined;
    const ms = includedTime(skips, Math.round(seconds * 1000));
    seekTo(ms / 1000);
    render(ms);
  }

  function jump(seconds) {
    setPick(false);
    move(seconds);
    setFollow(true);
    playAt();
  }

  main.addEventListener("click", event => {
    if (!plainClick(event) || !getSelection().isCollapsed) return;
    const link = event.target.closest("a");
    if (link && !picking && !link.closest("h2")) return;
    const word = event.target.closest("[data-word]") || link?.querySelector("[data-word]");
    if (!word) return;
    event.preventDefault();
    const index = Number(word.dataset.word);
    const optional = skips.find(item => index >= item.first && index < item.next);
    if (optional) optional.control.checked = true;
    jump(times[index][0] / 1000);
  });

  section.addEventListener("change", () => {
    const target = sections.find(item => item.id === section.value);
    jump(times[target.index][0] / 1000);
  });
  play.addEventListener("click", () => {
    if (playing()) return player.pause();
    setPick(false);
    if (current < 0 || player.ended) jump(0);
    else playAt();
  });
  // Preview the passage while the thumb moves. Commit one media seek on release.
  seek.addEventListener("pointerdown", event => {
    if (event.button !== 0) return;
    clearTimeout(settle);
    dragging = true;
    resume = playing();
    if (resume) player.pause();
  });
  seek.addEventListener("input", () => {
    clearTimeout(settle);
    render(Number(seek.value) * 1000);
    if (!dragging) settle = setTimeout(() => move(Number(seek.value)), 65);
  });
  function finishDrag() {
    if (!dragging && !settle) return;
    dragging = false;
    move(Number(seek.value));
    if (resume) playAt();
    resume = false;
  }
  seek.addEventListener("change", finishDrag);
  addEventListener("pointerup", finishDrag);
  addEventListener("pointercancel", finishDrag);
  addEventListener("blur", finishDrag);
  speed.addEventListener("change", () => {
    player.defaultPlaybackRate = player.playbackRate = Number(speed.value);
  });
  pick.addEventListener("click", () => setPick(!picking));
  addEventListener("keydown", event => { if (event.key === "Escape" && picking) setPick(false); });
  follow.addEventListener("click", () => setFollow(!following));
  addEventListener("scroll", () => {
    if (current >= 0 && following && Math.abs(scrollY - expectedScroll) > 2) setFollow(false);
    expectedScroll = scrollY;
  }, { passive: true });
  document.querySelector('.audio-files a[href^="#"]').addEventListener("click", event => {
    if (!plainClick(event) || current < 0) return;
    event.preventDefault();
    setFollow(true);
  });

  for (const control of new Set(skips.map(item => item.control))) {
    control.addEventListener("change", () => { if (playing()) sync(); });
  }
  // A media-clock cue still fires when the browser suspends animation frames in a background tab.
  if (typeof VTTCue !== "undefined") {
    const boundaries = player.addTextTrack("metadata");
    boundaries.mode = "hidden";
    for (const { from, to } of skips) boundaries.addCue(new VTTCue(from / 1000, to / 1000, "skip"));
    boundaries.addEventListener("cuechange", sync);
  }
  for (const event of ["seeked", "timeupdate"]) player.addEventListener(event, sync);
  for (const event of ["play", "pause", "ended"]) player.addEventListener(event, updatePlayback);
  player.addEventListener("error", () => report("Audio is unavailable. Use the download under Listen to the paper."));
  document.addEventListener("visibilitychange", updatePlayback);

  dock.hidden = false;
  byId("skip-to-player").hidden = false;
  document.querySelectorAll(".word-hint").forEach(hint => { hint.hidden = false; });
  document.documentElement.classList.add("read-along");
  updatePlayback();
  return { jump, report };
}

const reading = typeof almanacTimes !== "undefined" && readAlong(almanacTimes);
player.addEventListener("play", () => { message.textContent = ""; });
for (const jump of document.querySelectorAll("#audio-chapters a")) {
  jump.addEventListener("click", async event => {
    if (!plainClick(event)) return;
    event.preventDefault();
    const seconds = Number(jump.hash.slice("#t=".length));
    if (reading) return reading.jump(seconds);
    player.scrollIntoView({ block: "center" });
    player.focus({ preventScroll: true });
    await playAt(seconds);
  });
}
