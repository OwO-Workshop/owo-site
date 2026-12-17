"""1080p narrated explainer video for "How to Design Multimodal Software with and for Agents".

Run (offline with cached Kokoro weights):
    EXPLAINER_ENGINE_DIR=~/.gemini/config/plugins/owo-harness/skills/explainer-video \
      uv run --offline -p 3.12 --with imageio-ffmpeg --with pillow --with kokoro-onnx \
      python -B multimodal_agentic_software_video.py --preview

    EXPLAINER_ENGINE_DIR=~/.gemini/config/plugins/owo-harness/skills/explainer-video \
      uv run --offline -p 3.12 --with imageio-ffmpeg --with pillow --with kokoro-onnx \
      python -B multimodal_agentic_software_video.py
"""

import os
import sys
from pathlib import Path

sys.dont_write_bytecode = True
ENGINE_DIR = Path(
    os.environ.get(
        "EXPLAINER_ENGINE_DIR",
        str(Path.home() / ".gemini/config/plugins/owo-harness/skills/explainer-video"),
    )
)
sys.path.insert(0, str(ENGINE_DIR))
from engine import (  # noqa: E402
    ACCENT,
    BG,
    CELL,
    INK,
    MAIN,
    MUTE,
    ROW,
    RULE,
    arrow,
    code,
    eo,
    font,
    header,
    mix,
    pill,
    render,
    seg,
    text,
)

OUT = str(Path(__file__).resolve().parent / "multimodal_agentic_software_walkthrough.mp4")

# Restrained semantic accents harmonized with engine.py's dark palette.
GREEN = (128, 214, 162)
AMBER = (242, 196, 118)
RED = (240, 126, 138)

# Written form -> spoken form for TTS only (captions keep written form).
# Ordered longest/most-specific first to prevent partial substring collisions.
SPOKEN = [
    ("PEER_ROLE_CLIENT", "peer role client"),
    ("controlplane.v1", "control plane v one"),
    ("refs/claims/<id>", "refs slash claims slash I D"),
    ("parity-debt.lock", "parity debt dot lock"),
    ("command_policies", "command policies"),
    ("reaction_depth", "reaction depth"),
    ("BrainDraining", "brain draining"),
    ("MINOR_BEHIND", "minor behind"),
    ("display.mode", "display dot mode"),
    ("brain_control", "brain control"),
    ("args_sha256", "args shah two fifty-six"),
    ("OwO Harness", "oh-woah harness"),
    ("OpenStream", "open stream"),
    ("ConfigUndo", "config undo"),
    ("RECONCILING", "reconciling"),
    ("PostgreSQL", "post-gress Q L"),
    ("AGENTS.md", "agents dot M D"),
    ("raw_input", "raw input"),
    ("traceparent", "trace parent"),
    ("at <= 4,200 B", "at four thousand two hundred bytes"),
    ("<= 4,200 B", "four thousand two hundred bytes"),
    (">= 800 B", "eight hundred bytes"),
    ("Okta XAA", "Okta cross-app access"),
    ("RFC 8693", "R F C eighty-six ninety-three"),
    ("AF_UNIX", "A F unix"),
    ("256 KiB", "two hundred fifty-six kibibytes"),
    ("32 KiB", "thirty-two kibibytes"),
    ("4 KiB", "four kibibyte"),
    ("OwO v2", "oh-woah v two"),
    ("Ousterhout", "Ooster-hout"),
    ("Kleppmann", "Klepp-man"),
    ("Liu et al.", "Loo and colleagues"),
    ("Horthy's", "Hor-thee's"),
    ("proto3", "proto three"),
    ("zero-I/O", "zero eye oh"),
    ("unix://", "unix"),
    ("dns://", "D N S"),
    ("gen_ai", "gen A I"),
    ("SQLite", "sequel-lite"),
    ("SemVer", "sem-ver"),
    ("sha256", "shah two fifty-six"),
    ("peercred", "peer cred"),
    ("stdlib", "standard lib"),
    ("75.8%", "seventy-five point eight percent"),
    ("53.8%", "fifty-three point eight percent"),
    ("90.2%", "ninety point two percent"),
    ("19.7%", "nineteen point seven percent"),
    ("4317", "forty-three seventeen"),
    ("owod", "oh-woah-dee"),
    ("OwO", "oh-woah"),
    ("QUIC", "quick"),
    ("SLSA", "salsa"),
    ("WORM", "worm"),
    ("ACID", "acid"),
    ("OTLP", "O T L P"),
    ("OLTP", "O L T P"),
    ("gRPC", "G R P C"),
    ("mTLS", "mutual T L S"),
    ("LLMs", "L L Ms"),
    ("RPCs", "R P Cs"),
    ("SHAs", "shahs"),
    ("NACK", "nack"),
    ("ACK", "ack"),
    ("LLM", "L L M"),
    ("RPC", "R P C"),
    ("MCP", "M C P"),
    ("CLI", "C L I"),
    ("OCI", "O C I"),
    ("CAS", "C A S"),
    ("DAG", "dag"),
    ("TDD", "T D D"),
    ("WAL", "W A L"),
    ("OPA", "O P A"),
    ("SQL", "sequel"),
    ("API", "A P I"),
    ("TLS", "T L S"),
    ("CPU", "C P U"),
    ("URL", "U R L"),
    ("W3C", "W three C"),
    ("I/O", "eye oh"),
    ("npm", "N P M"),
    ("R+1", "R plus one"),
    ("15x", "fifteen X"),
    ("FDs", "F Ds"),
    (" FD ", " F D "),
    ("SHM", "shared memory"),
    ("PRNG", "P R N G"),
    ("PRs", "P Rs"),
    ("DBs", "D Bs"),
    ("DB", "D B"),
    ("rev 41", "revision 41"),
    ("UI", "U I"),
    ("CI", "C I"),
    (" hw ", " hardware "),
]


# ---------- clean local drawing helpers (safe frame: x 110..1810, y 230..900) ----------

def scene_header(c, eyebrow, title):
    header(c, eyebrow, title)
    c.d.line([(110, 204), (1810, 204)], fill=RULE, width=2)


def panel(d, x, y, w, h, title=None, border=RULE, fill=ROW, title_color=INK, alpha=1.0, radius=12):
    if alpha <= 0:
        return
    d.rounded_rectangle(
        [x, y, x + w, y + h],
        radius,
        fill=mix(fill, BG, alpha),
        outline=mix(border, BG, alpha),
        width=2,
    )
    if title:
        text(d, (x + 22, y + 16), title, 28, title_color, alpha)


def card(d, x, y, w, h, title, lines=(), border=RULE, fill=CELL, title_color=INK, line_color=MUTE, alpha=1.0, mono=True):
    if alpha <= 0:
        return
    d.rounded_rectangle(
        [x, y, x + w, y + h],
        10,
        fill=mix(fill, BG, alpha),
        outline=mix(border, BG, alpha),
        width=2,
    )
    if lines:
        text(d, (x + 18, y + 14), title, 26, title_color, alpha)
        kind = "mono" if mono else "sans"
        for i, line in enumerate(lines):
            text(d, (x + 18, y + 50 + i * 32), line, 24, line_color, alpha, kind=kind)
    else:
        text(d, (x + w / 2, y + h / 2), title, 26, title_color, alpha, anchor="mm")


def active_border(c, beat, color=MAIN):
    return color if c.beat() == beat else RULE


def hbar(d, x, y, label, pct, val_text, color, progress, label_w=270, track_w=340):
    if progress <= 0:
        return
    text(d, (x, y + 9), label, 24, INK, progress, kind="mono")
    tx = x + label_w
    d.rounded_rectangle([tx, y + 4, tx + track_w, y + 42], 6, fill=mix(CELL, BG, progress))
    bw = max(6, track_w * (pct / 100.0) * progress)
    d.rounded_rectangle([tx, y + 4, tx + bw, y + 42], 6, fill=mix(color, BG, progress))
    text(d, (tx + track_w + 18, y + 9), val_text, 24, color, progress, kind="mono")


def badge_row(d, x, y, items, alpha=1.0, gap=14, pad=16):
    cx = x
    for label, fill_c, fg_c in items:
        tw = d.textlength(label, font=font("mono", 24))
        pw, ph = tw + pad * 2, 42
        if alpha > 0:
            d.rounded_rectangle([cx, y, cx + pw, y + ph], ph // 2, fill=mix(fill_c, BG, alpha))
            text(d, (cx + pw / 2, y + ph / 2), label, 24, fg_c, alpha, kind="mono", anchor="mm")
        cx += pw + gap


# ---------- Scene 1: One Architecture: With and For Agents ----------

def draw_scene_1(c):
    scene_header(c, "01 / THESIS", "One architecture: with and for agents")
    d = c.d

    # Beat 0: Code is cheap lead
    a0 = c.at(0)
    panel(d, 110, 232, 580, 108, "Code is cheap.", border=active_border(c, 0, MAIN), fill=CELL, title_color=MAIN, alpha=a0)
    text(d, (132, 290), "5 scarce resources now govern delivery:", 24, INK, a0)

    # Beat 1: 5 scarce resources
    a1 = c.at(1)
    resources = [
        ("01", "Attention budget", "Finite LLM context before rot"),
        ("02", "Explicit invariants", "Machine-checkable contracts"),
        ("03", "Deterministic backpressure", "Types, hooks, tests, sims"),
        ("04", "Trust boundaries", "Policy outside the LLM loop"),
        ("05", "Modular clarity", "Small enough to replace safely"),
    ]
    for i, (num, title, sub) in enumerate(resources):
        ra = eo(seg(c.t, c.bt[1] + i * 0.14, c.bt[1] + i * 0.14 + 0.35)) if len(c.bt) > 1 else a1
        ry = 358 + i * 106
        panel(d, 110, ry, 580, 94, border=active_border(c, 1, ACCENT), fill=ROW, alpha=ra, radius=10)
        pill(d, 126, ry + 26, num, fill=MAIN if i == 0 else CELL, color=BG if i == 0 else ACCENT, alpha=ra)
        text(d, (206, ry + 14), title, 26, INK, ra)
        text(d, (206, ry + 50), sub, 24, MUTE, ra)

    # Right side: Unified Convergence Model
    text(d, (730, 234), "UNIFIED CONVERGENCE MODEL", 24, ACCENT, c.at(2), kind="mono")

    # Beat 2: Surfaces -> Brain
    a2 = c.at(2)
    surfaces = [
        ("UI", "Visual state"),
        ("CLI", "JSON + exit"),
        ("MCP", "Curated tools"),
        ("Automation", "Jobs & hooks"),
    ]
    for i, (sname, ssub) in enumerate(surfaces):
        sy = 278 + i * 116
        card(d, 730, sy, 245, 100, sname, [ssub], border=active_border(c, 2, ACCENT), fill=CELL, title_color=ACCENT, alpha=a2, mono=False)
        arrow(d, 978, sy + 50, 1078, 495 + (i - 1.5) * 44, color=ACCENT, width=3, alpha=a2)

    text(d, (730, 748), "PEER_ROLE_CLIENT", 24, MUTE, a2, kind="mono")

    # Central Brain box
    panel(d, 1085, 318, 340, 388, border=MAIN if c.beat() >= 2 else RULE, fill=CELL, alpha=a2)
    text(d, (1255, 354), "The Brain", 34, MAIN, a2, anchor="mm")
    text(d, (1255, 392), "controlplane.v1 gRPC", 24, ACCENT, a2, kind="mono", anchor="mm")
    d.line([(1110, 418), (1400, 418)], fill=mix(RULE, BG, a2), width=2)
    brain_items = [
        "• Schema validation",
        "• Policy (OPA / Cedar)",
        "• Optimistic CAS",
        "• Live config push",
        "• Dual-principal audit",
    ]
    for i, item in enumerate(brain_items):
        text(d, (1112, 438 + i * 48), item, 24, INK, a2)

    # Beat 3: Brain -> Deep Microsystems + Guarantee banner
    a3 = c.at(3)
    svcs = [
        ("Service A", ["Contract + Core", "svc_a private DB"]),
        ("Service B", ["Contract + Core", "svc_b private DB"]),
        ("Service C", ["Contract + Core", "svc_c private DB"]),
    ]
    for i, (name, lines) in enumerate(svcs):
        sy = 292 + i * 150
        arrow(d, 1428, 470 + (i - 1) * 55, 1520, sy + 64, color=MAIN, width=3, alpha=a3)
        card(d, 1526, sy, 284, 128, name, lines, border=active_border(c, 3, GREEN), fill=CELL, title_color=GREEN, alpha=a3, mono=False)
    text(d, (1526, 748), "PEER_ROLE_SERVICE", 24, MUTE, a3, kind="mono")

    panel(d, 730, 798, 1080, 84, border=GREEN, fill=ROW, alpha=a3)
    text(
        d,
        (1270, 840),
        "Zero privileged bypasses  |  Identical wire: Profile 1 laptop to Profile 3 fleet",
        24,
        INK,
        a3,
        anchor="mm",
    )


# ---------- Scene 2: Smart Zone vs. Dumb Zone: Driver & Workers ----------

def draw_scene_2(c):
    scene_header(c, "02 / CONTEXT HYGIENE", "Smart Zone vs. Dumb Zone")
    d = c.d

    # Beat 0: Context Rot horizontal bar chart
    a0 = c.at(0)
    panel(d, 110, 232, 850, 350, "Empirical Context Rot Benchmarks", border=active_border(c, 0, MAIN), fill=ROW, title_color=INK, alpha=a0)
    bar_rows = [
        ("Liu Pos 1 (20-doc)", 75.8, "75.8%", GREEN),
        ("Liu Pos 10 (mid)", 53.8, "53.8%", RED),
        ("Horthy Smart Zone", 40.0, "<=40%", MAIN),
        ("Chroma Rot Models", 100.0, "18/18", AMBER),
    ]
    for i, (lbl, pct, vt, col) in enumerate(bar_rows):
        p = eo(seg(c.t, c.bt[0] + i * 0.22, c.bt[0] + i * 0.22 + 0.55)) if c.bt else a0
        hbar(d, 134, 294 + i * 60, lbl, pct, vt, col, p, label_w=280, track_w=410)
    text(d, (134, 540), "Mid-context drops below 56.1% zero-doc baseline.", 24, MUTE, a0)

    # Beat 1: Context Diet CI Gate
    a1 = c.at(1)
    panel(d, 110, 606, 850, 280, "Context Diet (Hard CI Caps)", border=active_border(c, 1, ACCENT), fill=ROW, title_color=ACCENT, alpha=a1)
    diet = [
        ("AGENTS.md <= 4,200 B", "starter skeleton: 2,657 B", GREEN),
        ("Catalog <= 1,200 B", "SubagentStart strips >= 800 B", ACCENT),
        ("Zero-token hooks (<10 ms)", "secret-guard + vcs-guard", MAIN),
        ("1-line green CI", "PASS: 412 tests in 1.8s", MUTE),
    ]
    for i, (k, v, col) in enumerate(diet):
        ly = 664 + i * 52
        text(d, (134, ly), k, 24, col, a1, kind="mono")
        text(d, (520, ly), v, 24, INK, a1)

    # Beat 2: Driver card
    a2 = c.at(2)
    panel(d, 995, 232, 815, 210, "Driver (Main Session)", border=active_border(c, 2, MAIN), fill=CELL, title_color=MAIN, alpha=a2)
    pill(d, 1618, 246, "SMART ZONE", fill=MAIN, color=BG, alpha=a2)
    driver_lines = [
        ("• Grills scope, cuts vertical DAG tickets, merges PRs", INK),
        ("• Keeps only plans, ticket states, and brief summaries", INK),
        ("• FORBIDDEN: never writes production code inline", RED),
    ]
    for i, (line, col) in enumerate(driver_lines):
        text(d, (1018, 294 + i * 44), line, 24, col, a2)

    # Beat 3: Fresh Workers + Anthropic 90.2% callout
    a3 = c.at(3)
    text(d, (1402, 464), "Fresh context + Worker Dispatch Brief", 24, ACCENT, a3, kind="mono", anchor="mm")
    for ax in (1125, 1402, 1680):
        arrow(d, ax, 486, ax, 528, color=ACCENT, width=3, alpha=a3)

    workers = [
        ("Worker #142", ["Fresh context", "owned_paths", "TDD + proof"]),
        ("Worker #143", ["Fresh context", "Disjoint slice", "Isolated WT"]),
        ("Reviewers", ["4 parallel", "review lenses", "Standard PR"]),
    ]
    for i, (wt, wl) in enumerate(workers):
        wx = 995 + i * 278
        card(d, wx, 534, 258, 190, wt, wl, border=active_border(c, 3, GREEN), fill=CELL, title_color=GREEN, alpha=a3, mono=False)

    panel(d, 995, 748, 815, 138, "Multi-Agent Split Trade-Off (Anthropic)", border=AMBER, fill=ROW, title_color=AMBER, alpha=a3)
    text(d, (1018, 804), "Opus 4 Lead + Sonnet 4 Workers: +90.2% accuracy", 24, GREEN, a3)
    text(d, (1018, 842), "Cost: ~15x chat vs ~4x solo (split only independent work)", 24, MUTE, a3)


# ---------- Scene 3: Scoped Ticketing, DAG Waves & Daily Audits ----------

def draw_scene_3(c):
    scene_header(c, "03 / ENGINEERING HARNESS", "Scoped tickets, DAG waves, daily audits")
    d = c.d

    # Beat 0 + 1: Top 4-stage pipeline
    a0, a1 = c.at(0), c.at(1)
    stages = [
        ("1. Grill & Slice", ["Human shapes scope", "Vertical tracer slice", "No horizontal layers"], a0, active_border(c, 0, MAIN), MAIN),
        ("2. Git Ref CAS", ["refs/claims/<id>", "60m TTL + epoch", "Human claims fixed"], a1, active_border(c, 1, ACCENT), ACCENT),
        ("3. Worktree + DAG", ["Isolated FS/DB/UDS", "13-step TDD runbook", "Continuous DAG refill"], a1, active_border(c, 1, ACCENT), ACCENT),
        ("4. Merge Train", ["Queue / serial Driver", "Merge != Deploy", "Proof Artifact check"], a1, active_border(c, 1, GREEN), GREEN),
    ]
    for i, (st, sl, sa, sb, tc) in enumerate(stages):
        sx = 110 + i * 435
        card(d, sx, 234, 395, 186, st, sl, border=sb, fill=CELL, title_color=tc, alpha=sa, mono=False)
        if i < 3:
            arrow(d, sx + 398, 327, sx + 432, 327, color=ACCENT, width=3, alpha=a1)

    # Beat 2: 4 Rotating Daily Audits + Ratchet Queue + Quality Gate
    a2 = c.at(2)
    panel(d, 110, 444, 830, 442, "4 Daily Audits, Ratchet Queue & Quality Gate", border=active_border(c, 2, MAIN), fill=ROW, title_color=MAIN, alpha=a2)
    audits = [
        ("1. Clean-Slate", "Zero PRs + ratchets"),
        ("2. Deepening", "Fix leaky seams"),
        ("3. Minimalism", "Prune dead code"),
        ("4. Agent Fuzz", "3 hunters vs INV"),
    ]
    for i, (atitle, asub) in enumerate(audits):
        ax = 132 + (i % 2) * 402
        ay = 502 + (i // 2) * 102
        card(d, ax, ay, 384, 88, atitle, [asub], border=RULE, fill=CELL, title_color=ACCENT, alpha=a2, mono=False)

    panel(d, 132, 714, 786, 154, border=AMBER, fill=CELL, alpha=a2, radius=10)
    text(d, (152, 730), "Ratchet Queue: Rung 1 Types -> Rung 2 Lints -> Rung 3 Tests", 24, GREEN, a2)
    text(d, (152, 772), "Throughput Quality Gate pauses feature dispatch if:", 24, AMBER, a2)
    text(d, (152, 814), "30d reverts > 10%  |  >= 2 in 7d  |  >= 3 repeats", 24, INK, a2, kind="mono")

    # Beat 3: 5 Verification Tiers
    a3 = c.at(3)
    panel(d, 968, 444, 842, 442, "5 Verification Tiers (Backpressure)", border=active_border(c, 3, GREEN), fill=ROW, title_color=GREEN, alpha=a3)
    tiers = [
        ("T1", "Unit + PBT", "In-memory; shrinks bound & parser bugs", GREEN),
        ("T2", "Integration", "Real wire/DB; replays Tier 3 for drift", ACCENT),
        ("T3", "Sim (DST)", "1 PRNG seed; compile-time excluded", MAIN),
        ("T4", "Agent Fuzz", "Unscripted hunters attack Invariants", AMBER),
        ("T5", "Parity CI", "UI = CLI = MCP + 1-dup red check", GREEN),
    ]
    for i, (tid, tname, tdesc, col) in enumerate(tiers):
        ty = 506 + i * 74
        panel(d, 990, ty, 798, 64, border=RULE, fill=CELL, alpha=a3, radius=8)
        pill(d, 1002, ty + 11, tid, fill=col, color=BG, alpha=a3)
        text(d, (1082, ty + 18), tname, 24, INK, a3, kind="mono")
        text(d, (1278, ty + 18), tdesc, 24, MUTE, a3)


# ---------- Scene 4: Five-Stage Testing Methodology ----------

def draw_scene_testing(c):
    scene_header(c, "04 / FIVE-STAGE TESTING", "Review proof, not code: five-stage testing")
    d = c.d

    stages = [
        (
            "STAGE 1",
            "In-File Unit + Property Tests",
            "Co-located inside the source file + shrunk property-based checks",
            "Agents read implementation + contract tests in 1 Smart-Zone pass",
            GREEN,
            0,
        ),
        (
            "STAGE 2",
            "Integration + Sim-Drift",
            "Shippable build against real wire, DB, and auth dependencies",
            "Replays Stage 3 sim transcripts vs reality to catch stale mocks",
            ACCENT,
            1,
        ),
        (
            "STAGE 3",
            "Deterministic Simulation (DST)",
            "1 PRNG seed drives faults + virtual time -> calm -> ## Invariants",
            "Transport-seam sim adapters compiled OUT of production builds",
            MAIN,
            1,
        ),
        (
            "STAGE 4",
            "Agent Fuzzing",
            "Unscripted hunter agents attack JSON entry points vs ## Invariants",
            "Crashes & invariant breaks = findings; typed errors = pass",
            AMBER,
            2,
        ),
        (
            "STAGE 5",
            "Control Plane Parity",
            "Replays every UI, CLI, and MCP intent through Brain on isolated fixtures",
            "parity-debt.lock shrinks only + inject 1 duplicate -> CI fails red",
            GREEN,
            3,
        ),
    ]

    for i, (tag, title, line1, line2, col, beat_idx) in enumerate(stages):
        a = c.at(beat_idx)
        sy = 232 + i * 134
        bcol = col if c.beat() == beat_idx else RULE
        panel(d, 110, sy, 1425, 118, border=bcol, fill=ROW, alpha=a, radius=10)
        pill(d, 128, sy + 16, tag, fill=col, color=BG, alpha=a)
        text(d, (292, sy + 20), title, 28, col, a)
        text(d, (292, sy + 56), line1, 24, INK, a)
        text(d, (292, sy + 86), line2, 24, MUTE, a, kind="mono")

    # Right rail: Review Proof mantra (Beat 0), Codify-down feedback loop (Beat 2), Parity badge (Beat 3)
    a0, a2, a3 = c.at(0), c.at(2), c.at(3)
    card(d, 1560, 232, 250, 118, "Proof, Not Diffs", ["Executable CI", "lowest-stage lock"], border=GREEN if c.beat() in (0, 2) else RULE, fill=CELL, title_color=GREEN, alpha=a0, mono=False)

    if a2 > 0:
        acol = mix(AMBER, BG, a2)
        # Connector from Stage 4 right edge into Codify Down card
        d.line([(1537, 693), (1685, 693), (1685, 622)], fill=acol, width=3)
        card(d, 1560, 434, 250, 184, "Codify Down", ["Fuzz findings", "drop into permanent", "Stage 1-3 tests"], border=AMBER if c.beat() == 2 else RULE, fill=CELL, title_color=AMBER, alpha=a2, mono=False)
        arrow(d, 1685, 430, 1685, 354, color=AMBER, width=3, alpha=a2)

    card(d, 1560, 768, 250, 118, "14 Scenarios", ["UI = CLI = MCP", "0 dup effects"], border=GREEN if c.beat() == 3 else RULE, fill=CELL, title_color=GREEN, alpha=a3, mono=False)


# ---------- Scene 5: Supply Chain: Hand-Roll Small, Pin Everything ----------

def draw_scene_4(c):
    scene_header(c, "05 / SUPPLY CHAIN", "Hand-roll small, pin everything")
    d = c.d

    # Beat 0: 3 empirical supply-chain risk cards
    a0 = c.at(0)
    stats = [
        ("~79-80 Transitive Deps", "Avg npm pkg (~39 maintainers, USENIX '19)", AMBER),
        ("19.7% Hallucinated Pkgs", "16 LLMs, 576k samples: slopsquatting", RED),
        (">1.23M Malicious Pkgs", "Sonatype since 2019 | xz, tj-actions", MAIN),
    ]
    for i, (st, sub, col) in enumerate(stats):
        sx = 110 + i * 576
        card(d, sx, 232, 548, 114, st, [sub], border=col if c.beat() == 0 else RULE, fill=CELL, title_color=col, alpha=a0, mono=False)

    # Beat 1: Hand-Roll vs 5 Never-Hand-Roll boundaries
    a1 = c.at(1)
    panel(d, 110, 368, 825, 286, "Own Small & Native First", border=GREEN if c.beat() == 1 else RULE, fill=ROW, title_color=GREEN, alpha=a1)
    own_lines = [
        "1. Stdlib / host OS APIs first (0 external deps)",
        "2. Hand-roll pure helpers <= 250 LOC + Tier 1 PBT",
        "3. PreToolUse hook blocks live npm / pip installs",
        "4. 4-Question Vetting Gate + max_overrides cap",
        "5. Confine raw SQL, exec, clock in 1 audited wrapper",
    ]
    for i, line in enumerate(own_lines):
        text(d, (134, 426 + i * 44), line, 24, INK, a1)

    panel(d, 965, 368, 845, 286, "5 Never-Hand-Roll Boundaries (Human Gate)", border=RED if c.beat() == 1 else RULE, fill=ROW, title_color=RED, alpha=a1)
    nhr_lines = [
        "1. Cryptography (AEAD, Argon2, signatures)",
        "2. Transport security (TLS, X.509 validation)",
        "3. Identity state machines (OAuth 2.1, OIDC, JWT)",
        "4. Durable storage & consensus (ACID DBs, Raft)",
        "5. Untrusted parsers (HTML/SVG, codecs, PDF, tar)",
    ]
    for i, line in enumerate(nhr_lines):
        text(d, (988, 426 + i * 44), line, 24, INK, a1)

    # Beat 2: Strict Pinning Matrix pill bar
    a2 = c.at(2)
    panel(d, 110, 672, 1700, 62, border=active_border(c, 2, ACCENT), fill=ROW, alpha=a2, radius=10)
    text(d, (132, 690), "EXACT PINS:", 24, ACCENT, a2, kind="mono")
    badge_row(
        d,
        312,
        682,
        [
            ("=1.2.3 lockfile", CELL, INK),
            ("Frozen --locked", CELL, INK),
            ("40-char Git SHAs", MAIN, BG),
            ("@sha256: OCI", ACCENT, BG),
            ("3-7d cooldown", CELL, AMBER),
            ("CODEOWNERS", CELL, GREEN),
        ],
        alpha=a2,
        gap=16,
    )

    # Beat 3: Three-Zone Privilege Separation
    a3 = c.at(3)
    zones = [
        ("Zone 2: Fetch (Ephemeral)", ["Pinned registries only", "Zero secrets or host access"], AMBER),
        ("Zone 3: Verify (Offline)", ["Zero network access", "SHA-256 + SLSA / Sigstore"], ACCENT),
        ("Zone 1: Run (Core Runtime)", ["Zero registry egress", "Strictly verified artifacts"], GREEN),
    ]
    for i, (zt, zl, col) in enumerate(zones):
        zx = 110 + i * 586
        card(d, zx, 754, 528, 132, zt, zl, border=col if c.beat() == 3 else RULE, fill=CELL, title_color=col, alpha=a3, mono=False)
        if i < 2:
            arrow(d, zx + 532, 820, zx + 582, 820, color=col, width=4, alpha=a3)


# ---------- Scene 5: Replaceable Microsystems Behind Contracts ----------

def draw_scene_5(c):
    scene_header(c, "06 / MODULAR ARCHITECTURE", "Replaceable microsystems behind contracts")
    d = c.d

    # Beat 0: Goldilocks sizing + Prime Video warning
    a0 = c.at(0)
    panel(d, 110, 232, 790, 266, "Deep Modules & Smart-Zone Sizing", border=active_border(c, 0, MAIN), fill=ROW, title_color=MAIN, alpha=a0)
    sizing = [
        ("• Ousterhout deep modules: narrow contract, rich core", INK),
        ("• Goldilocks band: 1,000 to 5,000 LOC per unit", GREEN),
        ("• Modular monolith default (extract later = 2-way door)", ACCENT),
        ("• Prime Video cut infra cost >90% reversing split", AMBER),
        ("• N=100 fan-out at p99 => 63.4% tail outlier rate", MUTE),
    ]
    for i, (line, col) in enumerate(sizing):
        text(d, (132, 288 + i * 40), line, 24, col, a0)

    # Beat 1: Standard Unit Folder
    a1 = c.at(1)
    unit_lines = [
        "units/billing-ledger/",
        "  README.md     # ## Seams + ## Invariants",
        "  contract/     # Protobuf/JSON + CDC suites",
        "  core/         # Pure logic (CI zero-I/O)",
        "  adapters/     # Real + build-time sim seams",
        "  tests/        # Tier 1 PBT, Tier 2, Tier 3",
        "  Containerfile # @sha256:, non-root, RO fs",
    ]
    if a1 > 0:
        code(d, 110, 520, unit_lines, hl=(2, 3) if c.beat() == 1 else (), size=24, alpha=a1)
        text(d, (110, 846), "CI unit-graph fails red on sibling imports or cycles", 24, ACCENT, a1, kind="mono")

    # Beat 2: 4 Extraction Drivers + CDC
    a2 = c.at(2)
    panel(d, 935, 232, 875, 180, "Extract to OCI Container Only When Earned", border=active_border(c, 2, ACCENT), fill=ROW, title_color=ACCENT, alpha=a2)
    drivers = [
        ("1. Distinct hardware / scale", 958, 292),
        ("2. Trust or fault isolation", 1388, 292),
        ("3. Polyglot speed rewrite", 958, 344),
        ("4. Independent team cadence", 1388, 344),
    ]
    for txt, dx, dy in drivers:
        panel(d, dx, dy, 405, 42, border=RULE, fill=CELL, alpha=a2, radius=8)
        text(d, (dx + 16, dy + 8), txt, 24, INK, a2)

    # Beat 3: 6-Step Replaceability Loop
    a3 = c.at(3)
    panel(d, 935, 434, 875, 452, "6-Step AI-Era Replaceability Protocol", border=active_border(c, 3, GREEN), fill=ROW, title_color=GREEN, alpha=a3)
    top_steps = [
        ("1. Freeze", ["CDC + sims", "Invariants"]),
        ("2. Baselines", ["p50 / p99", "Golden I/O"]),
        ("3. Clean-Room", ["Spec only", "No old debt"]),
    ]
    bot_steps = [
        ("6. Delete Old", ["Zero shims", "Clean exit"]),
        ("5. Canary", ["Shadow read", "Watch p99"]),
        ("4. Verify OCI", ["CDC + sims", "Tier 4 fuzz"]),
    ]
    xs = [958, 1252, 1546]
    cw = 242
    for i, (st, sl) in enumerate(top_steps):
        card(d, xs[i], 498, cw, 134, st, sl, border=ACCENT, fill=CELL, title_color=ACCENT, alpha=a3, mono=False)
        if i < 2:
            arrow(d, xs[i] + cw + 6, 565, xs[i + 1] - 6, 565, color=MAIN, width=3, alpha=a3)
    # Turn down from Step 3 to Step 4
    arrow(d, xs[2] + cw // 2, 636, xs[2] + cw // 2, 704, color=MAIN, width=3, alpha=a3)
    for i, (st, sl) in enumerate(bot_steps):
        col = GREEN if i == 0 else MAIN
        card(d, xs[i], 710, cw, 134, st, sl, border=col, fill=CELL, title_color=col, alpha=a3, mono=False)
        if i < 2:
            # Right-to-left arrows: 4 -> 5 -> 6
            arrow(d, xs[i + 1] - 6, 777, xs[i] + cw + 6, 777, color=GREEN if i == 0 else MAIN, width=3, alpha=a3)


# ---------- Scene 6: The Control Plane: Brain & Nerves ----------

def draw_scene_6(c):
    scene_header(c, "07 / CONTROL PLANE", "The Control Plane: Brain and Nerves")
    d = c.d

    # Beat 0: Frozen 5-Primitive Microkernel
    a0 = c.at(0)
    panel(d, 110, 232, 850, 336, "Frozen 5-Primitive Microkernel (16 RPCs)", border=active_border(c, 0, MAIN), fill=ROW, title_color=MAIN, alpha=a0)
    prims = [
        ("1. service.*   (6)", "Session, Discover, Invoke, Lifecycle"),
        ("2. config.*    (4)", "Get, Set, Undo, Convergence"),
        ("3. state.*     (3)", "PublishState, WatchState, Lease"),
        ("4. log.*       (2)", "QueryLogs, QueryAudit (+ OTLP)"),
        ("5. stream.open (1)", "Out-of-band binary brokering"),
    ]
    for i, (pverb, pdesc) in enumerate(prims):
        py = 290 + i * 44
        text(d, (132, py), pverb, 24, ACCENT if i < 4 else GREEN, a0, kind="mono")
        text(d, (416, py), pdesc, 24, INK, a0)
    text(d, (132, 522), "6th verb fails closed | New verbs need 3-Gate Test", 24, AMBER, a0)

    # Beat 1: Bidirectional gRPC Nerves
    a1 = c.at(1)
    panel(d, 110, 592, 850, 294, "The Nerves: One Bidirectional gRPC Contract", border=active_border(c, 1, ACCENT), fill=ROW, title_color=ACCENT, alpha=a1)
    nerve_lines = [
        ("Local:   unix:///run/controlplane/brain.sock (0600)", GREEN, "mono"),
        ("Remote:  dns:///brain.internal:7443 (HTTP/2 + mTLS)", ACCENT, "mono"),
        ("Bounds:  <= 256 KiB frames | MAX_INFLIGHT = 32", INK, "mono"),
        ("Breaker: 5 faults / 10s -> 30s OPEN -> HALF_OPEN", AMBER, "sans"),
        ("State:   STOPPED -> STARTING -> READY -> DRAINING", MUTE, "mono"),
    ]
    for i, (line, col, kind) in enumerate(nerve_lines):
        text(d, (132, 650 + i * 44), line, 24, col, a1, kind=kind)

    # Beat 2: 8 Server-Derived Loop Guardrails
    a2 = c.at(2)
    panel(d, 990, 232, 820, 336, "8 Server-Derived Loop Guardrails", border=active_border(c, 2, MAIN), fill=ROW, title_color=MAIN, alpha=a2)
    text(d, (1014, 286), "4 Synchronous (server call_stack):", 24, ACCENT, a2)
    text(d, (1014, 322), "1. Self-call block   2. Cycle block (A->B->A)", 24, INK, a2, kind="mono")
    text(d, (1014, 358), "3. Max depth < 8     4. Bridge hop_count <= 1", 24, INK, a2, kind="mono")
    d.line([(1014, 400), (1786, 400)], fill=mix(RULE, BG, a2), width=2)
    text(d, (1014, 412), "4 Reactive (WatchState read-only):", 24, MAIN, a2)
    text(d, (1014, 448), "5. Obs != Control    6. origin_client_id echo skip", 24, INK, a2, kind="mono")
    text(d, (1014, 484), "7. Nil wildcard miss 8. reaction_depth == 0 cap", 24, INK, a2, kind="mono")
    text(d, (1014, 522), "Client call_stack stripped unless PEER_ROLE_BRIDGE", 24, MUTE, a2)

    # Beat 3: Out-of-Band Data Plane & Static Stability
    a3 = c.at(3)
    panel(d, 990, 592, 820, 294, "Out-of-Band Data Plane & Static Stability", border=active_border(c, 3, GREEN), fill=ROW, title_color=GREEN, alpha=a3)
    card(d, 1014, 672, 146, 62, "Surface", border=ACCENT, fill=CELL, title_color=ACCENT, alpha=a3)
    card(d, 1327, 672, 146, 62, "Brain", border=MAIN, fill=CELL, title_color=MAIN, alpha=a3)
    card(d, 1640, 672, 146, 62, "Service", border=GREEN, fill=CELL, title_color=GREEN, alpha=a3)
    arrow(d, 1164, 703, 1322, 703, color=MAIN, width=3, alpha=a3)
    arrow(d, 1477, 703, 1635, 703, color=MAIN, width=3, alpha=a3)
    text(d, (1243, 668), "OpenStream", 24, MUTE, a3, kind="mono", anchor="mb")
    text(d, (1556, 668), "30s ticket", 24, MUTE, a3, kind="mono", anchor="mb")

    # Direct bypass data-plane line underneath
    if a3 > 0:
        gcol = mix(GREEN, BG, a3)
        d.line([(1087, 738), (1087, 782), (1713, 782), (1713, 738)], fill=gcol, width=4)
        # Double-ended arrowheads pointing up into Surface and Service
        d.polygon([(1087, 736), (1078, 752), (1096, 752)], fill=gcol)
        d.polygon([(1713, 736), (1704, 752), (1722, 752)], fill=gcol)
        text(d, (1400, 804), "Direct SCM_RIGHTS FD / SHM / mTLS QUIC (0% Brain bytes)", 24, GREEN, a3, kind="mono", anchor="mm")
        text(d, (1400, 848), "Brain CPU <1% at 100 MB/s | LKG survives Brain restarts", 24, INK, a3, anchor="mm")


# ---------- Scene 7: Unified DB Family & Multimodal Parity ----------

def draw_scene_7(c):
    scene_header(c, "08 / STATE & PARITY", "Unified DB family and multimodal parity")
    d = c.d

    # Beat 0: Physical Isolation & DB Family Split
    a0 = c.at(0)
    panel(d, 110, 232, 835, 300, "Physical Isolation & Honest DB Split", border=active_border(c, 0, MAIN), fill=ROW, title_color=MAIN, alpha=a0)
    dbs = [
        ("brain_control", ["Brain-only ROLE", "Config + Policy"], MAIN),
        ("svc_<name>", ["Private per-Svc", "Zero cross-SQL"], GREEN),
        ("brain_telemetry", ["Isolated OTLP", "WORM audit"], ACCENT),
    ]
    for i, (dt, dl, col) in enumerate(dbs):
        card(d, 132 + i * 268, 290, 254, 108, dt, dl, border=col, fill=CELL, title_color=col, alpha=a0, mono=False)
    text(d, (132, 416), "Profile 1: SQLite WAL (control.db + 64 MiB log ring)", 24, INK, a0)
    text(d, (132, 452), "Profile 2: PostgreSQL (ACID CAS + LISTEN/NOTIFY)", 24, ACCENT, a0)
    text(d, (132, 488), "Profile 3: HA Postgres OLTP + ClickHouse Telemetry", 24, MUTE, a0)

    # Beat 1: Live Config Convergence
    a1 = c.at(1)
    panel(d, 110, 554, 835, 332, "Live Config Convergence (Two-Phase ACK/NACK)", border=active_border(c, 1, ACCENT), fill=ROW, title_color=ACCENT, alpha=a1)
    conv = [
        ("1. Idempotency checked BEFORE expected_rev CAS", ACCENT),
        ("2. Schema validated; plaintext secrets fail closed", INK),
        ("3. Single ACID commit (SAVED) -> post-commit push", INK),
        ("4. Service stages: ACK (APPLIED) or NACK (keep LKG)", GREEN),
        ("5. ConfigUndo writes monotonic R+1 (Kleppmann fence)", MAIN),
    ]
    for i, (line, col) in enumerate(conv):
        text(d, (132, 612 + i * 52), line, 24, col, a1)

    # Beat 2: Thin PEER_ROLE_CLIENT Surfaces + Zero Fallback
    a2 = c.at(2)
    panel(d, 975, 232, 835, 318, "Thin PEER_ROLE_CLIENT (Zero Fallback)", border=active_border(c, 2, MAIN), fill=ROW, title_color=MAIN, alpha=a2)
    badge_row(
        d,
        998,
        292,
        [
            ("UI", CELL, ACCENT),
            ("CLI", CELL, ACCENT),
            ("MCP", CELL, ACCENT),
            ("Auto", CELL, ACCENT),
            ("0 DB Drivers", RED, BG),
        ],
        alpha=a2,
        gap=14,
    )
    text(d, (998, 354), "Bijective MCP (<=64 ch): acme_billing__method", 24, INK, a2, kind="mono")
    text(d, (998, 392), "MCP summaries <= 160 chars (stops catalog rot)", 24, MUTE, a2)
    panel(d, 998, 434, 790, 94, border=AMBER, fill=CELL, alpha=a2, radius=8)
    text(d, (1016, 448), "IN_FLIGHT -> timeout -> RECONCILING (GetOperation)", 24, AMBER, a2, kind="mono")
    text(d, (1016, 486), "Never replay mutations locally on ambiguous timeouts", 24, INK, a2)

    # Beat 3: Tier 5 Control Parity CI
    a3 = c.at(3)
    panel(d, 975, 572, 835, 314, "Tier 5 Control Parity Verification in CI", border=active_border(c, 3, GREEN), fill=ROW, title_color=GREEN, alpha=a3)
    text(d, (998, 630), "14 isolated scenarios replayed across UI, CLI, and MCP", 24, INK, a3)
    badge_row(
        d,
        998,
        674,
        [
            ("verified", GREEN, BG),
            ("declared-only", CELL, AMBER),
            ("missing", RED, BG),
            ("blocked", CELL, MUTE),
            ("non-action", CELL, MUTE),
        ],
        alpha=a3,
        gap=8,
        pad=10,
    )
    text(d, (998, 736), "parity-debt.lock: SHA-256 baseline (debt only shrinks)", 24, ACCENT, a3, kind="mono")
    panel(d, 998, 784, 790, 82, border=RED, fill=CELL, alpha=a3, radius=8)
    text(d, (1016, 796), "Anti-false-green meta-check:", 24, RED, a3)
    text(d, (1016, 828), "Inject 1 duplicate effect -> CI MUST FAIL RED", 24, INK, a3, kind="mono")


# ---------- Scene 8: Governance, Non-Halting Versioning & Telemetry ----------

def draw_scene_8(c):
    scene_header(c, "09 / GOVERNANCE & TELEMETRY", "Governance, live skew, unified telemetry")
    d = c.d

    # Beat 0: Dual-Principal Identity
    a0 = c.at(0)
    panel(d, 110, 232, 835, 224, "Dual-Principal Identity (Outside LLM Loop)", border=active_border(c, 0, MAIN), fill=ROW, title_color=MAIN, alpha=a0)
    text(d, (132, 290), "sub (Human) + act (Agent) + aud (RFC 8707 binding)", 24, ACCENT, a0, kind="mono")
    text(d, (132, 334), "Profile 1: OS peercred (SO_PEERCRED / audit_token_t)", 24, INK, a0)
    text(d, (132, 372), "Profile 2: Hashed api_keys (zero wildcard allowlists)", 24, INK, a0)
    text(d, (132, 410), "Profile 3: Okta XAA / RFC 8693 (<=15m delegated JWT)", 24, GREEN, a0)

    # Beat 1: Policy Floor + OPA/Cedar + HITL
    a1 = c.at(1)
    panel(d, 110, 478, 835, 408, "DB Policy Floor, OPA/Cedar & HITL Step-Up", border=active_border(c, 1, ACCENT), fill=ROW, title_color=ACCENT, alpha=a1)
    text(d, (132, 536), "command_policies SQL CHECK: effective >= declared", 24, AMBER, a1, kind="mono")
    panel(d, 132, 582, 790, 62, border=MAIN, fill=CELL, alpha=a1, radius=8)
    text(d, (527, 613), "Effective = Perm(sub) AND Perm(act) AND DBPolicy", 24, MAIN, a1, kind="mono", anchor="mm")
    gov_lines = [
        ("• Step-up HITL (300s TTL): single-use -> args_sha256", INK),
        ("• MCP mandates URL elicitation (no secrets in chat)", GREEN),
        ("• DUAL_APPROVAL: 2 distinct approvers (SQL CHECK)", INK),
        ("• 100% decisions -> WORM brain_telemetry.audit_events", MUTE),
    ]
    for i, (line, col) in enumerate(gov_lines):
        text(d, (132, 666 + i * 48), line, 24, col, a1)

    # Beat 2: Non-Halting SemVer Skew & Zero-Drop Upgrades
    a2 = c.at(2)
    panel(d, 975, 232, 835, 310, "Non-Halting SemVer Skew & Live Upgrades", border=active_border(c, 2, GREEN), fill=ROW, title_color=GREEN, alpha=a2)
    skews = [
        ("EXACT", "Full shared feature set active", GREEN),
        ("MINOR_BEHIND", "Stays online at min(peer, brain)", ACCENT),
        ("MAJOR_MISMATCH", "Fails closed + upgrade detail", RED),
    ]
    for i, (sp, sd, col) in enumerate(skews):
        sy = 290 + i * 52
        pill(d, 998, sy, sp, fill=col, color=BG, alpha=a2)
        text(d, (1248, sy + 8), sd, 24, INK, a2)
    text(d, (998, 456), "6 independent clocks | CI buf breaking + reserved tags", 24, MUTE, a2)
    text(d, (998, 494), "BrainDraining + AF_UNIX FD handoff + brain_epoch jump", 24, GREEN, a2)

    # Beat 3: Unified Telemetry & Fail-Closed Privacy
    a3 = c.at(3)
    panel(d, 975, 564, 835, 322, "Unified Telemetry, Privacy & Replay", border=active_border(c, 3, MAIN), fill=ROW, title_color=MAIN, alpha=a3)
    tel_lines = [
        ("• OTLP gRPC :4317 -> isolated brain_telemetry store", ACCENT),
        ("• W3C traceparent links gen_ai.* -> policy -> Audit", INK),
        ("• QueryLogs / QueryAudit capped <= 200 rows, <= 32 KiB", MAIN),
        ("• Fail-closed privacy: raw_input rejected + 2x scrub", RED),
        ("• ReplayStep replays traces in Tier 3 sims (<1 ms)", GREEN),
    ]
    for i, (line, col) in enumerate(tel_lines):
        text(d, (998, 622 + i * 48), line, 24, col, a3)


# ---------- Scene 9: Concrete Case Study (OwO v2) & Day-1 Adoption ----------

def draw_scene_9(c):
    scene_header(c, "10 / CASE STUDY & ADOPTION", "OwO v2 in production and Day-1 adoption")
    d = c.d

    # Beat 0: OwO v2 Profile 1 Instantiation
    a0 = c.at(0)
    panel(d, 110, 232, 895, 224, "Concrete Case Study: OwO v2 (Profile 1)", border=active_border(c, 0, MAIN), fill=ROW, title_color=MAIN, alpha=a0)
    owo_lines = [
        ("• Brain: owod (frozen 5 verbs, <50 us p50, 0.0% idle CPU)", GREEN),
        ("• Nerves: 0600 AF_UNIX owod.sock | owo.db + 64 MiB log DB", ACCENT),
        ("• Tiny pins: owo-core 11 crates, owo-ctl 3, macros-v2 0", INK),
        ("• Native-first: Metal UI + ~180 LOC CoreAudio, zero Docker", MUTE),
    ]
    for i, (line, col) in enumerate(owo_lines):
        text(d, (132, 290 + i * 40), line, 24, col, a0)

    # Beat 1: Live Dictation & display.mode Trace
    a1 = c.at(1)
    panel(d, 110, 476, 895, 252, "End-to-End Trace: Dictation & display.mode", border=active_border(c, 1, ACCENT), fill=ROW, title_color=ACCENT, alpha=a1)
    hops = [("hw (k1)", ACCENT), ("owod", MAIN), ("macros", ACCENT), ("speak", GREEN)]
    for i, (hlbl, col) in enumerate(hops):
        hx = 132 + i * 222
        card(d, hx, 534, 184, 58, hlbl, border=col, fill=CELL, title_color=col, alpha=a1)
        if i < 3:
            arrow(d, hx + 187, 563, hx + 219, 563, color=MAIN, width=3, alpha=a1)
    text(d, (132, 608), "• speak -> Mux: 4 KiB SHM FD (60 Hz) + hard-mute", 24, GREEN, a1)
    text(d, (132, 646), "• display.mode: boring -> fun (rev 41 -> 42; undo = 43)", 24, INK, a1)
    text(d, (132, 684), "• buddy passive cheer only (reaction_depth == 0)", 24, MUTE, a1)

    # Beat 2: Verified Harness + 3 Profiles Zero Wire Rewrites
    a2 = c.at(2)
    panel(d, 110, 748, 895, 138, "Verified Harness & Tier 5 Proof", border=active_border(c, 2, GREEN), fill=ROW, title_color=GREEN, alpha=a2)
    text(d, (132, 804), "• control_parity: 14 scenarios across Mux, CLI, and MCP", 24, INK, a2)
    text(d, (132, 842), "• 4 daily audits + refs/owo/claims/<N> + 1-dup red check", 24, ACCENT, a2)

    panel(d, 1035, 232, 775, 270, "3 Profiles, Zero Wire Rewrites", border=active_border(c, 2, ACCENT), fill=ROW, title_color=ACCENT, alpha=a2)
    profs = [
        ("Profile 1 Local", "UDS + SQLite WAL + peercred", GREEN),
        ("Profile 2 Team", "mTLS + Postgres + OCI + OPA", ACCENT),
        ("Profile 3 Fleet", "HA PG + ClickHouse + Okta XAA", MAIN),
    ]
    for i, (pt, pd, col) in enumerate(profs):
        py = 290 + i * 50
        text(d, (1058, py), pt, 24, col, a2, kind="mono")
        text(d, (1314, py), pd, 24, INK, a2)
    panel(d, 1058, 440, 730, 44, border=MAIN, fill=CELL, alpha=a2, radius=8)
    text(d, (1423, 462), "100% identical controlplane.v1 wire from Day 1", 24, MAIN, a2, kind="mono", anchor="mm")

    # Beat 3: Day-1 -> Month-1 Adoption Ladder
    a3 = c.at(3)
    panel(d, 1035, 524, 775, 362, "Phased Adoption: Day 1 to Steady State", border=active_border(c, 3, GREEN), fill=ROW, title_color=GREEN, alpha=a3)
    ladder = [
        ("Day 1 (~2h)", "AGENTS.md <=4,200 B, hooks, exact pins", GREEN),
        ("Week 1", "Vertical slices, worktrees, CAS, TDD CI", ACCENT),
        ("Month 1", "DAG waves, 4 audits, Quality Gate, Brain", MAIN),
        ("Steady", "Tier 4 fuzz, Tier 5 parity, replacements", INK),
    ]
    for i, (step, desc, col) in enumerate(ladder):
        ly = 582 + i * 54
        text(d, (1058, ly), step, 24, col, a3, kind="mono")
        text(d, (1248, ly), desc, 24, INK, a3)
    panel(d, 1058, 804, 730, 62, border=AMBER, fill=CELL, alpha=a3, radius=8)
    text(d, (1423, 835), "Never raise autonomy faster than backpressure.", 26, AMBER, a3, anchor="mm")


# ---------- 9 Scenes: 4 crisp beats each (~900 words total) ----------

def cached_scene(draw_fn):
    """Cache settled per-beat canvas pixels once all beat fades (>1.35s) finish."""
    cache = {}

    def wrapped(c):
        img = getattr(c.d, "_image", None)
        b = c.beat()
        settled = img is not None and bool(c.bt) and c.t >= c.bt[b] + 1.35
        if not settled:
            draw_fn(c)
            return
        key = (b, len(c.bt))
        if key not in cache:
            draw_fn(c)
            cache[key] = img.copy()
        else:
            img.paste(cache[key])

    return wrapped


SCENES = [
    (
        cached_scene(draw_scene_1),
        [
            "Code is now cheap, inverting fifty years of engineering trade-offs. Typing speed is no longer the bottleneck.",
            "Five scarce resources decide reliability: attention budget, explicit invariants, deterministic backpressure, trust boundaries, and modular clarity.",
            "Building with coding agents and running for autonomous agents converge on one design. Every UI, CLI, MCP server, and automation connects as a thin Surface to one Brain.",
            "Every mutation transits one control plane into deep, replaceable microsystems, with zero privileged bypasses from laptop to fleet.",
        ],
    ),
    (
        cached_scene(draw_scene_2),
        [
            "An LLM context window acts like a lossy CPU register, not disk. Liu et al. saw accuracy drop from 75.8% to 53.8% mid-context, and Chroma saw all 18 of 18 models rot.",
            "Stay inside Dex Horthy's 40% Smart Zone with a Context Diet. Cap AGENTS.md at <= 4,200 B, strip >= 800 B for workers, and put hard guards in zero-token hooks.",
            "Keep main chat as a thin Driver. It grills scope, plans dependency waves, and merges PRs, and never writes production code inline.",
            "Each Worker launches fresh on one bounded slice. Anthropic measured a 90.2% gain from this split, so reserve its 15x cost for independent work.",
        ],
    ),
    (
        cached_scene(draw_scene_3),
        [
            "Humans shape tickets through adversarial grilling before agents code. Cut vertical slices through every layer instead of horizontal database or UI tasks.",
            "Prevent double-claiming with atomic Git Ref CAS leases at refs/claims/<id>. Workers run a 13-step TDD runbook in isolated worktrees, refilled across the DAG.",
            "Agents copy merged debt fast. Four daily audits feed a Ratchet Queue that turns prose into types and lints, while a Quality Gate pauses features if 30-day reverts exceed 10%.",
            "Five test tiers enforce backpressure: unit and property tests, integration drift checks, compile-time simulations, adversarial fuzzing, and control parity.",
        ],
    ),
    (
        cached_scene(draw_scene_testing),
        [
            "Review proof, not code. Cheap agent output breaks line-by-line diff review, so every change ships executable proof. Stage 1 puts in-file unit and property tests beside the code.",
            "Stage 2 runs real builds against real deps and replays Stage 3 sims for drift. Stage 3 injects faults under one PRNG seed across transport seams, compiled out of production.",
            "Stage 4 unleashes unscripted hunter agents against machine-readable entry points to break invariants. Every confirmed finding drops down into a permanent Stage 1 to 3 test.",
            "Stage 5 verifies control plane parity across UI, CLI, and MCP on isolated fixtures, locking debt and injecting one duplicate effect so weak tests fail red.",
        ],
    ),
    (
        cached_scene(draw_scene_4),
        [
            "When agents write tested helpers in seconds, micro-packages become pure risk. One npm package pulls 79 to 80 transitive deps, and 16 LLMs hallucinated 19.7% of names in slopsquatting tests.",
            "Use stdlib first and hand-roll pure helpers up to 250 lines with property tests. Never hand-roll five boundaries: crypto, TLS, identity flows, ACID storage, or untrusted parsers.",
            "Pin approved artifacts to exact versions, 40-character Git SHAs, and sha256 image digests, with a 3 to 7 day cooldown and live installs blocked.",
            "Enforce Three-Zone separation: Zone 2 fetches with zero secrets, Zone 3 verifies digests and SLSA provenance offline, and Zone 1 runs with zero egress.",
        ],
    ),
    (
        cached_scene(draw_scene_5),
        [
            "Size modules as deep Ousterhout units inside the 1,000 to 5,000 line Smart-Zone band. Default to a modular monolith; Prime Video cut costs over 90% by consolidating.",
            "Give each unit one folder with a narrow contract, a zero-I/O core, build-time sim seams, and checkable invariants. CI blocks sibling imports and cycles automatically.",
            "Extract to an OCI container only for distinct hardware, trust isolation, polyglot speed, or independent cadence, verified via Consumer-Driven Contracts.",
            "When a service rots, run the 6-step replaceability loop: freeze the contract, capture baselines, rewrite clean-room, verify the container, canary cut over, and delete the incumbent.",
        ],
    ),
    (
        cached_scene(draw_scene_6),
        [
            "Here is the novel core: one central Brain frozen to five orthogonal primitives and 16 RPCs. Any sixth verb fails closed, and additions must pass a 3-Gate test.",
            "Every peer speaks one bidirectional gRPC protocol, the Nerves. Same proto3 code runs over unix:// and dns:// with mTLS, capped at 256 KiB with circuit breakers.",
            "Routing Service calls through the Brain enforces eight server-derived loop guardrails, blocking self-calls, cycles, depth 8 chains, bridge hops over 1, echoes, and cascades.",
            "Bulk bytes never cross the Brain. OpenStream issues a 30-second ticket for direct shared memory, socket FDs, or mTLS QUIC at 0% Brain load, while Static Stability survives restarts.",
        ],
    ),
    (
        cached_scene(draw_scene_7),
        [
            "Standardize on one DB family per tier with physical isolation. Services own private DBs, the Brain owns brain_control, and ClickHouse pairs with PostgreSQL or SQLite WAL.",
            "Saved never means applied. The Brain checks idempotency before CAS, commits atomically, pushes over the Nerves, and awaits ACK or NACK. ConfigUndo writes monotonic R+1 for Kleppmann fences.",
            "UI, CLI, and MCP run strictly as thin PEER_ROLE_CLIENT projections with zero DB drivers and zero local fallback. Ambiguous timeouts enter RECONCILING instead of replaying.",
            "Tier 5 Control Parity proves equivalence across 14 scenarios, locks debt in parity-debt.lock, and injects one synthetic duplicate in CI to catch false greens.",
        ],
    ),
    (
        cached_scene(draw_scene_8),
        [
            "Prompts cannot enforce security, so governance runs in the Brain outside the LLM loop. Every call pairs the human sub with agent act via peercred, scoped API keys, or Okta XAA and RFC 8693.",
            "SQL constraints keep command_policies ratcheting upward. Embedded OPA or Cedar intersects sub, act, and DB policy, while step-up approvals bind tokens to args_sha256 via MCP URL elicitation.",
            "Rolling upgrades never halt the fleet. SemVer handshakes keep MINOR_BEHIND peers online at the lower minor, and BrainDraining upgrades with zero dropped streams.",
            "OTLP gRPC port 4317 links W3C traceparent from gen_ai spans to WORM audits, rejects raw_input fail-closed, and caps log queries at 32 KiB.",
        ],
    ),
    (
        cached_scene(draw_scene_9),
        [
            "Every pattern runs in production inside OwO v2, a Profile 1 workstation stack. One frozen owod Brain mediates services over AF_UNIX under 50 microseconds, at zero idle CPU.",
            "Double-tapping a key routes hw through owod and macros into speak, streaming 60 hertz metering via a 4 KiB SHM FD while display.mode converges from rev 41 to 42.",
            "OwO Harness runs all 14 Tier 5 parity scenarios across Mux, CLI, and MCP plus four daily audits. The same controlplane.v1 wire scales from Local to Team to Enterprise.",
            "Start on Day 1 in two hours: cap AGENTS.md, add safety hooks, and pin dependencies. Add worktrees in Week 1 and the Brain in Month 1, never outpacing your backpressure.",
        ],
    ),
]

if __name__ == "__main__":
    render(SCENES, OUT, SPOKEN)
