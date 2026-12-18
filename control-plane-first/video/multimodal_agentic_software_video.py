"""1080p section-by-section narrated explainer video for
"How to Design Multimodal Software with and for Agents" (v2).

12 scenes: Intro + dedicated Pattern / Example / Why walkthrough for Sections 1-11.

Run (offline inside sandbox with cached Kokoro weights):
    # Fast visual preview contact sheets (all 12 scenes, ~2s, zero TTS wait):
    EXPLAINER_ENGINE_DIR=~/.gemini/config/plugins/owo-harness/skills/explainer-video \
      uv run --offline -p 3.12 --with imageio-ffmpeg --with pillow --with kokoro-onnx \
      python -B multimodal_agentic_software_video.py --preview-only

    # Full 1080p 30fps MP4 + synced WebVTT + chapter JSON render:
    EXPLAINER_ENGINE_DIR=~/.gemini/config/plugins/owo-harness/skills/explainer-video \
      uv run --offline -p 3.12 --with imageio-ffmpeg --with pillow --with kokoro-onnx \
      python -B multimodal_agentic_software_video.py --chapters-out /path/to/video-chapters.json
"""

from concurrent.futures import ThreadPoolExecutor
import html
import json
import math
import os
from pathlib import Path
import re
import subprocess
import sys
import tempfile
import textwrap
import threading
import wave

from PIL import Image, ImageDraw, ImageFont

sys.dont_write_bytecode = True
ENGINE_DIR = Path(
    os.environ.get(
        "EXPLAINER_ENGINE_DIR",
        str(Path.home() / ".gemini/config/plugins/owo-harness/skills/explainer-video"),
    )
)
sys.path.insert(0, str(ENGINE_DIR))
import engine  # noqa: E402
from engine import Ctx, FPS, GAP, H, LEAD, SR, TAIL, W, eo, mix, seg  # noqa: E402

VIDEO_DIR = Path(__file__).resolve().parent
OUT_MP4 = str(VIDEO_DIR / "multimodal_agentic_software_walkthrough.mp4")
OUT_VTT = str(VIDEO_DIR / "multimodal_agentic_software_walkthrough.vtt")
DEFAULT_CHAPTERS_OUT = str(VIDEO_DIR / "video-chapters.json")

# ---------- Warm Light-Paper Editorial Visual System (matches index.html) ----------

BG = (252, 250, 243)          # #fcfaf3 warm cream paper
CANVAS = (247, 245, 236)      # #f7f5ec soft editorial canvas
WARM = (242, 239, 228)        # #f2efe4 warm parchment surface
WHITE = (255, 254, 250)       # #fffefa crisp lifted card
INK = (16, 59, 54)            # #103b36 deep forest teal ink
INK_DARK = (11, 44, 40)       # #0b2c28 crispest display ink
MUTE = (72, 100, 94)          # #48645e refined slate-teal secondary ink
RULE = (189, 205, 194)        # #bdcdc2 soft botanical border
RULE_STRONG = (147, 167, 159) # #93a79f stronger divider
ACCENT = (173, 64, 30)        # #ad401e terracotta primary accent
ACCENT_SOFT = (251, 238, 232) # #fbeee8 soft terracotta tint
SAGE = (226, 239, 230)        # #e2efe6 sage green tint
SAGE_SOFT = (238, 246, 240)   # #eef6f0 whisper sage tint
GREEN = (24, 108, 70)         # #186c46 high-contrast emerald green
BLUE = (28, 86, 130)          # #1c5682 high-contrast cobalt blue
BLUE_SOFT = (232, 243, 251)   # #e8f3fb soft sky wash
AMBER = (154, 91, 8)          # #9a5b08 high-contrast ochre
AMBER_SOFT = (255, 244, 214)  # #fff4d6 soft butter wash
RED = (168, 36, 49)           # #a82431 high-contrast crimson
RED_SOFT = (253, 236, 238)    # #fdecee soft rose wash
CREAM_TEXT = (252, 250, 243)  # #fcfaf3 light text on solid dark badges

# Sync engine palette globals so any engine helpers blend against light paper.
engine.BG = BG
engine.INK = INK
engine.MUTE = MUTE
engine.RULE = RULE
engine.MAIN = ACCENT
engine.ACCENT = INK
engine.ROW = WARM
engine.CELL = WHITE

# ---------- Spoken Map for Kokoro TTS (longest/most-specific first) ----------

SPOKEN = [
    ("ERROR_CODE_UNDO_CONFLICT", "error code undo conflict"),
    ("ERROR_CODE_APPROVAL_REQUIRED", "error code approval required"),
    ("ERROR_CODE_IDEMPOTENCY_MISMATCH", "error code idempotency mismatch"),
    ("ERROR_CODE_UNSUPPORTED_FEATURE", "error code unsupported feature"),
    ("METRIC_TIER_KEY_ALWAYS_ON", "metric tier key always on"),
    ("ELICITATION_MODE_URL_OUT_OF_BAND", "elicitation mode U R L out of band"),
    ("owo-ctl/src/metrics.rs", "oh-woah C T L slash source slash metrics dot R S"),
    ("purge_tenant_ledger", "purge tenant ledger"),
    ("last_known_good_rev", "last known good revision"),
    ("max_reaction_depth", "max reaction depth"),
    ("required_features", "required features"),
    ("PEER_ROLE_CLIENT", "peer role client"),
    ("controlplane.v1", "control plane v one"),
    ("refs/claims/<id>", "refs slash claims slash I D"),
    ("parity-debt.lock", "parity debt dot lock"),
    ("command_policies", "command policies"),
    ("dropped_samples", "dropped samples"),
    ("HistogramBucket", "histogram bucket"),
    ("approved_step_up", "approved step up"),
    ("StreamAllocate", "stream allocate"),
    ("control_parity", "control parity"),
    ("billing.limits", "billing dot limits"),
    ("release_track", "release track"),
    ("BrainDraining", "brain draining"),
    ("ControlSession", "control session"),
    ("ExportReplayBundle", "export replay bundle"),
    ("QueryMetrics", "query metrics"),
    ("QueryAudit", "query audit"),
    ("QueryLogs", "query logs"),
    ("GetOperation", "get operation"),
    ("GetManifest", "get manifest"),
    ("MINOR_BEHIND", "minor behind"),
    ("MINOR_AHEAD", "minor ahead"),
    ("MAJOR_MISMATCH", "major mismatch"),
    ("UNDO_CONFLICT", "undo conflict"),
    ("OUTCOME_NACK", "outcome nack"),
    ("OUTCOME_ACK", "outcome ack"),
    ("display.mode", "display dot mode"),
    ("brain_control", "brain control"),
    ("brain_telemetry", "brain telemetry"),
    ("args_sha256", "args shah two fifty-six"),
    ("traceparent", "trace parent"),
    ("ReplayStep", "replay step"),
    ("OpenStream", "open stream"),
    ("ConfigUndo", "config undo"),
    ("ConfigSet", "config set"),
    ("ConfigGet", "config get"),
    ("ConfigPush", "config push"),
    ("ConfigAck", "config ack"),
    ("RECONCILING", "reconciling"),
    ("WSS_TICKET", "W S S ticket"),
    ("ActorKind", "actor kind"),
    ("CODEOWNERS", "code owners"),
    ("migrations/", "migrations"),
    ("owned_paths", "owned paths"),
    ("ticket_type", "ticket type"),
    ("postinstall", "post install"),
    ("RFC 8785 JCS", "R F C eighty-seven eighty-five J C S"),
    ("RFC 8785", "R F C eighty-seven eighty-five"),
    ("RFC 8693", "R F C eighty-six ninety-three"),
    ("RFC 8707", "R F C eighty-seven zero seven"),
    ("OAuth 2.1", "oh-auth two point one"),
    ("OIDC", "O I D C"),
    ("Okta XAA", "Okta cross-app access"),
    ("OwO Harness", "oh-woah harness"),
    ("OwO Mux", "oh-woah mux"),
    ("OwO v2", "oh-woah v two"),
    ("owod.sock", "oh-woah-dee dot sock"),
    ("owod", "oh-woah-dee"),
    ("OwO", "oh-woah"),
    ("metrics.rs", "metrics dot R S"),
    ("RULE-001..055", "rule one through fifty-five"),
    ("Lauren Tan", "Lauren Tan"),
    ("dry_run", "dry run"),
    ("dry-run", "dry run"),
    ("max_tier", "max tier"),
    ("size_of", "size of"),
    ("192 KiB", "one hundred ninety-two kibibytes"),
    ("256 KiB", "two hundred fifty-six kibibytes"),
    ("32 KiB", "thirty-two kibibytes"),
    ("4 KiB", "four kibibyte"),
    ("64 MiB", "sixty-four mebibyte"),
    ("19.7%", "nineteen point seven percent"),
    ("<35%", "under thirty-five percent"),
    ("35%", "thirty-five percent"),
    ("N >= 10", "N at least ten"),
    ("R + 1", "R plus one"),
    ("ReDoS", "ree-doss"),
    ("SSRF", "S S R F"),
    ("IANA", "eye-anna"),
    ("DST", "D S T"),
    ("YAML", "yammel"),
    ("CRUD", "crud"),
    ("JSON-over-UDS", "JSON over U D S"),
    ("UDS", "U D S"),
    ("QUIC", "quick"),
    ("SLSA", "salsa"),
    ("WORM", "worm"),
    ("ACID", "acid"),
    ("OTLP", "O T L P"),
    ("gRPC", "G R P C"),
    ("mTLS", "mutual T L S"),
    ("LLMs", "L L Ms"),
    ("RPCs", "R P Cs"),
    ("SHAs", "shahs"),
    ("NACK", "nack"),
    ("ACK", "ack"),
    ("LKG", "L K G"),
    ("KEV", "K E V"),
    ("CVE", "C V E"),
    ("LLM", "L L M"),
    ("RPC", "R P C"),
    ("MCP", "M C P"),
    ("CLI", "C L I"),
    ("GUI", "G U I"),
    ("OCI", "O C I"),
    ("CAS", "C A S"),
    ("DAG", "dag"),
    ("TDD", "T D D"),
    ("OPA", "O P A"),
    ("SQL", "sequel"),
    ("API", "A P I"),
    ("TLS", "T L S"),
    ("CPU", "C P U"),
    ("URL", "U R L"),
    ("IAM", "I A M"),
    ("CDC", "C D C"),
    ("W3C", "W three C"),
    ("I/O", "eye oh"),
    ("npm", "N P M"),
    ("SEV-1", "sev one"),
    ("SHM", "shared memory"),
    ("PRNG", "P R N G"),
    ("PRs", "P Rs"),
    ("PR", "P R"),
    ("DB", "D B"),
    ("UI", "U I"),
    ("CI", "C I"),
    ("HA", "H A"),
    ("v2", "v two"),
    ("4K", "four K"),
]

# ---------- Typography & Overflow-Checked Drawing Helpers ----------

_FONTS = {}
_CAPTURED_TEXT = []  # Populated during invariant check pass
_CAPTURE_SCENE_IDX = None
_STRICT_LAYOUT = False

FONT_SPEC = {
    "serif_bold": ("/System/Library/Fonts/Supplemental/Iowan Old Style.ttc", 1),
    "sans": ("/System/Library/Fonts/HelveticaNeue.ttc", 0),
    "sans_bold": ("/System/Library/Fonts/HelveticaNeue.ttc", 1),
    "sans_med": ("/System/Library/Fonts/HelveticaNeue.ttc", 10),
    "mono": ("/System/Library/Fonts/Menlo.ttc", 0),
    "mono_bold": ("/System/Library/Fonts/Menlo.ttc", 1),
}


def get_font(kind, size):
    key = (kind, size)
    if key not in _FONTS:
        path, idx = FONT_SPEC[kind]
        _FONTS[key] = ImageFont.truetype(path, size, index=idx)
    return _FONTS[key]


def record_text(s):
    if _CAPTURE_SCENE_IDX is not None and s:
        _CAPTURED_TEXT.append((_CAPTURE_SCENE_IDX, s))


def draw_text(d, xy, s, size=24, color=INK, alpha=1.0, kind="sans", anchor="la", bg=BG):
    if alpha <= 0 or not s:
        return
    record_text(s)
    d.text(xy, s, font=get_font(kind, size), fill=mix(color, bg, alpha), anchor=anchor)


def wrap_px(d, text_str, max_w, kind="sans", size=22):
    """Exact pixel-measured word wrap so text never overflows card bounds."""
    fnt = get_font(kind, size)
    words = text_str.split()
    if not words:
        return [""]
    lines, cur = [], words[0]
    for w in words[1:]:
        cand = cur + " " + w
        if d.textlength(cand, font=fnt) <= max_w:
            cur = cand
        else:
            lines.append(cur)
            cur = w
    lines.append(cur)
    return lines


def draw_wrapped(d, x, y, max_w, s, size=22, color=INK, alpha=1.0, kind="sans", line_gap=7, bg=BG, max_y=None):
    if alpha <= 0 or not s:
        return y
    lines = wrap_px(d, s, max_w, kind=kind, size=size)
    lh = size + line_gap
    for i, ln in enumerate(lines):
        ly = y + i * lh
        if _STRICT_LAYOUT and max_y is not None and ly + size > max_y:
            raise AssertionError(f"Vertical overflow at y={ly + size} > max_y={max_y}: {s!r}")
        draw_text(d, (x, ly), ln, size=size, color=color, alpha=alpha, kind=kind, bg=bg)
    return y + len(lines) * lh


def draw_pill(d, x, y, label, fill=INK, fg=CREAM_TEXT, size=18, alpha=1.0, pad_x=14, h=32, kind="mono_bold", bg=BG):
    fnt = get_font(kind, size)
    tw = d.textlength(label, font=fnt)
    pw = int(math.ceil(tw)) + pad_x * 2
    if alpha > 0:
        d.rounded_rectangle([x, y, x + pw, y + h], h // 2, fill=mix(fill, bg, alpha))
        draw_text(d, (x + pw / 2, y + h / 2), label, size=size, color=fg, alpha=alpha, kind=kind, anchor="mm", bg=fill)
    return x + pw, y + h


def draw_box(
    d,
    x,
    y,
    w,
    h,
    fill=WHITE,
    border=RULE,
    radius=12,
    width=2,
    alpha=1.0,
    stripe=None,
    bg=BG,
):
    if alpha <= 0:
        return
    d.rounded_rectangle(
        [x, y, x + w, y + h],
        radius,
        fill=mix(fill, bg, alpha),
        outline=mix(border, bg, alpha),
        width=width,
    )
    if stripe is not None:
        # Clean vertical left accent bar inset cleanly inside rounded corner.
        d.rounded_rectangle(
            [x + 2, y + 8, x + 7, y + h - 8],
            3,
            fill=mix(stripe, bg, alpha),
        )


def draw_arrow(d, x1, y1, x2, y2, color=INK, width=3, alpha=1.0, label=None, label_bg=WHITE, bg=BG, both=False):
    if alpha <= 0:
        return
    dx, dy = x2 - x1, y2 - y1
    length = math.hypot(dx, dy)
    if length < 1:
        return
    col = mix(color, bg, alpha)
    ux, uy = dx / length, dy / length
    head = min(13.0, length * 0.35)
    wing = head * 0.56
    start = (x1 + ux * head * 0.7, y1 + uy * head * 0.7) if both else (x1, y1)
    end = (x2 - ux * head * 0.7, y2 - uy * head * 0.7)
    d.line([start, end], fill=col, width=width)
    bx, by = x2 - ux * head, y2 - uy * head
    px, py = -uy * wing, ux * wing
    d.polygon([(x2, y2), (bx + px, by + py), (bx - px, by - py)], fill=col)
    if both:
        bx0, by0 = x1 + ux * head, y1 + uy * head
        d.polygon([(x1, y1), (bx0 + px, by0 + py), (bx0 - px, by0 - py)], fill=col)
    if label:
        mx, my = (x1 + x2) / 2, (y1 + y2) / 2
        fnt = get_font("mono_bold", 16)
        tw = d.textlength(label, font=fnt) + 12
        d.rounded_rectangle([mx - tw / 2, my - 12, mx + tw / 2, my + 12], 5, fill=mix(label_bg, bg, alpha))
        draw_text(d, (mx, my), label, size=16, color=color, alpha=alpha, kind="mono_bold", anchor="mm", bg=label_bg)


def draw_node(d, x, y, w, h, title, lines=(), fill=WHITE, border=RULE, title_color=INK, line_color=MUTE, alpha=1.0, mono_lines=False, title_size=20, line_size=17, bg=BG):
    if alpha <= 0:
        return
    draw_box(d, x, y, w, h, fill=fill, border=border, radius=10, width=2, alpha=alpha, bg=bg)
    if not lines:
        draw_text(d, (x + w / 2, y + h / 2), title, size=title_size, color=title_color, alpha=alpha, kind="sans_bold", anchor="mm", bg=fill)
        return
    draw_text(d, (x + 14, y + 11), title, size=title_size, color=title_color, alpha=alpha, kind="sans_bold", bg=fill)
    cy = y + 14 + title_size + 6
    kind = "mono" if mono_lines else "sans"
    for ln in lines:
        cy = draw_wrapped(d, x + 14, cy, w - 28, ln, size=line_size, color=line_color, alpha=alpha, kind=kind, line_gap=4, bg=fill, max_y=y + h - 4)
        cy += 2


def draw_scene_header(c, eyebrow, title):
    d = c.d
    # Top terracotta editorial ribbon
    d.rectangle([0, 0, W, 6], fill=ACCENT)
    draw_text(d, (96, 48), eyebrow.upper(), size=21, color=ACCENT, kind="mono_bold")
    draw_text(d, (96, 86), title, size=48, color=INK_DARK, kind="serif_bold")
    # Crisp bottom header divider with terracotta accent bar
    d.line([(96, 174), (1824, 174)], fill=RULE, width=2)
    d.rectangle([96, 172, 236, 176], fill=ACCENT)


def draw_schematic_frame(c, label, alpha=1.0):
    d = c.d
    x, y, w, h = 884, 198, 940, 692
    draw_box(d, x, y, w, h, fill=CANVAS, border=RULE, radius=14, width=2, alpha=alpha)
    # Subtle header band inside schematic
    d.rounded_rectangle([x + 2, y + 2, x + w - 2, y + 46], 12, fill=mix(WARM, BG, alpha))
    d.rectangle([x + 2, y + 34, x + w - 2, y + 46], fill=mix(WARM, BG, alpha))
    d.line([(x + 2, y + 46), (x + w - 2, y + 46)], fill=mix(RULE, BG, alpha), width=1)
    draw_text(d, (x + 22, y + 13), label.upper(), size=18, color=MUTE, alpha=alpha, kind="mono_bold", bg=WARM)
    return x, y + 54, w, h - 54


def draw_bullet_items(d, x, y, max_w, items, size=19, alpha=1.0, bullet_color=INK, bg=WHITE, max_y=None, item_gap=6, line_gap=5):
    """Draw (bold_lead, rest) or plain string bullet rows with exact pixel wrapping."""
    cy = y
    for item in items:
        if isinstance(item, tuple):
            lead, body = item
            full = f"{lead} {body}"
        else:
            lead, full = None, item
        lines = wrap_px(d, full, max_w - 22, kind="sans", size=size)
        lh = size + line_gap
        if _STRICT_LAYOUT and max_y is not None and cy + len(lines) * lh > max_y:
            raise AssertionError(f"Card text overflow: {cy + len(lines) * lh} > {max_y} on {full!r}")
        draw_text(d, (x, cy), "•", size=size, color=bullet_color, alpha=alpha, kind="sans_bold", bg=bg)
        for i, ln in enumerate(lines):
            ly = cy + i * lh
            if i == 0 and lead and ln.startswith(lead):
                draw_text(d, (x + 20, ly), lead, size=size, color=INK_DARK, alpha=alpha, kind="sans_bold", bg=bg)
                lw = d.textlength(lead, font=get_font("sans_bold", size))
                rest_part = ln[len(lead):]
                if rest_part:
                    draw_text(d, (x + 20 + lw, ly), rest_part, size=size, color=INK, alpha=alpha, kind="sans", bg=bg)
            else:
                draw_text(d, (x + 20, ly), ln, size=size, color=INK, alpha=alpha, kind="sans", bg=bg)
        cy += len(lines) * lh + item_gap
    return cy


def draw_three_cards(
    c,
    pattern_sub,
    pattern_items,
    example_sub,
    example_items,
    why_items,
    pattern_h=262,
    example_h=228,
):
    """Consistent, scannable left column (x=96..856, y=198..890) for Sections 1-11:
    Card 1: THE PATTERN (Beats 0-1)
    Card 2: EXAMPLE (Beat 2)
    Card 3: WHY IT MATTERS (Beat 3)
    """
    d = c.d
    x, w = 96, 760
    gap = 14
    y1 = 198
    y2 = y1 + pattern_h + gap
    y3 = y2 + example_h + gap
    why_h = 890 - y3

    b = c.beat()

    # Card 1: THE PATTERN
    a_pat = c.at(0)
    b1 = INK if b in (0, 1) else RULE
    draw_box(d, x, y1, w, pattern_h, fill=WHITE, border=b1, width=3 if b in (0, 1) else 2, alpha=a_pat, stripe=INK)
    px, _ = draw_pill(d, x + 22, y1 + 14, "THE PATTERN", fill=INK, fg=CREAM_TEXT, size=16, alpha=a_pat, h=28, bg=WHITE)
    draw_text(d, (px + 14, y1 + 18), pattern_sub, size=18, color=MUTE, alpha=a_pat, kind="sans_med", bg=WHITE)
    draw_bullet_items(d, x + 22, y1 + 52, w - 42, pattern_items, size=19, alpha=a_pat, bullet_color=INK, bg=WHITE, max_y=y1 + pattern_h - 6, item_gap=7, line_gap=5)

    # Card 2: EXAMPLE
    a_ex = c.at(2)
    b2 = ACCENT if b == 2 else RULE
    draw_box(d, x, y2, w, example_h, fill=ACCENT_SOFT, border=b2, width=3 if b == 2 else 2, alpha=a_ex, stripe=ACCENT)
    ex, _ = draw_pill(d, x + 22, y2 + 14, "EXAMPLE", fill=ACCENT, fg=CREAM_TEXT, size=16, alpha=a_ex, h=28, bg=ACCENT_SOFT)
    draw_text(d, (ex + 14, y2 + 18), example_sub, size=18, color=ACCENT, alpha=a_ex, kind="sans_bold", bg=ACCENT_SOFT)
    draw_bullet_items(d, x + 22, y2 + 52, w - 42, example_items, size=19, alpha=a_ex, bullet_color=ACCENT, bg=ACCENT_SOFT, max_y=y2 + example_h - 6, item_gap=6, line_gap=5)

    # Card 3: WHY IT MATTERS
    a_why = c.at(3)
    b3 = GREEN if b == 3 else RULE
    draw_box(d, x, y3, w, why_h, fill=SAGE_SOFT, border=b3, width=3 if b == 3 else 2, alpha=a_why, stripe=GREEN)
    wx, _ = draw_pill(d, x + 22, y3 + 13, "WHY IT MATTERS", fill=GREEN, fg=CREAM_TEXT, size=16, alpha=a_why, h=28, bg=SAGE_SOFT)
    draw_text(d, (wx + 14, y3 + 17), "Architectural payoff", size=18, color=GREEN, alpha=a_why, kind="sans_med", bg=SAGE_SOFT)
    draw_bullet_items(d, x + 22, y3 + 50, w - 42, why_items, size=19, alpha=a_why, bullet_color=GREEN, bg=SAGE_SOFT, max_y=y3 + why_h - 6, item_gap=6, line_gap=5)


# ---------- 12 Scene Draw Functions ----------


def draw_scene_01(c):
    """Scene 01 - Intro: Title, Brain + Nerves + 5 Laws, 11-Section Roadmap."""
    draw_scene_header(c, "INTRO  |  WHITEPAPER WALKTHROUGH", "How to Design Multimodal Software With & For Agents")
    d = c.d
    a0, a1, a2, a3 = c.at(0), c.at(1), c.at(2), c.at(3)

    # Top Left: Core Promise + 5 Engineering Laws
    draw_box(d, 96, 198, 760, 294, fill=WHITE, border=INK if c.beat() in (0, 1) else RULE, width=3 if c.beat() in (0, 1) else 2, alpha=a0, stripe=INK)
    px, _ = draw_pill(d, 118, 214, "REFERENCE ARCHITECTURE", fill=INK, fg=CREAM_TEXT, size=16, alpha=a0, h=28, bg=WHITE)
    draw_pill(d, px + 10, 214, "1-5 ENGINEER TEAMS", fill=ACCENT_SOFT, fg=ACCENT, size=16, alpha=a0, h=28, bg=WHITE)
    draw_wrapped(
        d,
        118,
        252,
        716,
        "Cheap code inverts engineering trade-offs. Building with coding agents and operating for autonomous agents converge on one Brain, versioned Nerves, and 5 Engineering Laws:",
        size=20,
        color=INK,
        alpha=a0,
        line_gap=6,
        bg=WHITE,
    )
    laws = [
        ("1", "Context is a CPU register (<35% active ceiling)"),
        ("2", "Review proof, not code (Stage 1-5 + TDD)"),
        ("3", "Ratchet failures into types, lints, and tests"),
        ("4", "Build deliberately, pin externals strictly"),
        ("5", "One control plane, zero privileged bypasses"),
    ]
    for i, (num, txt) in enumerate(laws):
        ly = 336 + i * 30
        draw_pill(d, 118, ly, f"L{num}", fill=ACCENT if i == 0 else WARM, fg=CREAM_TEXT if i == 0 else INK, size=15, alpha=a1, pad_x=10, h=24, bg=WHITE)
        draw_text(d, (172, ly + 2), txt, size=18, color=INK_DARK, alpha=a1, kind="sans_med", bg=WHITE)

    # Top Right: Unified Convergence Schematic
    draw_box(d, 884, 198, 940, 294, fill=CANVAS, border=ACCENT if c.beat() == 1 else RULE, width=3 if c.beat() == 1 else 2, alpha=a1)
    draw_text(d, (906, 212), "UNIFIED CONVERGENCE: BRAIN + VERSIONED NERVES", size=17, color=MUTE, alpha=a1, kind="mono_bold", bg=CANVAS)

    surfaces = ["Web UI + Edge", "CLI Surface", "MCP Agents", "Automation"]
    for i, s in enumerate(surfaces):
        sy = 248 + i * 56
        draw_node(d, 906, sy, 212, 46, s, fill=WHITE, border=INK, title_color=INK, title_size=18, alpha=a1, bg=CANVAS)
        draw_arrow(d, 1120, sy + 23, 1218, 355 + (i - 1.5) * 26, color=ACCENT, width=3, alpha=a1, bg=CANVAS)

    draw_box(d, 1222, 248, 286, 224, fill=INK, border=INK_DARK, radius=14, width=2, alpha=a1, bg=CANVAS)
    draw_text(d, (1365, 276), "THE BRAIN", size=24, color=CREAM_TEXT, alpha=a1, kind="serif_bold", anchor="mm", bg=INK)
    draw_text(d, (1365, 306), "Active Control Plane", size=16, color=SAGE, alpha=a1, kind="mono", anchor="mm", bg=INK)
    d.line([(1246, 324), (1484, 324)], fill=mix(RULE_STRONG, BG, a1), width=1)
    for i, item in enumerate(["• Active heartbeats & HA", "• Policy, CAS & audit", "• Live config & metrics", "• Versioned 18-RPC kernel"]):
        draw_text(d, (1244, 338 + i * 31), item, size=17, color=CREAM_TEXT, alpha=a1, kind="sans", bg=INK)

    svcs = [("Service A", "Pure Core + DB"), ("Service B", "Simmed I/O Seam"), ("Service C", "Replaceable Unit")]
    for i, (st, sd) in enumerate(svcs):
        sy = 252 + i * 74
        draw_arrow(d, 1510, 356 + (i - 1) * 40, 1584, sy + 32, color=GREEN, width=3, alpha=a1, bg=CANVAS, both=True)
        draw_node(d, 1588, sy, 216, 62, st, [sd], fill=SAGE_SOFT, border=GREEN, title_color=GREEN, line_color=INK, title_size=18, line_size=15, alpha=a1, bg=CANVAS)

    # Bottom Full-Width 11-Section Roadmap
    draw_box(d, 96, 512, 1728, 378, fill=WHITE, border=RULE, radius=14, width=2, alpha=a2)
    draw_text(d, (120, 528), "11-SECTION WALKTHROUGH ROADMAP  |  PATTERN + EXAMPLE + WHY IN EVERY SECTION", size=18, color=MUTE, alpha=a2, kind="mono_bold", bg=WHITE)

    # Row 1: Part I Build-Time Harness (Sec 1-5)
    draw_pill(d, 120, 562, "PART I: BUILD-TIME HARNESS (SEC 1-5)", fill=INK, fg=CREAM_TEXT, size=15, alpha=a2, h=26, bg=WHITE)
    part1 = [
        ("01", "Executive Thesis", "Brain, Nerves, 5 resources"),
        ("02", "Hygiene & Stage 1-5", "<35% cap, audits, proof"),
        ("03", "Tickets & Runbook", "13 steps, CAS, DAG waves"),
        ("04", "Supply Chain", "1 language, pins, 7 traps"),
        ("05", "Modularity", "Pure core, simmed I/O"),
    ]
    for i, (num, title, sub) in enumerate(part1):
        cx = 120 + i * 339
        draw_box(d, cx, 596, 324, 96, fill=CANVAS, border=INK if c.beat() == 2 else RULE, radius=10, width=2, alpha=a2, stripe=INK, bg=WHITE)
        draw_pill(d, cx + 16, 608, f"S{num}", fill=INK, fg=CREAM_TEXT, size=15, alpha=a2, pad_x=10, h=24, bg=CANVAS)
        draw_text(d, (cx + 76, 609), title, size=19, color=INK_DARK, alpha=a2, kind="sans_bold", bg=CANVAS)
        draw_text(d, (cx + 18, 646), sub, size=17, color=MUTE, alpha=a2, kind="sans", bg=CANVAS)

    # Row 2: Part II Runtime Control Plane (Sec 6-10)
    draw_pill(d, 120, 706, "PART II: RUNTIME CONTROL PLANE (SEC 6-10)", fill=ACCENT, fg=CREAM_TEXT, size=15, alpha=a2, h=26, bg=WHITE)
    part2 = [
        ("06", "Brain & Nerves", "18 RPCs, HA, OpenStream"),
        ("07", "DB & Live Config", "ACK/NACK, R+1, secrets"),
        ("08", "Surface Parity", "UI=CLI=MCP, Stage 5 CI"),
        ("09", "Governance", "Dev vs Prod Okta + JCS"),
        ("10", "Version & Metrics", "OTLP, compile-out tiers"),
    ]
    for i, (num, title, sub) in enumerate(part2):
        cx = 120 + i * 339
        draw_box(d, cx, 740, 324, 96, fill=ACCENT_SOFT, border=ACCENT if c.beat() == 2 else RULE, radius=10, width=2, alpha=a2, stripe=ACCENT, bg=WHITE)
        draw_pill(d, cx + 16, 752, f"S{num}", fill=ACCENT, fg=CREAM_TEXT, size=15, alpha=a2, pad_x=10, h=24, bg=ACCENT_SOFT)
        draw_text(d, (cx + 76, 753), title, size=19, color=INK_DARK, alpha=a2, kind="sans_bold", bg=ACCENT_SOFT)
        draw_text(d, (cx + 18, 790), sub, size=17, color=MUTE, alpha=a2, kind="sans", bg=ACCENT_SOFT)

    # Bottom strip: Section 11 Case Study + Promise
    draw_box(d, 120, 846, 1680, 34, fill=SAGE_SOFT, border=GREEN, radius=8, width=2, alpha=a3, bg=WHITE)
    draw_text(
        d,
        (960, 863),
        "PART III (SEC 11): HONEST WORKED CASE STUDY (Local Shipped vs Cloud Extensions)  |  Every section: Pattern + Example + Why",
        size=18,
        color=GREEN,
        alpha=a3,
        kind="sans_bold",
        anchor="mm",
        bg=SAGE_SOFT,
    )


def draw_scene_02(c):
    """Scene 02 - Section 1: Executive Thesis."""
    draw_scene_header(c, "SECTION 01  |  EXECUTIVE THESIS", "Brain, Nerves, and Five Scarce Resources")
    draw_three_cards(
        c,
        "What stays scarce when code is cheap",
        [
            ("5 scarce resources:", "Context (<35%), Explicit Invariants (what), Backpressure (how), Trust Boundaries, Recursive Modularity."),
            ("Law 4:", "Build deliberately, pin externals; swap backing infra cleanly as a two-way door."),
            ("Scope boundary:", "Built for 1-5 engineer multimodal ecosystems, not throwaway scripts."),
        ],
        "Refund invariant vs. backpressure",
        [
            ("Invariant (What):", "Every refund requires an idempotency_key and step-up approval above $500."),
            ("Backpressure (How):", "Stage 1-5 CI tests and Brain policy reject any PR or RPC missing those checks automatically."),
            ("Result:", "Guarantees hold permanently without human line-by-line diff policing."),
        ],
        [
            ("Prevent silent drift:", "Typing code is cheap; misaligned context and cross-surface bypasses are expensive."),
            ("Right-sized ceremony:", "Clear non-goals stop small teams from over-engineering single-surface CRUD apps."),
        ],
    )

    sx, sy, sw, sh = draw_schematic_frame(c, "INVARIANTS VS. BACKPRESSURE  &  WHEN TO ADOPT", alpha=c.at(0))
    d = c.d
    a0, a1, a2, a3 = c.at(0), c.at(1), c.at(2), c.at(3)

    # Top: 5 Scarce Resource Pills
    res = ["1. Context <35%", "2. Invariants", "3. Backpressure", "4. Trust Walls", "5. Modularity"]
    for i, r in enumerate(res):
        rx = sx + 22 + i * 180
        draw_box(d, rx, sy + 12, 170, 44, fill=INK if i in (1, 2) else WHITE, border=INK, radius=8, width=2, alpha=a0, bg=CANVAS)
        draw_text(d, (rx + 85, sy + 34), r, size=15, color=CREAM_TEXT if i in (1, 2) else INK, alpha=a0, kind="mono_bold", anchor="mm", bg=INK if i in (1, 2) else WHITE)

    # Middle: Explicit Invariant (What) -> Deterministic Backpressure (How) -> Proof
    draw_node(
        d,
        sx + 22,
        sy + 78,
        280,
        196,
        "#2 Explicit Invariant (WHAT)",
        [
            "Written spec & INV-1:",
            "Every refund needs an",
            "idempotency_key and human",
            "approval when > $500.",
        ],
        fill=WHITE,
        border=INK,
        title_color=INK,
        line_color=INK,
        title_size=18,
        line_size=17,
        alpha=a1,
        bg=CANVAS,
    )
    draw_arrow(d, sx + 306, sy + 176, sx + 358, sy + 176, color=ACCENT, width=3, alpha=a2, bg=CANVAS)
    draw_node(
        d,
        sx + 362,
        sy + 78,
        286,
        196,
        "#3 Backpressure (HOW)",
        [
            "Automated enforcement:",
            "Types + Stage 1-5 CI",
            "tests + Brain policy",
            "reject violating PRs/RPCs.",
        ],
        fill=ACCENT_SOFT,
        border=ACCENT,
        title_color=ACCENT,
        line_color=INK,
        title_size=18,
        line_size=17,
        alpha=a2,
        bg=CANVAS,
    )
    draw_arrow(d, sx + 652, sy + 176, sx + 704, sy + 176, color=GREEN, width=3, alpha=a2, bg=CANVAS)
    draw_node(
        d,
        sx + 708,
        sy + 78,
        210,
        196,
        "Binary Verdict",
        [
            "PASS: CI-signed",
            "proof bundle.",
            "FAIL: blocked",
            "before merge.",
        ],
        fill=SAGE_SOFT,
        border=GREEN,
        title_color=GREEN,
        line_color=INK,
        title_size=18,
        line_size=17,
        alpha=a2,
        bg=CANVAS,
    )

    # Bottom: Adopt vs Do Not Adopt split
    draw_box(d, sx + 22, sy + 300, 440, 316, fill=SAGE_SOFT, border=GREEN, radius=12, width=2, alpha=a3, stripe=GREEN, bg=CANVAS)
    draw_pill(d, sx + 42, sy + 318, "ADOPT THIS ARCHITECTURE", fill=GREEN, fg=CREAM_TEXT, size=16, alpha=a3, h=28, bg=SAGE_SOFT)
    draw_bullet_items(
        d,
        sx + 42,
        sy + 360,
        402,
        [
            ("Multimodal ecosystems:", "UI + CLI + MCP + Automation sharing live state and policy."),
            ("Lean 1-5 engineer teams:", "Multi-year maintenance horizon where agent speed compounds."),
            ("Offline apps:", "Run local Brain on-device or explicit offline draft outbox + CAS."),
        ],
        size=18,
        alpha=a3,
        bullet_color=GREEN,
        bg=SAGE_SOFT,
        max_y=sy + 608,
        item_gap=10,
    )

    draw_box(d, sx + 480, sy + 300, 438, 316, fill=RED_SOFT, border=RED, radius=12, width=2, alpha=a3, stripe=RED, bg=CANVAS)
    draw_pill(d, sx + 500, sy + 318, "DO NOT ADOPT FOR", fill=RED, fg=CREAM_TEXT, size=16, alpha=a3, h=28, bg=RED_SOFT)
    draw_bullet_items(
        d,
        sx + 500,
        sy + 360,
        400,
        [
            ("Throwaway prototypes:", "Pre-PMF ideas you expect to discard next week."),
            ("One-off CLI utilities:", "Single-surface scripts or pure stateless libraries."),
            ("Simple CRUD web apps:", "Single web surface with zero CLI, MCP, or multi-service parity needs."),
        ],
        size=18,
        alpha=a3,
        bullet_color=RED,
        bg=RED_SOFT,
        max_y=sy + 608,
        item_gap=10,
    )


def draw_scene_03(c):
    """Scene 03 - Section 2: Golden Rules, Context Hygiene, Audits & Stage 1-5."""
    draw_scene_header(c, "SECTION 02  |  HARNESS & FIVE-STAGE TESTING", "Context Hygiene, Rotating Audits, and Stage 1-5 Proof")
    draw_three_cards(
        c,
        "<35% diet, audits, and Review Proof, Not Code",
        [
            ("Context Diet (<35%):", "First-class docstrings, Driver NEVER edits prod code, Drive to Clean Slate."),
            ("Calibrated Audits:", "Commit-delta skip on idle repos; Quality Gate needs N >= 10 (>10%) or >= 3 in 7d + clean reset."),
            ("Stage 1-5 Proof:", "TDD test-first + CI-signed Proof Artifacts (Lauren Tan: Review Proof, Not Code)."),
        ],
        "Ledger race fixed with Stage 3 proof",
        [
            ("Step 02 Red:", "Worker writes a failing Stage 3 deterministic sim test first for a ledger race in a fresh worktree."),
            ("Fix & Polish:", "Patches pure core/, refreshes docstrings, passes Stages 1-5."),
            ("Handoff:", "Ships CI-signed proof bundle instead of 600 raw diff lines for human review."),
        ],
        [
            ("Stop context rot:", "Keeping active sessions under 35% preserves reasoning across all 18 tested models."),
            ("Kill Proof Theater:", "TDD + CI-signed artifacts stop agents from writing tautological tests mirroring their own bugs."),
        ],
    )

    sx, sy, sw, sh = draw_schematic_frame(c, "CONTEXT CEILING, QUALITY GATE & FIVE-STAGE TESTING LADDER", alpha=c.at(0))
    d = c.d
    a0, a1, a2, a3 = c.at(0), c.at(1), c.at(2), c.at(3)

    # Context Meter Bar
    draw_box(d, sx + 22, sy + 12, 896, 106, fill=WHITE, border=INK, radius=10, width=2, alpha=a0, bg=CANVAS)
    draw_text(d, (sx + 40, sy + 24), "ACTIVE CONTEXT WINDOW BUDGET", size=17, color=INK_DARK, alpha=a0, kind="mono_bold", bg=WHITE)
    draw_pill(d, sx + 590, sy + 20, "DRIVER NEVER EDITS PROD CODE", fill=RED_SOFT, fg=RED, size=14, alpha=a0, pad_x=10, h=24, bg=WHITE)
    # Bar track
    bx, by, bw, bh = sx + 40, sy + 60, 856, 38
    d.rounded_rectangle([bx, by, bx + bw, by + bh], 8, fill=mix(RED_SOFT, BG, a0), outline=mix(RULE, BG, a0), width=1)
    sw35 = int(bw * 0.35)
    d.rounded_rectangle([bx, by, bx + sw35, by + bh], 8, fill=mix(GREEN, BG, a0))
    draw_text(d, (bx + sw35 / 2, by + bh / 2), "<35% SMART ZONE", size=16, color=CREAM_TEXT, alpha=a0, kind="mono_bold", anchor="mm", bg=GREEN)
    draw_text(d, (bx + sw35 + (bw - sw35) / 2, by + bh / 2), "CONTEXT ROT ZONE (Distractors & drift rise sharply)", size=16, color=RED, alpha=a0, kind="mono_bold", anchor="mm", bg=RED_SOFT)

    # Quality Gate & Audits strip
    draw_box(d, sx + 22, sy + 132, 896, 76, fill=AMBER_SOFT, border=AMBER, radius=10, width=2, alpha=a1, bg=CANVAS)
    draw_pill(d, sx + 38, sy + 144, "4 ROTATING AUDITS", fill=AMBER, fg=CREAM_TEXT, size=15, alpha=a1, h=26, bg=AMBER_SOFT)
    draw_text(d, (sx + 234, sy + 147), "Commit-delta gated (0 merges = skip)  |  Closed-enum ratchet tags", size=17, color=INK_DARK, alpha=a1, kind="sans_med", bg=AMBER_SOFT)
    draw_text(d, (sx + 38, sy + 179), "Quality Gate: N >= 10 & >10% reverts/roll-forwards, or >=3 in 7d -> clean reset", size=15, color=AMBER, alpha=a1, kind="mono_bold", bg=AMBER_SOFT)

    # Five-Stage Testing Ladder
    stages = [
        ("STAGE 1", "Unit + Co-located PBT", "Pure core/ logic, bounds, zero I/O (every save & PR)", GREEN),
        ("STAGE 2", "Integration + Sim-Drift", "Real deps + replay Stage 3 sim transcripts (every PR)", BLUE),
        ("STAGE 3", "Deterministic Sim", "1 PRNG seed drives faults across Simmed I/O seams", ACCENT),
        ("STAGE 4", "Agent Fuzzing", "3 bounded hunters probe stateful & authz Invariants", AMBER),
        ("STAGE 5", "Control-Plane Parity", "Fast PR API/CLI/MCP + nightly GUI + 1-dup red check", INK),
    ]
    for i, (tag, title, desc, col) in enumerate(stages):
        ry = sy + 224 + i * 64
        hl = (c.beat() == 2 and i == 2)
        draw_box(d, sx + 22, ry, 718, 54, fill=ACCENT_SOFT if hl else WHITE, border=col if hl else RULE, radius=9, width=3 if hl else 2, alpha=a2, bg=CANVAS)
        draw_pill(d, sx + 34, ry + 12, tag, fill=col, fg=CREAM_TEXT, size=15, alpha=a2, pad_x=10, h=30, bg=WHITE)
        draw_text(d, (sx + 148, ry + 8), title, size=18, color=INK_DARK, alpha=a2, kind="sans_bold", bg=ACCENT_SOFT if hl else WHITE)
        draw_text(d, (sx + 148, ry + 30), desc, size=16, color=MUTE, alpha=a2, kind="sans", bg=ACCENT_SOFT if hl else WHITE)

    # Right Rail: Downward Ratchet + CI-Signed Proof
    draw_box(d, sx + 756, sy + 224, 162, 310, fill=SAGE_SOFT, border=GREEN, radius=10, width=2, alpha=a3, bg=CANVAS)
    draw_text(d, (sx + 837, sy + 252), "RATCHET", size=17, color=GREEN, alpha=a3, kind="mono_bold", anchor="mm", bg=SAGE_SOFT)
    draw_text(d, (sx + 837, sy + 274), "DOWNWARD", size=17, color=GREEN, alpha=a3, kind="mono_bold", anchor="mm", bg=SAGE_SOFT)
    draw_arrow(d, sx + 837, sy + 448, sx + 837, sy + 304, color=GREEN, width=4, alpha=a3, bg=SAGE_SOFT)
    draw_wrapped(d, sx + 768, sy + 458, 138, "Lock Stage 4-5 findings into Stage 1-3 CI", size=16, color=INK, alpha=a3, line_gap=4, bg=SAGE_SOFT)

    # Bottom Proof Banner
    draw_box(d, sx + 22, sy + 550, 896, 68, fill=INK, border=INK_DARK, radius=10, width=2, alpha=a3, bg=CANVAS)
    draw_text(
        d,
        (sx + 470, sy + 584),
        "Step 02 TDD Red -> Stages 1-5 Green -> CI-Signed Proof -> Human Reviews Core",
        size=16,
        color=CREAM_TEXT,
        alpha=a3,
        kind="mono_bold",
        anchor="mm",
        bg=INK,
    )


def draw_scene_04(c):
    """Scene 04 - Section 3: Ticketing & Runbook Methodology."""
    draw_scene_header(c, "SECTION 03  |  TICKETING & RUNBOOK", "Vertical Tickets, Atomic Claims, and the 13-Step Runbook")
    draw_three_cards(
        c,
        "Clear tickets, CAS claims, and 13 ordered steps",
        [
            ("Shape & Execute:", "Humans shape vertical slices (ticket_type, tier, owned_paths); agents own delivery end to end."),
            ("Claim & Fence:", "Atomic refs/claims/<id> (180s heartbeat); server branch protection is the real write fence."),
            ("13 Steps & Merge:", "Step 02 TDD, Step 04 pre-PR hygiene/docstrings, Step 11 teardown, Step 12 close, Step 13 proof."),
        ],
        "3 parallel Workers + batched hub file",
        [
            ("Parallel DAG:", "3 Workers execute disjoint authz, billing, and metrics tickets simultaneously in isolated worktrees."),
            ("Hub-File Batch:", "One shared protocol registry update batches cleanly right behind the wave."),
            ("Zero Thrash:", "Warm worktrees repair minor conflicts without cold-restarting Step 01."),
        ],
        [
            ("Fleet velocity:", "A 1-5 engineer team ships concurrently without colliding branches or stale PR backlogs."),
            ("Safe autonomy:", "3 Merge Authority levels + SEV-1 Hotfix (24h ratchet backfill) match ceremony to blast radius."),
        ],
    )

    sx, sy, sw, sh = draw_schematic_frame(c, "CONTINUOUS DAG, REORDERED 13-STEP RUNBOOK & MERGE AUTHORITY", alpha=c.at(0))
    d = c.d
    a0, a1, a2, a3 = c.at(0), c.at(1), c.at(2), c.at(3)

    # Top: Hub-File-Aware Parallel DAG (Workers + CAS appear Beat 0; Hub-file + Train Beat 2)
    draw_text(d, (sx + 22, sy + 10), "HUB-FILE-AWARE CONTINUOUS DAG DISPATCH", size=16, color=MUTE, alpha=a0, kind="mono_bold", bg=CANVAS)
    lanes = [
        ("Worker 1: ENG-141", "units/authz/**", "CAS lease OK", INK),
        ("Worker 2: ENG-142", "units/billing/**", "CAS lease OK", ACCENT),
        ("Worker 3: ENG-143", "units/metrics/**", "CAS lease OK", BLUE),
    ]
    for i, (wt, paths, st, col) in enumerate(lanes):
        ly = sy + 36 + i * 56
        draw_box(d, sx + 22, ly, 434, 46, fill=WHITE, border=col, radius=8, width=2, alpha=a0, bg=CANVAS)
        draw_text(d, (sx + 36, ly + 12), wt, size=17, color=col, alpha=a0, kind="sans_bold", bg=WHITE)
        draw_text(d, (sx + 204, ly + 13), paths, size=16, color=INK, alpha=a0, kind="mono", bg=WHITE)
        draw_arrow(d, sx + 458, ly + 23, sx + 536, sy + 115 + (i - 1) * 26, color=col, width=3, alpha=a2, bg=CANVAS)

    draw_node(d, sx + 540, sy + 52, 184, 128, "Hub-File Ticket", ["Batched cleanly", "between waves", "(0 collisions)"], fill=AMBER_SOFT, border=AMBER, title_color=AMBER, line_color=INK, title_size=17, line_size=15, alpha=a2, bg=CANVAS)
    draw_arrow(d, sx + 726, sy + 116, sx + 762, sy + 116, color=GREEN, width=3, alpha=a2, bg=CANVAS)
    draw_node(d, sx + 766, sy + 52, 152, 128, "Merge Train", ["Branch fence", "+ CI proof", "+ warm repair"], fill=SAGE_SOFT, border=GREEN, title_color=GREEN, line_color=INK, title_size=17, line_size=15, alpha=a2, bg=CANVAS)

    # Middle: Reordered 13-Step Runbook Grid (4 Phases)
    draw_text(d, (sx + 22, sy + 216), "REORDERED 13-STEP RUNBOOK (NO POST-MERGE EDITS)", size=16, color=MUTE, alpha=a1, kind="mono_bold", bg=CANVAS)
    phases = [
        ("A. PLAN & TEST-FIRST", INK, WHITE, [
            "01  Plan scope & INV-1..N",
            "02  Worktree + TDD Red First",
        ]),
        ("B. BUILD, POLISH & PROVE", ACCENT, ACCENT_SOFT, [
            "03  Minimal fix in owned_paths",
            "04  Pre-PR Hygiene & Docstrings",
            "05  Verify Stages 1-5 (<=3 tries)",
        ]),
        ("C. REVIEW, MERGE & SHIP", BLUE, BLUE_SOFT, [
            "06  CI Proof + 4 Review Lenses",
            "07  Fix findings + ratchet tags",
            "08-10  Merge, Deploy, Monitor",
        ]),
        ("D. TEARDOWN & HANDOFF", GREEN, SAGE_SOFT, [
            "11  Teardown WT, branch, DB",
            "12  0-tok Ratchet Close CLI",
            "13  Human Proof Review + Release",
        ]),
    ]
    for i, (ptitle, col, bgc, lines) in enumerate(phases):
        px = sx + 22 + (i % 2) * 456
        py = sy + 244 + (i // 2) * 124
        draw_box(d, px, py, 440, 112, fill=bgc, border=col, radius=10, width=2, alpha=a1, stripe=col, bg=CANVAS)
        draw_text(d, (px + 18, py + 10), ptitle, size=15, color=col, alpha=a1, kind="mono_bold", bg=bgc)
        for j, ln in enumerate(lines):
            draw_text(d, (px + 18, py + 34 + j * 24), ln, size=16, color=INK_DARK, alpha=a1, kind="mono", bg=bgc)

    # Bottom: 3 Merge Authority Levels + Hotfix
    draw_text(d, (sx + 22, sy + 502), "MERGE AUTHORITY (DECOUPLED FROM DEPLOY)  &  SEV-1 HOTFIX", size=16, color=MUTE, alpha=a3, kind="mono_bold", bg=CANVAS)
    levels = [
        ("Restrictive", "Human merges all", INK, WHITE),
        ("Branch Dominion", "Agent->epic; Human->main", BLUE, BLUE_SOFT),
        ("Free Rein", "Agent->main w/ CI proof", GREEN, SAGE_SOFT),
        ("SEV-1 Hotfix", "Break-glass + 24h ratchet", RED, RED_SOFT),
    ]
    for i, (lt, ld, col, bgc) in enumerate(levels):
        lx = sx + 22 + i * 228
        draw_node(d, lx, sy + 530, 214, 86, lt, [ld], fill=bgc, border=col, title_color=col, line_color=INK, title_size=17, line_size=15, alpha=a3, bg=CANVAS)


def draw_scene_05(c):
    """Scene 05 - Section 4: Supply Chain Discipline & Stack Consolidation."""
    draw_scene_header(c, "SECTION 04  |  SUPPLY CHAIN & CONSOLIDATION", "One Primary Language, Conscious Build-vs-Trust, Exact Pins")
    draw_three_cards(
        c,
        "Consolidate language, own subsystems, lock externals",
        [
            ("1 Primary Language:", "Share one toolchain, lockfile, CVE pipeline, and sim harness across the ecosystem."),
            ("Build vs. Trust:", "Hand-roll modular subsystems to shed transitive bloat; NEVER hand-roll 5 Core + 7 Subtle security traps."),
            ("Hard Locks & Egress:", "CODEOWNERS on manifests + lockfiles, blocked install scripts, Zero-Day KEV bypass, Zone 1 Egress Allowlist."),
        ],
        "Own scheduler; pin RFC 8785 JCS",
        [
            ("Build first-party:", "Hand-roll a clean modular task scheduler instead of pulling 40 npm packages."),
            ("Pin critical security:", "Pin 1 audited library for RFC 8785 JCS canonical JSON under CODEOWNERS."),
            ("Block installs:", "Disable postinstall hooks and block live Worker package installs."),
        ],
        [
            ("Defeat slopsquatting:", "Blocks 19.7% LLM package hallucinations and silent postinstall compromises."),
            ("Lower maintenance tax:", "One language + zero transitive sprawl keeps a 1-5 engineer team fast and auditable."),
        ],
    )

    sx, sy, sw, sh = draw_schematic_frame(c, "BUILD-VS-TRUST BOUNDARY, 7 SUBTLE TRAPS & THREE-ZONE TRUST", alpha=c.at(0))
    d = c.d
    a0, a1, a2, a3 = c.at(0), c.at(1), c.at(2), c.at(3)

    # Top Left: Build Deliberately
    draw_box(d, sx + 22, sy + 14, 386, 294, fill=SAGE_SOFT, border=GREEN, radius=10, width=2, alpha=a0, stripe=GREEN, bg=CANVAS)
    draw_pill(d, sx + 40, sy + 28, "BUILD DELIBERATELY", fill=GREEN, fg=CREAM_TEXT, size=15, alpha=a0, h=26, bg=SAGE_SOFT)
    draw_bullet_items(
        d,
        sx + 40,
        sy + 66,
        352,
        [
            ("1 Primary Language:", "Brain, Services, CLI, and tests share one stack."),
            ("Stdlib / OS first:", "Zero external deps whenever stdlib fits."),
            ("Own modular units:", "No artificial LOC cap; shed transitive trees."),
            ("No shadow vendoring:", "Never copy-paste untracked third-party files."),
        ],
        size=17,
        alpha=a0,
        bullet_color=GREEN,
        bg=SAGE_SOFT,
        max_y=sy + 300,
        item_gap=8,
    )

    # Top Right: 7 Subtle Security-Critical Never-Hand-Roll Domains (+ 5 Core)
    draw_box(d, sx + 426, sy + 14, 492, 294, fill=RED_SOFT, border=RED, radius=10, width=2, alpha=a1, stripe=RED, bg=CANVAS)
    draw_pill(d, sx + 444, sy + 28, "7 SUBTLE NEVER-HAND-ROLL (+5 CORE)", fill=RED, fg=CREAM_TEXT, size=15, alpha=a1, h=26, bg=RED_SOFT)
    traps = [
        "1. SSRF URL & IP canonicalization",
        "2. Unicode / bidi / path traversal",
        "3. RFC 8785 JCS canonical JSON",
        "4. Untrusted regex (ReDoS)",
        "5. Fixed-point money & rounding",
        "6. IANA / DST timezone math",
        "7. HTTP / YAML / SQL / CSV parsers",
    ]
    for i, tr in enumerate(traps):
        draw_text(d, (sx + 446, sy + 64 + i * 28), tr, size=17, color=INK_DARK, alpha=a1, kind="mono", bg=RED_SOFT)
    draw_text(d, (sx + 446, sy + 272), "+ 5 Core: Crypto, TLS, OIDC/OAuth, ACID DB, Codecs", size=15, color=RED, alpha=a1, kind="sans_bold", bg=RED_SOFT)

    # Middle: Pinning Strip
    draw_box(d, sx + 22, sy + 324, 896, 66, fill=WHITE, border=INK, radius=10, width=2, alpha=a2, bg=CANVAS)
    pins = [
        ("=1.2.3 Exact Pin", INK, CREAM_TEXT),
        ("CODEOWNERS (Man+Lock)", ACCENT, CREAM_TEXT),
        ("--ignore-scripts", RED, CREAM_TEXT),
        ("40-ch Git SHA", BLUE, CREAM_TEXT),
        ("Zero-Day KEV Bypass", AMBER, CREAM_TEXT),
    ]
    px = sx + 34
    for lbl, fc, fg in pins:
        px, _ = draw_pill(d, px, sy + 341, lbl, fill=fc, fg=fg, size=14, alpha=a2, pad_x=11, h=32, bg=WHITE)
        px += 10

    # Bottom: Three-Zone Separation with Explicit Egress Allowlist
    draw_text(d, (sx + 22, sy + 410), "THREE-ZONE SEPARATION + EXPLICIT RUNTIME EGRESS ALLOWLIST", size=16, color=MUTE, alpha=a3, kind="mono_bold", bg=CANVAS)
    zones = [
        ("Zone 2: Fetch", ["Ephemeral sandbox", "0 secrets, no scripts", "Pinned registries only"], AMBER, AMBER_SOFT),
        ("Zone 3: Verify", ["100% offline check", "SHA-256 + CVE / KEV", "SLSA / Sigstore verify"], BLUE, BLUE_SOFT),
        ("Zone 1: Run", ["0 registry egress", "Explicit Egress Allowlist", "Audited outbound mesh"], GREEN, SAGE_SOFT),
    ]
    for i, (zt, zl, col, bgc) in enumerate(zones):
        zx = sx + 22 + i * 308
        draw_node(d, zx, sy + 438, 280, 178, zt, zl, fill=bgc, border=col, title_color=col, line_color=INK, title_size=20, line_size=17, alpha=a3, bg=CANVAS)
        if i < 2:
            draw_arrow(d, zx + 282, sy + 527, zx + 306, sy + 527, color=col, width=4, alpha=a3, bg=CANVAS)


def draw_scene_06(c):
    """Scene 06 - Section 5: Recursive Modular Microsystems & Replaceable Architecture."""
    draw_scene_header(c, "SECTION 05  |  MODULAR MICROSYSTEMS", "Recursive Modularity, Pure Cores, and Clean Replacements")
    draw_three_cards(
        c,
        "Recursive seams, pure cores, and freedom to redesign",
        [
            ("All the Way Down:", "System -> Subsystem -> Submodule -> Function (sized by responsibility + <35% working-set fit)."),
            ("Pure Core + Simmed I/O:", "Keep critical paths pure for human audit; welcome extra transport-edge simmed I/O seams."),
            ("Replace & Redesign:", "Legacy-behavior audit (Preserve vs Redesign), 1 chronological migrations/ folder, expand-contract."),
        ],
        "Zero-downtime billing engine swap",
        [
            ("Read History:", "Inspect linear migrations/0001..0014 and classify old quirks (Preserve vs Redesign)."),
            ("Clean-Room Build:", "Isolate pure fee math in core/ behind build-time simmed I/O seams."),
            ("Canary Cutover:", "Expand schema, compare release_track=canary metrics, contract & delete incumbent."),
        ],
        [
            ("Replaceable blocks:", "Every subsystem stays small and explicit enough to rebuild without collateral damage."),
            ("Never lock in bugs:", "Freedom to intentionally redesign avoids preserving broken legacy quirks forever."),
        ],
    )

    sx, sy, sw, sh = draw_schematic_frame(c, "RECURSIVE SEAMS, LINEAR MIGRATIONS & 6-STEP REPLACEABILITY", alpha=c.at(0))
    d = c.d
    a0, a1, a2, a3 = c.at(0), c.at(1), c.at(2), c.at(3)

    # Top Left: Nested Recursive Modularity Diagram
    draw_box(d, sx + 22, sy + 14, 464, 304, fill=WHITE, border=INK, radius=12, width=2, alpha=a0, bg=CANVAS)
    draw_text(d, (sx + 38, sy + 24), "SYSTEM  (Services Behind Brain)", size=16, color=INK_DARK, alpha=a0, kind="mono_bold", bg=WHITE)

    draw_box(d, sx + 38, sy + 54, 432, 248, fill=CANVAS, border=BLUE, radius=10, width=2, alpha=a0, bg=WHITE)
    draw_text(d, (sx + 54, sy + 64), "SUBSYSTEM  (units/billing-ledger/)", size=16, color=BLUE, alpha=a0, kind="mono_bold", bg=CANVAS)

    draw_box(d, sx + 54, sy + 94, 214, 192, fill=SAGE_SOFT, border=GREEN, radius=9, width=2, alpha=a0, bg=CANVAS)
    draw_text(d, (sx + 68, sy + 104), "PURE CORE/", size=16, color=GREEN, alpha=a0, kind="mono_bold", bg=SAGE_SOFT)
    draw_wrapped(d, sx + 68, sy + 130, 186, "Zero I/O. Fee math, authz, limits. Dead-simple for humans to audit.", size=16, color=INK, alpha=a0, line_gap=4, bg=SAGE_SOFT)
    draw_box(d, sx + 68, sy + 226, 186, 46, fill=WHITE, border=GREEN, radius=6, width=1, alpha=a0, bg=SAGE_SOFT)
    draw_text(d, (sx + 161, sy + 249), "Functions + Docstrings", size=15, color=INK_DARK, alpha=a0, kind="sans_bold", anchor="mm", bg=WHITE)

    draw_box(d, sx + 280, sy + 94, 174, 192, fill=ACCENT_SOFT, border=ACCENT, radius=9, width=2, alpha=a1, bg=CANVAS)
    draw_text(d, (sx + 294, sy + 104), "SIMMED I/O", size=16, color=ACCENT, alpha=a1, kind="mono_bold", bg=ACCENT_SOFT)
    draw_wrapped(d, sx + 294, sy + 130, 148, "Clock, DB, Net, RNG behind thin seams. Build-time real vs sim.", size=16, color=INK, alpha=a1, line_gap=4, bg=ACCENT_SOFT)
    draw_pill(d, sx + 294, sy + 244, "WELCOME SEAMS", fill=ACCENT, fg=CREAM_TEXT, size=13, alpha=a1, pad_x=10, h=24, bg=ACCENT_SOFT)

    # Top Right: Single Chronological migrations/ + Legacy Audit
    draw_box(d, sx + 504, sy + 14, 414, 174, fill=WHITE, border=INK, radius=10, width=2, alpha=a1, bg=CANVAS)
    draw_text(d, (sx + 522, sy + 26), "CHRONOLOGICAL migrations/", size=16, color=INK_DARK, alpha=a1, kind="mono_bold", bg=WHITE)
    migs = [
        ("0001_init.sql", "Linear history, 1 folder", MUTE),
        ("0013_expand_v2.sql", "Additive expand (v1 + v2)", GREEN),
        ("0014_contract_v1.sql", "Drop legacy post-soak", ACCENT),
    ]
    for i, (mf, md, col) in enumerate(migs):
        my = sy + 60 + i * 38
        draw_text(d, (sx + 520, my), mf, size=15, color=col, alpha=a1, kind="mono_bold", bg=WHITE)
        draw_text(d, (sx + 722, my + 1), md, size=14, color=INK, alpha=a1, kind="sans", bg=WHITE)

    draw_box(d, sx + 504, sy + 202, 414, 116, fill=AMBER_SOFT, border=AMBER, radius=10, width=2, alpha=a3, bg=CANVAS)
    draw_text(d, (sx + 520, sy + 214), "LEGACY-BEHAVIOR AUDIT", size=16, color=AMBER, alpha=a3, kind="mono_bold", bg=AMBER_SOFT)
    px_aud, _ = draw_pill(d, sx + 520, sy + 245, "Preserve in CDC", fill=GREEN, fg=CREAM_TEXT, size=14, alpha=a3, pad_x=11, h=28, bg=AMBER_SOFT)
    draw_pill(d, px_aud + 10, sy + 245, "Intentionally Redesign", fill=ACCENT, fg=CREAM_TEXT, size=14, alpha=a3, pad_x=11, h=28, bg=AMBER_SOFT)
    draw_text(d, (sx + 520, sy + 286), "Clean-room Worker reads spec + tests, never legacy debt", size=14, color=INK, alpha=a3, kind="sans", bg=AMBER_SOFT)

    # Bottom: 6-Step Replaceability Loop
    draw_text(d, (sx + 22, sy + 338), "6-STEP AI-ERA REPLACEABILITY PROTOCOL", size=16, color=MUTE, alpha=a2, kind="mono_bold", bg=CANVAS)
    top_row = [
        ("1. Legacy Audit", ["Preserve vs Redesign", "Update CDC & INV"], INK, WHITE),
        ("2. Baselines", ["QueryMetrics p50/p99", "Golden I/O capture"], BLUE, BLUE_SOFT),
        ("3. Clean-Room", ["Contract + seams only", "Fresh <35% Worker"], ACCENT, ACCENT_SOFT),
    ]
    bot_row = [
        ("6. Delete Old", ["Contract schema", "Zero dead shims"], GREEN, SAGE_SOFT),
        ("5. Canary Swap", ["Expand migration", "release_track=canary"], AMBER, AMBER_SOFT),
        ("4. Verify Build", ["CDC + Stage 2-4", "Sim-drift & diff check"], BLUE, BLUE_SOFT),
    ]
    xs = [sx + 22, sx + 328, sx + 634]
    cw = 282
    for i, (t, ls, col, bgc) in enumerate(top_row):
        draw_node(d, xs[i], sy + 366, cw, 108, t, ls, fill=bgc, border=col, title_color=col, line_color=INK, title_size=18, line_size=16, alpha=a2, bg=CANVAS)
        if i < 2:
            draw_arrow(d, xs[i] + cw + 4, sy + 420, xs[i + 1] - 4, sy + 420, color=INK, width=3, alpha=a2, bg=CANVAS)
    draw_arrow(d, xs[2] + cw // 2, sy + 478, xs[2] + cw // 2, sy + 506, color=ACCENT, width=3, alpha=a2, bg=CANVAS)
    for i, (t, ls, col, bgc) in enumerate(bot_row):
        draw_node(d, xs[i], sy + 510, cw, 108, t, ls, fill=bgc, border=col, title_color=col, line_color=INK, title_size=18, line_size=16, alpha=a2, bg=CANVAS)
        if i < 2:
            draw_arrow(d, xs[i + 1] - 4, sy + 564, xs[i] + cw + 4, sy + 564, color=GREEN if i == 0 else ACCENT, width=3, alpha=a2, bg=CANVAS)


def draw_scene_07(c):
    """Scene 07 - Section 6: The Control Plane - Brain and Nerves."""
    draw_scene_header(c, "SECTION 06  |  THE CONTROL PLANE", "The Brain and Nerves: Active Coordinator, Versioned Kernel")
    draw_three_cards(
        c,
        "Active heartbeat Brain, versioned 18-RPC kernel",
        [
            ("Active Heartbeat Brain:", "Always-on rendezvous point with Active-Standby HA failover and LKG Static Stability."),
            ("Protocol-Agnostic Nerves:", "Bidirectional RPC (<=256 KiB), thin Browser Edge Adapter, bounded max_reaction_depth."),
            ("Versioned 4+1 Kernel:", "Change-logged Service, Config, State, Log + optional OpenStream (18 RPCs total)."),
        ],
        "Missed heartbeat + 4K OpenStream",
        [
            ("Health & Failover:", "Service misses heartbeats -> Brain detects immediately and fails over while LKG keeps steady reads alive."),
            ("Bulk Data Plane:", "4K transfer calls OpenStream (StreamAllocate -> 30s WSS_TICKET) at 0% Brain bytes."),
            ("Zero Stalls:", "Control heartbeats never suffer head-of-line blocking."),
        ],
        [
            ("End spaghetti:", "Eliminates point-to-point service wiring and gives humans and agents one nerve center."),
            ("Bounded blast radius:", "Loop guardrails, circuit breakers, and Static Stability contain failures cleanly."),
        ],
    )

    sx, sy, sw, sh = draw_schematic_frame(c, "VERSIONED 18-RPC KERNEL  &  DUAL-PLANE HA TOPOLOGY", alpha=c.at(0))
    d = c.d
    a0, a1, a2, a3 = c.at(0), c.at(1), c.at(2), c.at(3)

    # Top: Versioned 4 Core Primitives + Optional OpenStream (18 RPCs)
    draw_box(d, sx + 22, sy + 12, 896, 232, fill=WHITE, border=INK, radius=10, width=2, alpha=a1, bg=CANVAS)
    draw_text(d, (sx + 40, sy + 24), "VERSIONED & CHANGE-LOGGED KERNEL (18 CANONICAL RPCs)", size=16, color=INK_DARK, alpha=a1, kind="mono_bold", bg=WHITE)
    prims = [
        ("Service (6)", "ControlSession, Discover, GetManifest, Invoke, GetOperation, Lifecycle", INK),
        ("Config  (4)", "ConfigGet, ConfigSet, ConfigUndo, ConfigConvergence", BLUE),
        ("State   (3)", "PublishState, WatchState, ManageLease", AMBER),
        ("Log     (4)", "QueryLogs, QueryAudit, QueryMetrics, ExportReplayBundle", ACCENT),
        ("Stream  (1)", "Optional OpenStream (StreamAllocate -> 30s FD / QUIC / WSS_TICKET)", GREEN),
    ]
    for i, (pt, pd, col) in enumerate(prims):
        py = sy + 56 + i * 36
        draw_pill(d, sx + 40, py, pt, fill=col, fg=CREAM_TEXT, size=14, alpha=a1, pad_x=10, h=26, bg=WHITE)
        draw_text(d, (sx + 186, py + 4), pd, size=16, color=INK, alpha=a1, kind="sans_med", bg=WHITE)

    # Bottom: Active-Standby HA Brain + Edge Adapter + Out-of-Band Stream
    draw_box(d, sx + 22, sy + 260, 896, 358, fill=WHITE, border=RULE, radius=10, width=2, alpha=a0, bg=CANVAS)
    draw_text(d, (sx + 40, sy + 272), "CONTROL PLANE (<=256 KiB) VS. OUT-OF-BAND DATA PLANE", size=16, color=MUTE, alpha=a0, kind="mono_bold", bg=WHITE)

    # Left: Browser -> Edge Adapter + CLI/MCP
    draw_node(d, sx + 40, sy + 308, 198, 76, "Browser -> Edge", ["Zero domain logic", "Cookie/CSRF -> ctx"], fill=BLUE_SOFT, border=BLUE, title_color=BLUE, line_color=INK, title_size=16, line_size=14, alpha=a0, bg=WHITE)
    draw_node(d, sx + 40, sy + 398, 198, 76, "CLI / MCP / Auto", ["Thin clients", "Single rendezvous"], fill=CANVAS, border=INK, title_color=INK, line_color=MUTE, title_size=16, line_size=14, alpha=a0, bg=WHITE)
    draw_arrow(d, sx + 240, sy + 346, sx + 306, sy + 368, color=INK, width=3, alpha=a0, bg=WHITE)
    draw_arrow(d, sx + 240, sy + 436, sx + 306, sy + 412, color=INK, width=3, alpha=a0, bg=WHITE)

    # Center: Active Leader + Hot Standby
    draw_box(d, sx + 310, sy + 304, 306, 134, fill=INK, border=INK_DARK, radius=10, width=2, alpha=a0, bg=WHITE)
    draw_text(d, (sx + 463, sy + 328), "Active Brain Leader", size=20, color=CREAM_TEXT, alpha=a0, kind="sans_bold", anchor="mm", bg=INK)
    draw_text(d, (sx + 463, sy + 356), "Active Heartbeats | Circuit 5/10s", size=15, color=SAGE, alpha=a0, kind="mono", anchor="mm", bg=INK)
    draw_text(d, (sx + 463, sy + 382), "max_reaction_depth=3 + causal_chain", size=14, color=CREAM_TEXT, alpha=a0, kind="mono", anchor="mm", bg=INK)
    draw_text(d, (sx + 463, sy + 410), "3-Gate Admission Test on new ops", size=14, color=AMBER_SOFT, alpha=a0, kind="sans", anchor="mm", bg=INK)

    draw_node(d, sx + 310, sy + 450, 306, 62, "Hot Standby Brain", ["Sub-sec lease failover + brain_epoch++"], fill=AMBER_SOFT, border=AMBER, title_color=AMBER, line_color=INK, title_size=16, line_size=14, alpha=a2, bg=WHITE)
    draw_arrow(d, sx + 463, sy + 448, sx + 463, sy + 438, color=AMBER, width=2, alpha=a2, bg=WHITE)

    # Right: Services with LKG
    draw_arrow(d, sx + 618, sy + 368, sx + 694, sy + 352, color=ACCENT, width=3, alpha=a2, bg=WHITE, both=True)
    draw_arrow(d, sx + 618, sy + 392, sx + 694, sy + 442, color=ACCENT, width=3, alpha=a2, bg=WHITE, both=True)
    draw_node(d, sx + 698, sy + 308, 200, 78, "Service A (Healthy)", ["LKG cache (0600)", "Steady reads survive"], fill=SAGE_SOFT, border=GREEN, title_color=GREEN, line_color=INK, title_size=16, line_size=14, alpha=a2, bg=WHITE)
    draw_node(d, sx + 698, sy + 400, 200, 78, "Service B (Missed HB)", ["Marked DEGRADED", "Breaker trips cleanly"], fill=RED_SOFT, border=RED, title_color=RED, line_color=INK, title_size=16, line_size=14, alpha=a2, bg=WHITE)

    # Bottom Direct Out-of-Band Stream Arc
    if a2 > 0:
        gcol = mix(GREEN, BG, a2)
        d.line([(sx + 138, sy + 478), (sx + 138, sy + 556), (sx + 798, sy + 556), (sx + 798, sy + 482)], fill=gcol, width=4)
        d.polygon([(sx + 138, sy + 476), (sx + 130, sy + 490), (sx + 146, sy + 490)], fill=gcol)
        d.polygon([(sx + 798, sy + 480), (sx + 790, sy + 494), (sx + 806, sy + 494)], fill=gcol)
        draw_box(d, sx + 166, sy + 534, 604, 44, fill=SAGE_SOFT, border=GREEN, radius=8, width=2, alpha=a2, bg=WHITE)
        draw_text(d, (sx + 468, sy + 556), "OpenStream Direct Data: 4K / SHM / WSS_TICKET (0% Brain Bytes)", size=14, color=GREEN, alpha=a2, kind="mono_bold", anchor="mm", bg=SAGE_SOFT)

    draw_text(d, (sx + 468, sy + 596), "Static Stability: Open streams + LKG cached services keep serving across Brain restarts", size=16, color=INK, alpha=a3, kind="sans_med", anchor="mm", bg=WHITE)


def draw_scene_08(c):
    """Scene 08 - Section 7: Unified Database Family for State & Live Configuration."""
    draw_scene_header(c, "SECTION 07  |  STATE & LIVE CONFIGURATION", "Unified Database Family and Two-Phase Live Convergence")
    draw_three_cards(
        c,
        "Unified DB family, document scope, and ACK/NACK",
        [
            ("Product-Agnostic DB:", "Capabilities over rigid SQL DDL; exclusive brain_control, private svc_<name>, 0 Surface DB drivers."),
            ("Document Convergence:", "Scope by (env, service_id, document); monotonic R+1 fences; converged last_known_good_rev."),
            ("Safe Undo & Secrets:", "UNDO_CONFLICT on interleaved edits; <=192 KiB cap; versioned secret://path#v3 + offline LKG."),
        ],
        "billing.limits rev 42 NACK & undo guard",
        [
            ("Push Rev 42:", "Brain validates schema/secrets, commits rev 42 (SAVED), and pushes over ControlSession."),
            ("1 Replica NACKs:", "Replica B keeps LKG; last_known_good_rev holds at 41 with zero rollback flap storm."),
            ("Safe Undo:", "Concurrent rev 43 triggers UNDO_CONFLICT instead of silently erasing operator edits."),
        ],
        [
            ("No YAML restarts:", "Live, auditable config replaces brittle restart-to-reconfigure files across the fleet."),
            ("Saved != Applied:", "Two-phase ACK/NACK and monotonic R+1 fencing prevent stale overwrites and silent drift."),
        ],
    )

    sx, sy, sw, sh = draw_schematic_frame(c, "STORAGE ISOLATION  &  TWO-PHASE LIVE CONFIG CONVERGENCE", alpha=c.at(0))
    d = c.d
    a0, a1, a2, a3 = c.at(0), c.at(1), c.at(2), c.at(3)

    # Top Row: 3 Isolated Logical Stores
    stores = [
        ("brain_control", ["Brain-only brain_rw", "Config, Leases, Policy", "0 Surface DB drivers"], INK, WHITE),
        ("svc_<name>", ["Private per-Service", "Zero cross-unit SQL", "Own migrations/"], GREEN, SAGE_SOFT),
        ("brain_telemetry", ["Isolated OTLP store", "WORM audit_events", "Never stalls control"], BLUE, BLUE_SOFT),
    ]
    for i, (st, sl, col, bgc) in enumerate(stores):
        dx = sx + 22 + i * 304
        draw_node(d, dx, sy + 12, 288, 120, st, sl, fill=bgc, border=col, title_color=col, line_color=INK, title_size=18, line_size=15, alpha=a0, bg=CANVAS)

    # Bottom: 4-Stage Live Convergence Flow (billing.limits rev 42)
    draw_box(d, sx + 22, sy + 148, 896, 470, fill=WHITE, border=RULE, radius=10, width=2, alpha=a1, bg=CANVAS)
    draw_text(d, (sx + 40, sy + 162), "LIVE CONVERGENCE FLOW: document = \"billing.limits\"", size=16, color=ACCENT, alpha=a1, kind="mono_bold", bg=WHITE)

    steps = [
        (
            "1. Validate & Commit",
            "Idempotency-Before-CAS -> Schema + <=192 KiB + secret://#v3 -> ACID Commit rev 42 (SAVED)",
            INK,
            CANVAS,
            a1,
        ),
        (
            "2. Post-Commit Push",
            "Brain emits ConfigPush(doc=\"billing.limits\", rev=42) over active ControlSession",
            BLUE,
            BLUE_SOFT,
            a2,
        ),
        (
            "3. Two-Phase ACK/NACK",
            "Replica A: OUTCOME_ACK (rev 42 APPLIED)   |   Replica B: OUTCOME_NACK (keeps LKG 41)",
            ACCENT,
            ACCENT_SOFT,
            a2,
        ),
        (
            "4. Guard & Safe Undo",
            "last_known_good_rev stays 41 (no flap storm)  |  Interleaved rev 43 -> UNDO_CONFLICT",
            GREEN,
            SAGE_SOFT,
            a3,
        ),
    ]
    for i, (stitle, sdesc, col, bgc, sa) in enumerate(steps):
        ry = sy + 200 + i * 94
        draw_box(d, sx + 40, ry, 860, 74, fill=bgc, border=col, radius=10, width=2, alpha=sa, stripe=col, bg=WHITE)
        draw_pill(d, sx + 56, ry + 22, stitle, fill=col, fg=CREAM_TEXT, size=14, alpha=sa, pad_x=10, h=28, bg=bgc)
        draw_wrapped(d, sx + 278, ry + 14, 608, sdesc, size=17, color=INK_DARK, alpha=sa, kind="sans_med", line_gap=5, bg=bgc)
        if i < 3 and steps[i + 1][4] > 0:
            draw_arrow(d, sx + 150, ry + 76, sx + 150, ry + 92, color=col, width=3, alpha=steps[i + 1][4], bg=WHITE)

    # Footer capability pills
    draw_pill(d, sx + 40, sy + 576, "Kleppmann R+1 Fence", fill=INK, fg=CREAM_TEXT, size=14, alpha=a3, h=28, bg=WHITE)
    draw_pill(d, sx + 244, sy + 576, "Plaintext Secrets Rejected", fill=RED, fg=CREAM_TEXT, size=14, alpha=a3, h=28, bg=WHITE)
    draw_pill(d, sx + 506, sy + 576, "Encrypted Offline LKG Boot", fill=GREEN, fg=CREAM_TEXT, size=14, alpha=a3, h=28, bg=WHITE)


def draw_scene_09(c):
    """Scene 09 - Section 8: Multimodal Parity & Single Entry Point."""
    draw_scene_header(c, "SECTION 08  |  MULTIMODAL PARITY", "Single Entry Point, Progressive Discovery, Stage 5 Parity")
    draw_three_cards(
        c,
        "Thin clients, progressive MCP, and Stage 5 CI",
        [
            ("Zero Bypasses:", "UI (via Edge Adapter), CLI, MCP, and automation are thin PEER_ROLE_CLIENT wrappers."),
            ("Progressive MCP (<35%):", "search / inspect / invoke meta-tools or <=40-tool shards; 64-char name headroom."),
            ("Stage 5 Parity CI:", "Fast PR API/CLI/MCP parity + nightly GUI E2E + hard-expiring debt lock + 1-dup red check."),
        ],
        "Refund Invoice across UI, CLI & MCP",
        [
            ("One Contract:", "Web UI button, ctl billing refund, and MCP tool hit the exact same Brain Invoke."),
            ("Identical Proof:", "Same schema check, policy decision, post-state hash, and AuditRecord."),
            ("Timeout Safety:", "Ambiguous drop enters RECONCILING via GetOperation with zero local fallback."),
        ],
        [
            ("True parity:", "Anything a human can click, an agent can call with identical validation and audit trails."),
            ("No catalog rot:", "Progressive discovery keeps hundreds of tools well below the 35% context ceiling."),
        ],
    )

    sx, sy, sw, sh = draw_schematic_frame(c, "SINGLE ENTRY POINT, 64-CHAR HEADROOM & STAGE 5 PARITY", alpha=c.at(0))
    d = c.d
    a0, a1, a2, a3 = c.at(0), c.at(1), c.at(2), c.at(3)

    # Top: Multimodal Funnel -> Single Brain Invoke
    surfs = [
        ("Web UI + Edge Adapter", "Click: \"Refund Invoice\"", BLUE, BLUE_SOFT),
        ("CLI Surface", "ctl billing refund --json", INK, WHITE),
        ("MCP Gateway", "acme_billing__refund_invoice", ACCENT, ACCENT_SOFT),
    ]
    for i, (st, sd, col, bgc) in enumerate(surfs):
        ry = sy + 14 + i * 68
        draw_node(d, sx + 22, ry, 344, 58, st, [sd], fill=bgc, border=col, title_color=col, line_color=INK, title_size=16, line_size=14, mono_lines=(i > 0), alpha=a2, bg=CANVAS)
        draw_arrow(d, sx + 370, ry + 29, sx + 454, sy + 112 + (i - 1) * 32, color=col, width=3, alpha=a2, bg=CANVAS)

    draw_box(d, sx + 458, sy + 20, 232, 184, fill=INK, border=INK_DARK, radius=12, width=2, alpha=a0, bg=CANVAS)
    draw_text(d, (sx + 574, sy + 52), "Brain Invoke", size=22, color=CREAM_TEXT, alpha=a0, kind="sans_bold", anchor="mm", bg=INK)
    draw_text(d, (sx + 574, sy + 80), "acme.billing", size=16, color=SAGE, alpha=a0, kind="mono", anchor="mm", bg=INK)
    for i, item in enumerate(["• 1 schema check", "• 1 policy eval", "• 1 idempotency key", "• 1 AuditRecord"]):
        draw_text(d, (sx + 480, sy + 104 + i * 24), item, size=15, color=CREAM_TEXT, alpha=a0, kind="sans", bg=INK)

    draw_arrow(d, sx + 694, sy + 112, sx + 738, sy + 112, color=GREEN, width=3, alpha=a2, bg=CANVAS)
    draw_node(d, sx + 742, sy + 42, 176, 140, "Identical Result", ["Same state hash", "Effect count = 1", "0 dup retries"], fill=SAGE_SOFT, border=GREEN, title_color=GREEN, line_color=INK, title_size=17, line_size=15, alpha=a2, bg=CANVAS)

    # Middle: 64-char MCP Naming Headroom Bar
    draw_box(d, sx + 22, sy + 222, 896, 108, fill=WHITE, border=ACCENT, radius=10, width=2, alpha=a1, bg=CANVAS)
    draw_text(d, (sx + 40, sy + 234), "PROGRESSIVE DISCOVERY (search / inspect / invoke) + 64-CHAR MCP HEADROOM", size=15, color=ACCENT, alpha=a1, kind="mono_bold", bg=WHITE)
    segs = [
        ("host prefix <=10", 180, WARM, MUTE),
        ("service_id <=24", 310, INK, CREAM_TEXT),
        ("__ (2)", 76, ACCENT, CREAM_TEXT),
        ("method <=28", 290, BLUE, CREAM_TEXT),
    ]
    bx = sx + 40
    if a1 > 0:
        for lbl, segw, fc, fg in segs:
            d.rounded_rectangle([bx, sy + 266, bx + segw, sy + 308], 6, fill=mix(fc, BG, a1), outline=mix(RULE, BG, a1), width=1)
            draw_text(d, (bx + segw / 2, sy + 287), lbl, size=15, color=fg, alpha=a1, kind="mono_bold", anchor="mm", bg=fc)
            bx += segw + 6

    # Bottom Left: Ambiguous Timeout State Machine
    draw_box(d, sx + 22, sy + 346, 434, 272, fill=WHITE, border=AMBER, radius=10, width=2, alpha=a2, bg=CANVAS)
    draw_text(d, (sx + 40, sy + 358), "AMBIGUOUS TIMEOUT STATE MACHINE", size=15, color=AMBER, alpha=a2, kind="mono_bold", bg=WHITE)
    draw_node(d, sx + 40, sy + 392, 152, 52, "IN_FLIGHT", fill=BLUE_SOFT, border=BLUE, title_color=BLUE, title_size=16, alpha=a2, bg=WHITE)
    draw_arrow(d, sx + 194, sy + 418, sx + 250, sy + 418, color=AMBER, width=3, alpha=a2, bg=WHITE)
    draw_node(d, sx + 254, sy + 392, 184, 52, "RECONCILING", fill=AMBER_SOFT, border=AMBER, title_color=AMBER, title_size=16, alpha=a2, bg=WHITE)
    draw_arrow(d, sx + 346, sy + 446, sx + 346, sy + 480, color=GREEN, width=3, alpha=a2, bg=WHITE)
    draw_node(d, sx + 198, sy + 484, 240, 56, "GetOperation / WatchState", ["Exact stored receipt"], fill=SAGE_SOFT, border=GREEN, title_color=GREEN, line_color=INK, title_size=15, line_size=14, alpha=a2, bg=WHITE)
    draw_box(d, sx + 40, sy + 556, 398, 46, fill=RED_SOFT, border=RED, radius=8, width=2, alpha=a2, bg=WHITE)
    draw_text(d, (sx + 239, sy + 579), "ZERO LOCAL FALLBACK OR BLIND REPLAY", size=15, color=RED, alpha=a2, kind="mono_bold", anchor="mm", bg=RED_SOFT)

    # Bottom Right: Stage 5 Parity CI Matrix
    draw_box(d, sx + 474, sy + 346, 444, 272, fill=SAGE_SOFT, border=GREEN, radius=10, width=2, alpha=a3, bg=CANVAS)
    draw_text(d, (sx + 492, sy + 358), "STAGE 5 CONTROL-PLANE PARITY CI", size=15, color=GREEN, alpha=a3, kind="mono_bold", bg=SAGE_SOFT)
    draw_bullet_items(
        d,
        sx + 492,
        sy + 392,
        408,
        [
            ("Every PR (Fast):", "API, CLI, and MCP adapter replay + step-up flows in seconds."),
            ("Nightly / Merge:", "Full 14-scenario headless GUI E2E chaos sweep."),
            ("Expiring Debt Lock:", "parity-debt.lock shrinks only; expired blocked items fail red."),
            ("Anti-False-Green:", "Inject 1 synthetic duplicate effect -> CI MUST FAIL RED."),
        ],
        size=16,
        alpha=a3,
        bullet_color=GREEN,
        bg=SAGE_SOFT,
        max_y=sy + 610,
        item_gap=8,
    )


def draw_scene_10(c):
    """Scene 10 - Section 9: Permissioned Agentic Governance - Dev vs. Prod."""
    draw_scene_header(c, "SECTION 09  |  AGENTIC GOVERNANCE", "Dev Velocity vs. Production Cryptographic Enforcement")
    draw_three_cards(
        c,
        "Broad Dev freedom vs. cryptographic Prod walls",
        [
            ("Dev vs. Prod:", "Broad local access in isolated Dev worktrees (0 prod creds) vs. OIDC / OAuth 2.1 / Okta tokens in Prod."),
            ("Explicit Identity:", "ActorKind enum (HUMAN, AGENT, SERVICE; UNSPECIFIED fails closed) + OPA/Cedar outside LLM loop."),
            ("Tamper-Proof HITL:", "RFC 8785 JCS arg hash, service dry_run diff preview, idempotency before approval consumption."),
        ],
        "Prod purge_tenant_ledger step-up",
        [
            ("Hash & Preview:", "Agent invokes purge_tenant_ledger -> Brain computes JCS SHA-256 and fetches dry_run preview."),
            ("Out-of-Band Sign:", "Pauses for non-self Okta human approval (never in LLM chat -> approved_step_up)."),
            ("Safe Retry:", "Timeout retry checks idempotency first so the single-use token never deadlocks."),
        ],
        [
            ("Prompt-proof safety:", "Even a fully prompt-injected agent hits a hard cryptographic deny outside the LLM."),
            ("Full accountability:", "Anti-self-approval + WORM audit_events prove who delegated, acted, and approved."),
        ],
    )

    sx, sy, sw, sh = draw_schematic_frame(c, "DEV VS. PROD REGIMES  &  CRYPTOGRAPHIC GOVERNANCE PIPELINE", alpha=c.at(0))
    d = c.d
    a0, a1, a2, a3 = c.at(0), c.at(1), c.at(2), c.at(3)

    # Top Split: Dev vs Prod
    draw_box(d, sx + 22, sy + 12, 434, 140, fill=SAGE_SOFT, border=GREEN, radius=10, width=2, alpha=a0, stripe=GREEN, bg=CANVAS)
    draw_pill(d, sx + 40, sy + 22, "DEV WORKTREES (VELOCITY)", fill=GREEN, fg=CREAM_TEXT, size=14, alpha=a0, h=26, bg=SAGE_SOFT)
    draw_bullet_items(
        d,
        sx + 40,
        sy + 54,
        398,
        [
            ("Broad access:", "Full source, local test DBs, simmed I/O."),
            ("Hard isolation:", "ZERO production creds or prod routes."),
        ],
        size=16,
        alpha=a0,
        bullet_color=GREEN,
        bg=SAGE_SOFT,
        max_y=sy + 148,
        item_gap=4,
        line_gap=4,
    )

    draw_box(d, sx + 474, sy + 12, 444, 140, fill=RED_SOFT, border=RED, radius=10, width=2, alpha=a0, stripe=RED, bg=CANVAS)
    draw_pill(d, sx + 492, sy + 22, "PRODUCTION (CRYPTOGRAPHIC)", fill=RED, fg=CREAM_TEXT, size=14, alpha=a0, h=26, bg=RED_SOFT)
    draw_bullet_items(
        d,
        sx + 492,
        sy + 54,
        408,
        [
            ("Real crypto:", "OIDC / OAuth 2.1 / Okta <=15m JWTs."),
            ("ActorKind:", "HUMAN | AGENT | SERVICE (UNSPECIFIED denies)."),
        ],
        size=16,
        alpha=a0,
        bullet_color=RED,
        bg=RED_SOFT,
        max_y=sy + 148,
        item_gap=4,
        line_gap=4,
    )

    # Bottom: 5-Step Production Pipeline for purge_tenant_ledger
    draw_box(d, sx + 22, sy + 164, 896, 454, fill=WHITE, border=RULE, radius=10, width=2, alpha=a1, bg=CANVAS)
    draw_text(d, (sx + 40, sy + 176), "PROD PIPELINE: Invoke(acme.billing, purge_tenant_ledger)", size=16, color=INK_DARK, alpha=a1, kind="mono_bold", bg=WHITE)

    pipe = [
        ("1. AuthN + JCS", "Verify sub, act, aud, ActorKind + reject duplicate keys -> RFC 8785 JCS args_sha256", INK, CANVAS, a1),
        ("2. OPA / Cedar", "Perm(sub) AND Perm(act) AND DBPolicy (effective >= declared) -> step_up_required", BLUE, BLUE_SOFT, a1),
        ("3. Out-of-Band HITL", "Service dry_run diff preview + Okta URL approval (approver != sub, 0 tokens in chat)", ACCENT, ACCENT_SOFT, a2),
        ("4. Idem -> Consume", "Check Idempotency Ledger BEFORE consuming single-use approval (approved_step_up)", GREEN, SAGE_SOFT, a2),
        ("5. WORM Audit", "100% ALLOW, DENY & STEP-UP decisions -> immutable brain_telemetry.audit_events", AMBER, AMBER_SOFT, a3),
    ]
    for i, (pt, pd, col, bgc, pa) in enumerate(pipe):
        ry = sy + 208 + i * 79
        draw_box(d, sx + 40, ry, 860, 64, fill=bgc, border=col, radius=9, width=2, alpha=pa, stripe=col, bg=WHITE)
        draw_pill(d, sx + 56, ry + 18, pt, fill=col, fg=CREAM_TEXT, size=14, alpha=pa, pad_x=10, h=28, bg=bgc)
        draw_wrapped(d, sx + 258, ry + 11, 628, pd, size=16, color=INK_DARK, alpha=pa, kind="sans_med", line_gap=4, bg=bgc)
        if i < 4 and pipe[i + 1][4] > 0:
            draw_arrow(d, sx + 146, ry + 66, sx + 146, ry + 77, color=col, width=3, alpha=pipe[i + 1][4], bg=WHITE)


def draw_scene_11(c):
    """Scene 11 - Section 10: Non-Halting Versioning, Unified Telemetry & Perf Metrics."""
    draw_scene_header(c, "SECTION 10  |  VERSIONING, TELEMETRY & METRICS", "Non-Halting Evolution, Tracing, and Built-In Perf Metrics")
    draw_three_cards(
        c,
        "Live skew, streaming traces, and zero-tax probes",
        [
            ("Non-Halting SemVer:", "MINOR_BEHIND/AHEAD stay online; safety modifiers use required_features so older Brains fail closed."),
            ("Unified OTLP:", "W3C traceparent on streaming frames; scrubbed QueryAudit vs sealed ReplayStep; <=32 KiB replies."),
            ("Built-In Metrics:", "Always-on Metric Tier 0 vs compile-out Metric Tier 1 & 2; QueryMetrics mergeable histograms."),
        ],
        "Canary billing v2 via QueryMetrics",
        [
            ("Compare Tracks:", "Agent calls QueryMetrics(max_tier=KEY, release_track=\"canary\") during a v2 billing rollout."),
            ("Honest Proof:", "Merges HistogramBuckets across instances and verifies dropped_samples == 0."),
            ("Zero Hot-Loop Tax:", "Metric Tier 1/2 probes compile to size_of == 0 in default release builds."),
        ],
        [
            ("Never halt fleets:", "Additive evolution + BrainDraining let services upgrade independently without lockstep freezes."),
            ("Real math, zero bias:", "Mergeable histograms + dropped_samples defeat flawed averaged p99s and survivorship bias."),
        ],
    )

    sx, sy, sw, sh = draw_schematic_frame(c, "VERSION SKEW, STREAM TRACEPARENT & MERGEABLE METRIC TIERS", alpha=c.at(0))
    d = c.d
    a0, a1, a2, a3 = c.at(0), c.at(1), c.at(2), c.at(3)

    # Top Left: Non-Halting SemVer + required_features
    draw_box(d, sx + 22, sy + 12, 434, 206, fill=WHITE, border=INK, radius=10, width=2, alpha=a0, bg=CANVAS)
    draw_text(d, (sx + 38, sy + 24), "NON-HALTING SEMVER & required_features", size=15, color=INK_DARK, alpha=a0, kind="mono_bold", bg=WHITE)
    skews = [
        ("EXACT / MINOR_BEHIND", "ONLINE at min(peer, brain)", GREEN),
        ("MINOR_AHEAD + req_feat", "Fail closed if unsupported", AMBER),
        ("MAJOR_MISMATCH", "Fail closed + upgrade hint", RED),
    ]
    for i, (sk, sd, col) in enumerate(skews):
        ry = sy + 56 + i * 44
        draw_pill(d, sx + 38, ry, sk, fill=col, fg=CREAM_TEXT, size=13, alpha=a0, pad_x=8, h=26, bg=WHITE)
        draw_text(d, (sx + 258, ry + 4), sd, size=15, color=INK, alpha=a0, kind="sans", bg=WHITE)
    draw_text(d, (sx + 38, sy + 190), "6 independent clocks | Zero-drop BrainDraining", size=15, color=MUTE, alpha=a0, kind="mono", bg=WHITE)

    # Top Right: Streaming traceparent + Audit vs Sealed Replay
    draw_box(d, sx + 474, sy + 12, 444, 206, fill=BLUE_SOFT, border=BLUE, radius=10, width=2, alpha=a1, bg=CANVAS)
    draw_text(d, (sx + 490, sy + 24), "STREAMING OTLP & PRIVACY SPLIT", size=15, color=BLUE, alpha=a1, kind="mono_bold", bg=BLUE_SOFT)
    draw_bullet_items(
        d,
        sx + 490,
        sy + 54,
        410,
        [
            ("Frame traceparent:", "Every BrainFrame / PeerFrame carries W3C traceparent."),
            ("QueryAudit / Logs:", "2x scrubbed, <=32 KiB, raw_input fails closed."),
            ("ReplayStep:", "Sealed pseudonymized bundle for Stage 3 sims."),
        ],
        size=16,
        alpha=a1,
        bullet_color=BLUE,
        bg=BLUE_SOFT,
        max_y=sy + 212,
        item_gap=7,
    )

    # Bottom: Built-In Performance Metrics (Left: 3 Tiers, Right: Canary Histogram)
    draw_box(d, sx + 22, sy + 234, 434, 384, fill=WHITE, border=ACCENT, radius=10, width=2, alpha=a2, bg=CANVAS)
    draw_text(d, (sx + 38, sy + 248), "BUILT-IN PERFORMANCE METRIC TIERS", size=15, color=ACCENT, alpha=a2, kind="mono_bold", bg=WHITE)
    mtiers = [
        ("Metric Tier 0 (KEY)", "Always-on in release: RPC histograms, errors, breakers, lag, dropped_samples.", GREEN, SAGE_SOFT),
        ("Metric Tier 1 (DETAIL)", "Compile-out (size_of == 0 in release): parse, policy, DB stage timings via build flag.", BLUE, BLUE_SOFT),
        ("Metric Tier 2 (TRACE)", "Compile-out 60-120 Hz lock-free ring rollups (0 heap allocs; never Python -O).", AMBER, AMBER_SOFT),
    ]
    for i, (mt, md, col, bgc) in enumerate(mtiers):
        ry = sy + 282 + i * 106
        draw_box(d, sx + 38, ry, 402, 94, fill=bgc, border=col, radius=8, width=2, alpha=a2, stripe=col, bg=WHITE)
        draw_text(d, (sx + 54, ry + 10), mt, size=16, color=col, alpha=a2, kind="mono_bold", bg=bgc)
        draw_wrapped(d, sx + 54, ry + 34, 374, md, size=15, color=INK, alpha=a2, line_gap=4, bg=bgc)

    draw_box(d, sx + 474, sy + 234, 444, 384, fill=WHITE, border=GREEN, radius=10, width=2, alpha=a2, bg=CANVAS)
    draw_text(d, (sx + 492, sy + 248), "QueryMetrics(max_tier=KEY, canary vs stable)", size=14, color=GREEN, alpha=a2, kind="mono_bold", bg=WHITE)
    draw_text(d, (sx + 492, sy + 276), "Mergeable HistogramBucket Counts (billing.v2)", size=15, color=MUTE, alpha=a2, kind="sans_med", bg=WHITE)

    # Mini Bar Chart comparing stable vs canary latency buckets
    buckets = [
        ("<=2ms", 0.36, 0.72),
        ("<=5ms", 0.84, 0.56),
        ("<=20ms", 0.52, 0.18),
        ("<=50ms", 0.22, 0.05),
        ("+Inf", 0.09, 0.02),
    ]
    chart_x, chart_y, max_bw = sx + 572, sy + 312, 290
    if a2 > 0:
        for i, (blbl, v_st, v_cn) in enumerate(buckets):
            by = chart_y + i * 44
            draw_text(d, (sx + 492, by + 7), blbl, size=15, color=INK, alpha=a2, kind="mono_bold", bg=WHITE)
            d.rounded_rectangle([chart_x, by, chart_x + int(max_bw * v_st * a2), by + 15], 4, fill=mix(MUTE, BG, a2))
            d.rounded_rectangle([chart_x, by + 18, chart_x + int(max_bw * v_cn * a2), by + 33], 4, fill=mix(GREEN, BG, a2))
        # Legend
        d.rectangle([sx + 492, sy + 536, sx + 510, sy + 550], fill=mix(MUTE, BG, a2))
        draw_text(d, (sx + 518, sy + 534), "stable (v1)", size=15, color=MUTE, alpha=a2, kind="mono", bg=WHITE)
        d.rectangle([sx + 654, sy + 536, sx + 672, sy + 550], fill=mix(GREEN, BG, a2))
        draw_text(d, (sx + 680, sy + 534), "canary (v2 faster)", size=15, color=GREEN, alpha=a2, kind="mono_bold", bg=WHITE)

    draw_box(d, sx + 492, sy + 566, 408, 36, fill=SAGE_SOFT, border=GREEN, radius=6, width=1, alpha=a3, bg=WHITE)
    draw_text(d, (sx + 696, sy + 584), "dropped_samples == 0  |  limit <=200  |  <=32 KiB", size=14, color=GREEN, alpha=a3, kind="mono_bold", anchor="mm", bg=SAGE_SOFT)


def draw_scene_12(c):
    """Scene 12 - Section 11: Honest Case Study - The OwO v2 Ecosystem & Harness."""
    draw_scene_header(c, "SECTION 11  |  CONCRETE WORKED CASE STUDY", "Honest Case Study: The OwO v2 Ecosystem and Harness")
    draw_three_cards(
        c,
        "Local shipped truth vs. multi-machine extensions",
        [
            ("Ships Today (Local):", "owod over JSON-over-UDS owod.sock (<50 us), OwO Mux + owo CLI + owo mcp parity, OwO Harness (RULE-001..055)."),
            ("Verified Pieces:", "owo-ctl/src/metrics.rs compile-out debug probes + 14-scenario Stage 5 control_parity CI."),
            ("Reference Extensions:", "Networked gRPC/mTLS, Active-Standby HA, Okta IAM, and always-on release Metric Tier 0."),
        ],
        "6-layer live dictation & display.mode trace",
        [
            ("Hotkey -> Speak:", "Double-tapping k1 routes hw -> owod -> macros -> speak with 4 KiB SHM 60 Hz metering + hard-mute."),
            ("Live Convergence:", "display.mode converges rev 41 -> 42 (undo = 43) across Mux and Speak independently."),
            ("Zero Leakage:", "buddy observes passively with zero reactive hops and zero cross-process domain bleed."),
        ],
        [
            ("Proven in daily use:", "Demonstrates the harness, single-socket Brain, and Stage 5 parity on real shipped code."),
            ("Radical honesty:", "Clearly separates local single-host reality from cloud extensions so every claim stays verifiable."),
        ],
    )

    sx, sy, sw, sh = draw_schematic_frame(c, "HONEST BOUNDARY SPLIT  &  6-LAYER OwO v2 RUNTIME TRACE", alpha=c.at(0))
    d = c.d
    a0, a1, a2, a3 = c.at(0), c.at(1), c.at(2), c.at(3)

    # Top Split: Ships Today vs Reference Extensions (both shown Beat 0; green emphasized Beat 1)
    draw_box(d, sx + 22, sy + 12, 444, 290, fill=SAGE_SOFT, border=GREEN, radius=10, width=3 if c.beat() == 1 else 2, alpha=a0, stripe=GREEN, bg=CANVAS)
    draw_pill(d, sx + 40, sy + 24, "SHIPS TODAY IN OwO v2 (LOCAL)", fill=GREEN, fg=CREAM_TEXT, size=14, alpha=a0, h=26, bg=SAGE_SOFT)
    draw_bullet_items(
        d,
        sx + 40,
        sy + 60,
        408,
        [
            ("owod + owod.sock:", "0600 JSON-over-UDS (<50 us p50, 0.0% idle CPU)."),
            ("SQLite WAL:", "owo.db, 64 MiB owo-log.db, isolated per-svc DBs."),
            ("1 Rust Stack:", "owo-core (11), owo-ctl (3), macros (0 crates)."),
            ("Harness & CI:", "RULE-001..055, 13 steps, Stage 5 control_parity."),
            ("metrics.rs:", "size_of == 0 release; debug-metrics non-blocking."),
        ],
        size=16,
        alpha=a0,
        bullet_color=GREEN,
        bg=SAGE_SOFT,
        max_y=sy + 296,
        item_gap=6,
    )

    draw_box(d, sx + 480, sy + 12, 438, 290, fill=BLUE_SOFT, border=BLUE, radius=10, width=2, alpha=a0, stripe=BLUE, bg=CANVAS)
    draw_pill(d, sx + 498, sy + 24, "MULTI-MACHINE EXTENSIONS", fill=BLUE, fg=CREAM_TEXT, size=14, alpha=a0, h=26, bg=BLUE_SOFT)
    draw_bullet_items(
        d,
        sx + 498,
        sy + 60,
        402,
        [
            ("Network Nerves:", "controlplane.v1 gRPC/HTTP2 + mTLS + Edge Adapter."),
            ("HA Brain:", "Active-Standby lease failover + networked SQL."),
            ("Prod IAM:", "Okta XAA / RFC 8693 JWTs + OPA/Cedar step-up."),
            ("Hardened OCI:", "@sha256: non-root images + SLSA provenance."),
            ("Always-On Tier 0:", "Release OTLP MetricsService + QueryMetrics."),
        ],
        size=16,
        alpha=a0,
        bullet_color=BLUE,
        bg=BLUE_SOFT,
        max_y=sy + 296,
        item_gap=6,
    )

    # Bottom: 6-Layer Live Runtime Trace
    draw_box(d, sx + 22, sy + 318, 896, 300, fill=WHITE, border=ACCENT, radius=10, width=2, alpha=a2, bg=CANVAS)
    draw_text(d, (sx + 40, sy + 332), "END-TO-END TRACE: LIVE DICTATION + display.mode CONVERGENCE", size=15, color=ACCENT, alpha=a2, kind="mono_bold", bg=WHITE)

    hops = [
        ("hw (k1 x2)", "<=280ms tap", BLUE, BLUE_SOFT),
        ("owod (Brain)", "0600 UDS", INK, WHITE),
        ("macros", "call_stack", AMBER, AMBER_SOFT),
        ("speak", "dictation_start", GREEN, SAGE_SOFT),
    ]
    for i, (ht, hs, col, bgc) in enumerate(hops):
        hx = sx + 40 + i * 222
        draw_node(d, hx, sy + 368, 186, 68, ht, [hs], fill=bgc, border=col, title_color=col, line_color=INK, title_size=17, line_size=14, alpha=a2, bg=WHITE)
        if i < 3:
            draw_arrow(d, hx + 188, sy + 402, hx + 219, sy + 402, color=ACCENT, width=3, alpha=a2, bg=WHITE)

    # Secondary trace rows
    draw_box(d, sx + 40, sy + 452, 860, 44, fill=SAGE_SOFT, border=GREEN, radius=8, width=2, alpha=a2, bg=WHITE)
    draw_text(d, (sx + 470, sy + 474), "stream.open: speak -> OwO Mux passes 4 KiB SHM FD (60 Hz RMS) + fail-closed audio hard-mute", size=14, color=GREEN, alpha=a2, kind="mono_bold", anchor="mm", bg=SAGE_SOFT)

    draw_box(d, sx + 40, sy + 506, 422, 46, fill=CANVAS, border=INK, radius=8, width=1, alpha=a2, bg=WHITE)
    draw_text(d, (sx + 251, sy + 529), "display.mode: rev 41 -> 42 (undo 43)", size=15, color=INK_DARK, alpha=a2, kind="mono_bold", anchor="mm", bg=CANVAS)

    draw_box(d, sx + 478, sy + 506, 422, 46, fill=AMBER_SOFT, border=AMBER, radius=8, width=1, alpha=a2, bg=WHITE)
    draw_text(d, (sx + 689, sy + 529), "buddy: passive cheer only (0 follow-ups)", size=15, color=AMBER, alpha=a2, kind="mono_bold", anchor="mm", bg=AMBER_SOFT)

    draw_box(d, sx + 40, sy + 564, 860, 40, fill=INK, border=INK_DARK, radius=8, width=1, alpha=a3, bg=WHITE)
    draw_text(d, (sx + 470, sy + 584), "Zero cross-process domain leakage  |  Every shipped claim traced to verified repos & parity baselines", size=16, color=CREAM_TEXT, alpha=a3, kind="sans_med", anchor="mm", bg=INK)


# ---------- Per-Beat Pixel Cache (Fast 1080p 30fps Encoding) ----------


def cached_scene(draw_fn):
    """Cache settled per-beat canvas pixels once all beat fades (>0.65s) finish."""
    cache = {}

    def wrapped(c):
        img = getattr(c.d, "_image", None)
        b = c.beat()
        settled = img is not None and bool(c.bt) and c.t >= c.bt[b] + 0.65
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


# ---------- 12 Scenes Metadata + Beats (Intro + Sections 1-11) ----------

CHAPTER_META = [
    (1, "intro", "Intro: Convergence"),
    (2, "sec-01-thesis", "Sec 1: Executive Thesis"),
    (3, "sec-02-golden-rules", "Sec 2: Hygiene & Stage 1-5"),
    (4, "sec-03-ticketing", "Sec 3: Ticketing & Runbook"),
    (5, "sec-04-supply-chain", "Sec 4: Supply Chain"),
    (6, "sec-05-modularity", "Sec 5: Recursive Modularity"),
    (7, "sec-06-control-plane", "Sec 6: Brain & Nerves"),
    (8, "sec-07-state-config", "Sec 7: DB & Live Config"),
    (9, "sec-08-parity", "Sec 8: Multimodal Parity"),
    (10, "sec-09-governance", "Sec 9: Governance"),
    (11, "sec-10-versioning-metrics", "Sec 10: Versioning & Metrics"),
    (12, "sec-11-case-study", "Sec 11: OwO v2 Case Study"),
]

SCENES = [
    (
        cached_scene(draw_scene_01),
        [
            "Implementation code is now cheap, inverting fifty years of engineering trade-offs for small teams building multimodal software across UI, CLI, MCP, and automation.",
            "Building software with coding agents and running software for autonomous agents converge on one architecture: a central Brain, strictly versioned Nerves, and five engineering laws.",
            "Over the next eleven sections, we walk through the entire paper in order, from build-time context hygiene and modularity to runtime governance and built-in performance metrics.",
            "For every single section, we explain the core pattern, walk through a concrete real-world example, and show why that boundary matters in practice.",
        ],
    ),
    (
        cached_scene(draw_scene_02),
        [
            "Section one lays out the executive thesis. When code is cheap, five scarce resources govern delivery: context management, explicit invariants, deterministic backpressure, trust boundaries, and recursive modularity.",
            "Explicit invariants state what must stay true, while deterministic backpressure proves how every change obeys them. Under law four, build deliberately and pin externals strictly.",
            "For example, specify an invariant that every refund needs an idempotency key and approval above five hundred dollars. Automated tests and policy gates then reject violating changes automatically.",
            "Why does this matter? Code is cheap, while silent drift is expensive. Adopt this architecture for multimodal ecosystems, and skip it for throwaway scripts or simple single-surface CRUD apps.",
        ],
    ),
    (
        cached_scene(draw_scene_03),
        [
            "Section two protects agent judgment below a 35% context cap with first-class docstrings. The Driver coordinates and drives boards to clean slate, and never edits production code.",
            "Commit-delta rotating audits skip idle repos, while a calibrated quality gate requires N >= 10 merged PRs before tripping and resets cleanly once guardrails land.",
            "Following Lauren Tan's rule to review proof, not code, a Worker writes a failing Stage 3 simulation test for a ledger race first, fixes it, and ships a CI-signed proof artifact.",
            "Why does this matter? Tight context stops drift, and TDD plus Stage 1 through Stage 5 defeat LLM proof theater so humans verify invariants instead of six hundred lines of diff.",
        ],
    ),
    (
        cached_scene(draw_scene_04),
        [
            "Section three turns clear tickets into autonomous execution. Humans shape vertical slices with explicit ticket_type, tier, and owned_paths, while agents claim work atomically and rely on branch protection as the write fence.",
            "Every Worker follows a reordered thirteen-step runbook: test-first TDD at step two, docstring and comment hygiene before review at step four, teardown at eleven, ratchet close at twelve, and proof handoff at thirteen.",
            "For example, three parallel Workers execute disjoint billing, auth, and metrics tickets in isolated worktrees simultaneously, while one shared hub-file change batches cleanly behind them without rebase storms.",
            "Why does this matter? Pairing hub-file-aware DAG waves with three explicit merge authority levels and a SEV-1 hotfix tier keeps small teams shipping rapidly without stale, colliding backlogs.",
        ],
    ),
    (
        cached_scene(draw_scene_05),
        [
            "Section four starts supply-chain discipline by consolidating onto one primary language. With cheap code, you can deliberately build modular subsystems in-house to shed sprawling transitive dependencies.",
            "Never hand-roll five core crypto and storage boundaries, or seven subtle CVE traps: SSRF URL parsing, Unicode bidi paths, RFC 8785 JCS, ReDoS regexes, fixed-point money, IANA DST timezones, and protocol parsers.",
            "For example, hand-roll a clean modular task scheduler instead of importing forty npm packages, while pinning one vetted library for RFC 8785 JCS, locking manifests in CODEOWNERS, and blocking postinstall scripts.",
            "Why does this matter? Exact pins, an emergency zero-day KEV bypass, and Zone 1 explicit egress allowlists slash maintenance drag and shut down slopsquatting and silent runtime exfiltration.",
        ],
    ),
    (
        cached_scene(draw_scene_06),
        [
            "Section five applies recursive modularity all the way down, from system to subsystem, submodule, and function. Keep critical-path money and auth logic inside a pure core that humans can read effortlessly.",
            "Put every I/O boundary behind mandatory build-time simmed I/O seams, welcoming that extra seam code because it unlocks deterministic simulation. Keep all schema history in one chronological migrations/ folder.",
            "For example, replace an old billing engine by reading migrations one through fourteen, isolating pure fee math behind simmed I/O, comparing a canary release_track, and running an expand-contract cutover.",
            "Why does this matter? Running a legacy-behavior audit lets you preserve true contracts while keeping full freedom to intentionally redesign broken assumptions without locking in past mistakes.",
        ],
    ),
    (
        cached_scene(draw_scene_07),
        [
            "Section six defines the Brain and the Nerves. The Brain is an active heartbeat coordinator designed to stay continuously available via Active-Standby HA failover, while browsers connect through a thin zero-domain Edge Adapter.",
            "The protocol-agnostic Nerves stay versioned and change-logged across four core primitives: Service, Config, State, and Log, plus optional OpenStream, totaling eighteen RPCs, with bounded max_reaction_depth stopping loops.",
            "For example, when a service misses heartbeats, the Brain surfaces it immediately while cached LKG keeps steady reads alive, and a 4K transfer uses an OpenStream WSS_TICKET without stalling heartbeats.",
            "Why does this matter? Routing control through one authoritative nerve center eliminates point-to-point spaghetti and keeps bulk media completely off the control path.",
        ],
    ),
    (
        cached_scene(draw_scene_08),
        [
            "Section seven standardizes on one product-agnostic database family with strict write dominion: the Brain owns brain_control, each Service owns private storage, and Surfaces import zero database drivers.",
            "Live configuration scopes every record by document, checks idempotency before CAS, caps snapshots at 192 KiB, requires versioned secret references, and caches LKG offline.",
            "For example, pushing billing.limits revision forty-two validates on replicas. If one node replies OUTCOME_NACK, convergence holds without a rollback flap storm, and an interleaved ConfigUndo fails safely with UNDO_CONFLICT.",
            "Why does this matter? Two-phase ACK and NACK handshakes replace brittle restart-to-reconfigure YAML files with live, auditable state where saved never falsely claims applied.",
        ],
    ),
    (
        cached_scene(draw_scene_09),
        [
            "Section eight locks in multimodal parity: everything goes through the Brain. Graphical UIs via the Edge Adapter, CLIs, MCP servers, and automations are thin clients with zero local fallbacks.",
            "To stay under 35% context, MCP uses progressive search, inspect, and invoke meta-tools, while service IDs of twenty-four chars and methods of twenty-eight preserve host-prefix headroom inside sixty-four chars.",
            "For example, clicking Refund Invoice in the web UI, running the CLI command, and calling the MCP tool invoke the exact same Brain contract, entering RECONCILING via GetOperation on timeouts.",
            "Why does this matter? Fast PR adapter parity plus nightly GUI Stage 5 sweeps guarantee anything a human can click, an agent can call with identical validation and audit trails.",
        ],
    ),
    (
        cached_scene(draw_scene_10),
        [
            "Section nine separates dev velocity from production enforcement. Coding agents enjoy broad access in isolated dev worktrees with zero prod credentials, while production uses cryptographic OIDC and Okta tokens, never markdown rules.",
            "Every call carries an explicit ActorKind enum where unspecified fails closed. Embedded OPA or Cedar intersects human roles, agent scopes, and database policy floors outside the LLM loop.",
            "For example, when an agent calls purge_tenant_ledger in prod, the Brain hashes arguments with RFC 8785 JCS, fetches a service dry_run preview, pauses for out-of-band human approval, and checks idempotency before consuming the token.",
            "Why does this matter? Even a fully prompt-injected agent hits a hard cryptographic deny, while idempotency-before-consumption prevents retry deadlocks and writes every decision to WORM audit storage.",
        ],
    ),
    (
        cached_scene(draw_scene_11),
        [
            "Section ten keeps mixed-minor fleets online through six independent clocks and additive versioned contracts. Safety modifiers like dry_run declare required_features so older Brains fail closed under MINOR_AHEAD instead of dropping them silently.",
            "Unified OTLP telemetry carries W3C traceparent directly on streaming frames, cleanly separating redacted QueryAudit logs from sealed ReplayStep bundles while clamping replies to 32 KiB.",
            "Built-in performance metrics keep Metric Tier 0 histograms always on while compiling Metric Tier 1 and 2 probes down to zero cost. For a v2 canary, agents call QueryMetrics to merge HistogramBucket counts and verify zero dropped_samples.",
            "Why does this matter? Rolling upgrades never halt traffic, traces survive long-lived streams, and teams prove speed regressions with honest mergeable distributions instead of flawed averaged percentiles.",
        ],
    ),
    (
        cached_scene(draw_scene_12),
        [
            "Section eleven closes with an honest case study: the OwO v2 workstation ecosystem and OwO Harness on Apple Silicon. It cleanly separates what ships locally today from multi-machine cloud reference extensions.",
            "Today, OwO v2 ships owod over JSON-over-UDS under fifty microseconds, unified OwO Mux, CLI, and MCP parity, the thirteen-step harness across RULE-001..055, compile-out debug metrics in owo-ctl/src/metrics.rs, and Stage 5 control_parity tests.",
            "In one six-layer trace, double-tapping a hotkey routes hardware through owod and macros into speak, streaming sixty-hertz audio over 4 KiB SHM while display.mode converges from forty-one to forty-two with zero domain leakage.",
            "Why does this matter? Grounding every claim in real local software while explicitly marking networked gRPC, HA failover, and Okta IAM as reference extensions keeps the architecture trustworthy and verifiable.",
        ],
    ),
]


# ---------- Anti-Leak & Visual Invariant Self-Check ----------


def validate_invariants():
    """Fail fast on any prohibited term, missing glyph, or OwO leak before Scene 12."""
    assert len(SCENES) == 12 and len(CHAPTER_META) == 12, "Must have exactly 12 scenes"
    banned_global = [
        (r"[\u2013\u2014]", "em-dash or en-dash"),
        (r"\bfrozen\b", "prohibited term 'frozen'"),
        (r"\bprofile\s*[123]\b", "prohibited 'Profile 1/2/3'"),
        (r"no\s+6th\s+primitive", "prohibited 'No 6th Primitive'"),
        (r"\b16\s+rpcs?\b", "stale '16 RPCs' (must be 18 RPCs)"),
        (r"(?<!metric\s)\btier\s*[1-5]\b", "stale testing 'Tier 1-5' (use Stage 1-5 or Metric Tier 0/1/2)"),
        (r"[→←∩≤≥≠×]", "glyph missing in Helvetica Neue"),
    ]

    def check_str(s, where, scene_num):
        for pat, msg in banned_global:
            if re.search(pat, s, flags=re.IGNORECASE):
                raise AssertionError(f"Invariant violation ({msg}) in {where}: {s!r}")
        if scene_num < 12 and re.search(r"\bowo[a-z0-9_-]*\b", s, flags=re.IGNORECASE):
            raise AssertionError(f"OwO brand leak before Scene 12 in {where}: {s!r}")

    for idx, ((_, beats), (sc_num, cid, lbl)) in enumerate(zip(SCENES, CHAPTER_META), start=1):
        assert sc_num == idx
        check_str(cid, f"chapter id {idx}", idx)
        check_str(lbl, f"chapter label {idx}", idx)
        for bi, beat in enumerate(beats):
            check_str(beat, f"scene {idx} beat {bi}", idx)
            said = engine.spoken_form(beat, SPOKEN)
            if re.search(r"[\u2013\u2014]", said):
                raise AssertionError(f"Dash in spoken form scene {idx} beat {bi}: {said!r}")
            if re.search(r"\b([a-z]{3,})\s+\1\b", said, flags=re.IGNORECASE):
                raise AssertionError(f"Repeated word in spoken form scene {idx} beat {bi}: {said!r}")

    # Dry-run every scene's final beat frame under strict layout + text capture!
    global _CAPTURE_SCENE_IDX, _STRICT_LAYOUT
    _CAPTURED_TEXT.clear()
    _STRICT_LAYOUT = True
    try:
        for idx, (draw_fn, beats) in enumerate(SCENES, start=1):
            _CAPTURE_SCENE_IDX = idx
            img = Image.new("RGB", (W, H), BG)
            d = ImageDraw.Draw(img)
            starts = [LEAD + i * 10.0 for i in range(len(beats))]
            dur = starts[-1] + 10.0
            c = Ctx(d, dur - 0.1, starts, dur)
            draw_fn(c)
        for sc_num, txt in _CAPTURED_TEXT:
            check_str(txt, f"rendered text scene {sc_num}", sc_num)
    finally:
        _CAPTURE_SCENE_IDX = None
        _STRICT_LAYOUT = False
    print(f"invariants OK: 12 scenes, {len(_CAPTURED_TEXT)} rendered strings verified, zero leaks/overflows", file=sys.stderr)


# ---------- Editorial Frame Composition (Light Paper + Caption Tray + Progress) ----------


def balanced_caption_page(s, progress):
    """Balanced 2-line caption paging that avoids single-word orphan pages."""
    lines = textwrap.wrap(s, 102)
    if len(lines) <= 2:
        return lines
    # Split lines into balanced 2-line pages (never leaving a tiny 1-line orphan if 3 lines total).
    if len(lines) == 3:
        words = s.split()
        mid = len(words) // 2
        pages = [
            textwrap.wrap(" ".join(words[:mid]), 102),
            textwrap.wrap(" ".join(words[mid:]), 102),
        ]
    else:
        pages = [lines[i:i + 2] for i in range(0, len(lines), 2)]
    sizes = [sum(len(line) for line in p) for p in pages]
    k, acc = 0, sizes[0]
    while k < len(pages) - 1 and progress * sum(sizes) > acc:
        k += 1
        acc += sizes[k]
    return pages[k]


def render_frame(draw_fn, beats, starts, ends, dur, t, si, n_scenes, elapsed, total, scene_bounds):
    img = Image.new("RGB", (W, H), BG)
    d = ImageDraw.Draw(img)
    c = Ctx(d, t, starts, dur)
    draw_fn(c)

    # Top-right scene counter (clear of header title)
    draw_text(d, (W - 96, 48), f"{si + 1:02d} / {n_scenes:02d}", size=21, color=MUTE, kind="mono_bold", anchor="ra")

    # Warm editorial caption tray (y=908..1072)
    d.rectangle([0, 908, W, 1072], fill=WARM)
    d.line([(0, 908), (W, 908)], fill=RULE, width=1)
    if beats and starts:
        b = c.beat()
        lines = balanced_caption_page(beats[b], seg(t, starts[b], ends[b]))
        for i, line in enumerate(lines):
            cy = 990 + i * 38 - (len(lines) - 1) * 19
            d.text((W / 2, cy), line, font=get_font("sans_med", 28), fill=INK_DARK, anchor="mm")

    # Progress bar (y=1072..1080) with subtle scene boundary ticks
    safe_total = max(total, 1e-6)
    d.rectangle([0, 1072, W, H], fill=RULE)
    prog_w = int(round(W * min(1.0, (elapsed + t) / safe_total)))
    if prog_w > 0:
        d.rectangle([0, 1072, prog_w, H], fill=ACCENT)
    for b_t in scene_bounds[1:]:
        tx = int(round(W * (b_t / safe_total)))
        d.rectangle([tx - 1, 1072, tx + 1, H], fill=BG)
    return img


# ---------- Parallel 2-Worker Offline Kokoro CPU Synthesis ----------

_TLS = threading.local()


def _get_worker_kokoro():
    k = getattr(_TLS, "kokoro", None)
    if k is None:
        import onnxruntime as ort
        from kokoro_onnx import Kokoro

        model_path = os.path.join(engine.KOKORO_DIR, "kokoro-v1.0.onnx")
        voices_path = os.path.join(engine.KOKORO_DIR, "voices-v1.0.bin")
        if not (os.path.exists(model_path) and os.path.exists(voices_path)):
            raise FileNotFoundError(
                f"Kokoro weights missing in {engine.KOKORO_DIR}; expected kokoro-v1.0.onnx and voices-v1.0.bin"
            )
        so = ort.SessionOptions()
        so.intra_op_num_threads = 4
        so.inter_op_num_threads = 1
        so.add_session_config_entry("session.intra_op.allow_spinning", "0")
        so.add_session_config_entry("session.inter_op.allow_spinning", "0")
        sess = ort.InferenceSession(model_path, sess_options=so, providers=["CPUExecutionProvider"])
        k = Kokoro.from_session(sess, voices_path)
        _TLS.kokoro = k
    return k


def _synth_and_cache(said):
    import numpy as np

    key = engine._cache_key(said, "")
    path = os.path.join(engine.CACHE_DIR, key + ".pcm")
    if os.path.exists(path):
        with open(path, "rb") as f:
            pcm = f.read()
        return pcm, len(pcm) / 2 / SR

    os.makedirs(engine.CACHE_DIR, exist_ok=True)
    speed = float(os.environ.get("SPEED", "1.0"))
    samples, sr = _get_worker_kokoro().create(said, voice="af_heart", speed=speed, lang="en-us")
    assert sr == SR, f"Unexpected sample rate {sr}"
    pcm = (np.clip(samples, -1.0, 1.0) * 32767).astype("<i2").tobytes()
    tmp_path = f"{path}.{threading.get_ident()}.part"
    with open(tmp_path, "wb") as f:
        f.write(pcm)
    os.replace(tmp_path, path)
    return pcm, len(pcm) / 2 / SR


def build_audio_parallel(tmp_dir, scenes, spoken):
    """Synthesize all uncached beats across 2 balanced CPU workers and assemble narration.wav."""
    flat_beats = []
    for si, (_, beats) in enumerate(scenes):
        for bi, beat in enumerate(beats):
            flat_beats.append((si, bi, engine.spoken_form(beat, spoken)))

    cached_count = sum(
        1 for _, _, said in flat_beats
        if os.path.exists(os.path.join(engine.CACHE_DIR, engine._cache_key(said, "") + ".pcm"))
    )
    print(
        f"TTS synthesis: {len(flat_beats)} beats ({cached_count} cached, {len(flat_beats) - cached_count} to synth with 2 CPU workers)",
        file=sys.stderr,
        flush=True,
    )

    results = {}
    with ThreadPoolExecutor(max_workers=2) as pool:
        futs = {pool.submit(_synth_and_cache, said): (si, bi) for si, bi, said in flat_beats}
        done = 0
        for fut, key in futs.items():
            pcm, secs = fut.result()
            results[key] = (pcm, secs)
            done += 1
            if done % 6 == 0 or done == len(flat_beats):
                print(f"  TTS progress: {done}/{len(flat_beats)} beats ready", file=sys.stderr, flush=True)

    pcm_all = bytearray()
    timeline = []
    silence = lambda s: b"\x00\x00" * int(SR * s)
    for si, (_, beats) in enumerate(scenes):
        starts, ends, t = [], [], LEAD
        pcm_all += silence(LEAD)
        for bi in range(len(beats)):
            frames, secs = results[(si, bi)]
            starts.append(t)
            ends.append(t + secs)
            pcm_all += frames
            gap = GAP if bi < len(beats) - 1 else TAIL
            pcm_all += silence(gap)
            t += secs + gap
        timeline.append((starts, ends, t))
        print(f"scene {si + 1:02d}: {t:.2f}s", file=sys.stderr, flush=True)

    wav_path = os.path.join(tmp_dir, "narration.wav")
    with wave.open(wav_path, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(bytes(pcm_all))
    return wav_path, timeline


# ---------- WebVTT & Chapters Writers ----------


def fmt_vtt_ts(secs):
    ms = int(round(secs * 1000))
    h, rem = divmod(ms, 3_600_000)
    m, rem = divmod(rem, 60_000)
    s, ms = divmod(rem, 1_000)
    return f"{h:02d}:{m:02d}:{s:02d}.{ms:03d}"


def write_vtt(out_path, scenes, timeline):
    lines = ["WEBVTT", ""]
    cue_num = 0
    elapsed = 0.0
    for (_, beats), (starts, ends, dur) in zip(scenes, timeline):
        for beat, st, en in zip(beats, starts, ends):
            cue_num += 1
            lines.append(str(cue_num))
            lines.append(f"{fmt_vtt_ts(elapsed + st)} --> {fmt_vtt_ts(elapsed + en)}")
            lines.append(html.escape(beat, quote=False))
            lines.append("")
        elapsed += dur
    Path(out_path).write_text("\n".join(lines), encoding="utf-8")
    return cue_num


def write_chapters(out_path, timeline):
    chapters = []
    elapsed = 0.0
    for (sc_num, cid, lbl), (_, _, dur) in zip(CHAPTER_META, timeline):
        start = round(elapsed, 3)
        end = round(elapsed + dur, 3)
        chapters.append(
            {
                "scene": sc_num,
                "id": cid,
                "label": lbl,
                "start": start,
                "end": end,
            }
        )
        elapsed += dur
    p = Path(out_path)
    p.parent.mkdir(parents=True, exist_ok=True)
    p.write_text(json.dumps(chapters, indent=2) + "\n", encoding="utf-8")
    return chapters


# ---------- Main Render Entry Point ----------


def run_preview():
    sheet_dir = os.path.splitext(OUT_MP4)[0] + "_preview"
    os.makedirs(sheet_dir, exist_ok=True)
    # Deterministic preview timeline so contact sheets render in ~2s with zero TTS wait.
    timeline = []
    for _, beats in SCENES:
        starts = [LEAD + i * 10.0 for i in range(len(beats))]
        ends = [s + 9.0 for s in starts]
        dur = ends[-1] + TAIL
        timeline.append((starts, ends, dur))
    total = sum(d for _, _, d in timeline)
    scene_bounds = []
    acc = 0.0
    for _, _, dur in timeline:
        scene_bounds.append(acc)
        acc += dur

    elapsed = 0.0
    for si, ((draw_fn, beats), (starts, ends, dur)) in enumerate(zip(SCENES, timeline)):
        shots = [
            render_frame(
                draw_fn,
                beats,
                starts,
                ends,
                dur,
                (starts[i + 1] if i + 1 < len(starts) else dur) - 0.1,
                si,
                len(SCENES),
                elapsed,
                total,
                scene_bounds,
            )
            for i in range(len(beats))
        ]
        cols, tw, th = 2, W // 2, H // 2
        rows = max(1, math.ceil(len(shots) / cols))
        sheet = Image.new("RGB", (cols * tw, rows * th), RULE)
        for i, shot in enumerate(shots):
            sheet.paste(shot.resize((tw - 4, th - 4), Image.Resampling.LANCZOS), ((i % cols) * tw + 2, (i // cols) * th + 2))
        out_png = os.path.join(sheet_dir, f"scene-{si + 1:02d}.png")
        sheet.save(out_png)
        elapsed += dur
    print(f"wrote {sheet_dir}/scene-01.png .. scene-12.png", file=sys.stderr)


def run_full_render(chapters_out):
    with tempfile.TemporaryDirectory(dir=engine._work_tmp()) as tmp:
        wav, timeline = build_audio_parallel(tmp, SCENES, SPOKEN)
        total = sum(dur for _, _, dur in timeline)
        scene_bounds = []
        acc = 0.0
        for _, _, dur in timeline:
            scene_bounds.append(acc)
            acc += dur

        cue_count = write_vtt(OUT_VTT, SCENES, timeline)
        chapters = write_chapters(chapters_out, timeline)
        print(f"wrote {OUT_VTT} ({cue_count} cues) and {chapters_out} ({len(chapters)} chapters)", file=sys.stderr, flush=True)

        cmd = [
            engine._ffmpeg_exe(),
            "-y",
            "-loglevel",
            "error",
            "-f",
            "rawvideo",
            "-pix_fmt",
            "rgb24",
            "-s",
            f"{W}x{H}",
            "-r",
            str(FPS),
            "-i",
            "-",
            "-i",
            wav,
            "-c:v",
            "libx264",
            "-preset",
            "veryfast",
            "-crf",
            "20",
            "-pix_fmt",
            "yuv420p",
            "-movflags",
            "+faststart",
            "-c:a",
            "aac",
            "-b:a",
            "128k",
            "-shortest",
            OUT_MP4,
        ]
        proc = subprocess.Popen(cmd, stdin=subprocess.PIPE, stderr=subprocess.PIPE)
        elapsed = 0.0
        frames_written = 0
        try:
            for si, ((draw_fn, beats), (starts, ends, dur)) in enumerate(zip(SCENES, timeline)):
                target_frames = round((elapsed + dur) * FPS)
                n_frames = max(1, target_frames - frames_written)
                for f in range(n_frames):
                    t = min(dur, f / FPS)
                    img = render_frame(draw_fn, beats, starts, ends, dur, t, si, len(SCENES), elapsed, total, scene_bounds)
                    proc.stdin.write(img.tobytes())
                frames_written += n_frames
                elapsed += dur
                print(f"  encoded scene {si + 1:02d}/12 ({frames_written} frames)", file=sys.stderr, flush=True)
        except BrokenPipeError:
            pass
        finally:
            if proc.stdin:
                try:
                    proc.stdin.close()
                except OSError:
                    pass
        stderr = proc.stderr.read().decode("utf-8", errors="replace").strip() if proc.stderr else ""
        if proc.stderr:
            proc.stderr.close()
        if proc.wait():
            detail = f": {stderr}" if stderr else ""
            sys.exit(f"ffmpeg failed with exit code {proc.returncode}{detail}")
        print(f"DONE: {OUT_MP4} ({total:.2f}s / {total / 60:.2f} min, {frames_written} frames)", file=sys.stderr)


def main():
    validate_invariants()
    args = sys.argv[1:]
    if "--preview-only" in args or "--preview" in args:
        run_preview()
        return
    chapters_out = DEFAULT_CHAPTERS_OUT
    if "--chapters-out" in args:
        idx = args.index("--chapters-out")
        if idx + 1 < len(args):
            chapters_out = args[idx + 1]
    run_full_render(chapters_out)


if __name__ == "__main__":
    main()
