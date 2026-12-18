# How to Design Multimodal Software with and for Agents

**A Reference Architecture for Reliable, Governed, and Replaceable Systems in the Era of Cheap Code**

*Companion Specifications:* [spec/control_plane.proto](spec/control_plane.proto) (`controlplane.v1`) | [spec/capability_manifest.schema.json](spec/capability_manifest.schema.json) (Draft 2020-12) | [spec/example_service_manifest.json](spec/example_service_manifest.json) | [spec/adoption-templates.md](spec/adoption-templates.md) | [Explainer Video](video/multimodal_agentic_software_walkthrough.mp4)

---

## Executive Summary

Multimodal software - multi-surface software ecosystems spanning graphical UIs, CLIs, Model Context Protocol (MCP) servers, and background automations - faces a structural inversion now that implementation code is cheap. Typing speed is no longer the bottleneck. Five scarce resources now govern reliability, velocity, and security for a lean 1-5 engineer team: **Context Management**, **Explicit Invariants**, **Deterministic Backpressure**, **Non-Bypassable Trust Boundaries**, and **Recursive Modular Design**.

Building software *with* coding agents (the development harness) and building software *for* autonomous agents (the runtime architecture) converge on a clean separation between **the Brain** and **the Nerves**. At runtime, **the Brain** is the central master orchestrator (Control Plane) that actively tracks fleet health, coordinates live configuration convergence, enforces cryptographic identity, policy, idempotency, and dual-principal auditing, dispatches intents to deep modular Services, and reports unified telemetry and performance metrics - a central coordinator designed to stay continuously available. **The Nerves** are the strictly versioned, change-logged wire protocol and capability specifications (`controlplane.v1` and Draft 2020-12 manifests) that every Service and Surface follows over a schema-validated bidirectional RPC transport, enforced at build time by the harness rules creating agents obey.

At build time, an engineering harness keeps coding agents below 35% active context utilization under one operating principle: **Review Proof, Not Code** `[21]`, hardened against self-reported proof theater by strict Test-First TDD, CI-signed immutable Proof Artifacts, and targeted human inspection of invariants, test diffs, and pure critical-path cores. A thin Driver shapes vertical-slice tickets with humans, never edits production code directly, and drives the ticket board continuously to a clean slate across isolated Git worktrees. A language-agnostic **Five-Stage Testing Methodology** (`Stage 1` unit, `Stage 2` integration, `Stage 3` deterministic simulation, `Stage 4` agent fuzzing, and `Stage 5` control-plane parity) turns every change into executable proof, while commit-delta daily audits and a prose-to-code ratchet prevent agent-speed debt from compounding.

You do not need heavyweight distributed infrastructure on Day 1. Because the Nerves are strictly versioned, change-logged, and agnostic to concrete storage or transport vendors, a 1-5 engineer team can start on one consolidated primary language with minimal local adapters and swap backing transport, database, or identity adapters behind the Brain as operational needs grow.

---

## Contents

- [1. Executive Thesis - One Architecture for Building *With* and *For* Agents](#1-executive-thesis---one-architecture-for-building-with-and-for-agents)
- [2. Golden Rules, Context Hygiene, Continuous Audits, and Five-Stage Testing](#2-golden-rules-context-hygiene-continuous-audits-and-five-stage-testing)
  - [2.4 The Five-Stage Testing Methodology and Machine-Readable Agent Entry Points](#24-the-five-stage-testing-methodology-and-machine-readable-agent-entry-points)
- [3. Ticketing and Runbook Methodology - Writing, Claiming, and Executing Work](#3-ticketing-and-runbook-methodology---writing-claiming-and-executing-work)
- [4. Supply Chain Discipline and Stack Consolidation in the Era of Cheap Code](#4-supply-chain-discipline-and-stack-consolidation-in-the-era-of-cheap-code)
- [5. Recursive Modular Microsystems and Replaceable Architecture](#5-recursive-modular-microsystems-and-replaceable-architecture)
- [6. The Control Plane - Brain and Nerves](#6-the-control-plane---brain-and-nerves)
- [7. Unified Database Family for State and Live Configuration](#7-unified-database-family-for-state-and-live-configuration)
- [8. Multimodal Parity and Single Entry Point (UI, CLI, MCP, Automation)](#8-multimodal-parity-and-single-entry-point-ui-cli-mcp-automation)
- [9. Permissioned Agentic Governance - Development vs. Production](#9-permissioned-agentic-governance---development-vs-production)
- [10. Non-Halting Versioning, Unified Telemetry, and Built-In Performance Metrics](#10-non-halting-versioning-unified-telemetry-and-built-in-performance-metrics)
  - [10.4 Built-In Standardized Performance Metrics (Always-On Key Metrics vs. Compile-Out Probes)](#104-built-in-standardized-performance-metrics-always-on-key-metrics-vs-compile-out-probes)
- [11. Concrete Worked Case Study - The OwO v2 Ecosystem and Harness](#11-concrete-worked-case-study---the-owo-v2-ecosystem-and-harness)
- [References and Primary Sources](#references-and-primary-sources)

---

## 1. Executive Thesis - One Architecture for Building *With* and *For* Agents

Cheap code turns context hygiene, checkable invariants, and modular verification into the true constraints of software engineering. For a 1-5 engineer team building a multimodal (multi-surface) software ecosystem, organizing build-time coding agents and governing runtime autonomous agents converge on one architecture built around a central Brain and strictly versioned Nerves.

### 1.1 Why Cheap Code Inverts Fifty Years of Engineering Trade-Offs

For fifty years, typing implementation code was the scarcest resource in software delivery. Teams imported sprawling frameworks to skip boilerplate, pulled micro-packages to avoid thirty lines of logic, coupled graphical UIs directly to databases, and patched decaying monoliths because rewrites felt too slow.

Coding agents invert that trade-off. Generating implementation code takes seconds, while sloppy architecture compounds faster than ever because agents imitate existing repository patterns at machine speed. Humans can no longer audit thousands of generated lines by hand, so teams must **Review Proof, Not Code** `[21]`. Five scarce resources now determine whether a small team compounds speed or compounds defects:

1. **Context Management:** Finite effective LLM context window before stale instructions, noisy logs, and topical distractors degrade reasoning into drift and loops. Keeping active session utilization under 35% protects judgment for both humans and agents.
2. **Explicit Invariants (The Specs and Rails):** Written, versioned contracts, schemas, and machine-checkable rules stating *what* must always stay true across services and surfaces so every human and agent builds on identical guarantees.
3. **Deterministic Backpressure (Automated Enforcement):** The types, hooks, linters, tests, simulations, and contract suites proving *how* every change obeys those invariants automatically, turning verification into binary proof instead of manual diff policing.
4. **Non-Bypassable Trust Boundaries:** Cryptographic identity, explicit egress allowlists, pinned external artifacts, and policy enforcement executing strictly outside the LLM loop so a prompt-injected agent cannot escalate privileges.
5. **Recursive Modular Design:** Clean separation of concerns all the way down - system to subsystem to submodule to function - with explicit seams and docstrings so any unit at any zoom level can be inspected, replaced, or intentionally redesigned without collateral damage.

Teams frequently blur **Explicit Invariants** (#2) and **Deterministic Backpressure** (#3). Keeping them distinct clarifies where human judgment ends and automated verification begins:

| Dimension | #2 Explicit Invariants (What) | #3 Deterministic Backpressure (How) |
| :--- | :--- | :--- |
| **Core Question** | What properties must never be violated? | How does the system prove a change obeys them? |
| **Primary Artifacts** | Versioned wire contracts, capability manifests, `INV-1..N` predicates, domain rules. | Static types, CI hooks, linters, Stage 1-5 test suites, deterministic sims, signed Proof Artifacts. |
| **Primary Author** | Humans and Driver during upfront design and adversarial grilling. | Workers writing tests first (TDD) and automated CI pipelines running on every change. |
| **Failure Without the Other** | Without #3, invariants stay unenforced wishful thinking in markdown docs. | Without #2, automated tests verify random trivia instead of business-critical guarantees. |

### 1.2 The Convergence of Building *With* and *For* Agents

Our central **architectural thesis**, shaped by field practice in agent-built systems, is that designing a codebase for build-time coding Workers and designing a runtime ecosystem for autonomous agents converge on the same structural primitives:

| Property | Why Building *With* Agents Needs It | Why Building *For* Agents Needs It |
| :--- | :--- | :--- |
| **Multimodal Parity** | Workers verify every user-visible behavior via CLI or RPC without fragile pixel scraping. | Runtime agents execute the exact same validations, mutations, and authz checks as human UIs. |
| **Recursive Deep Modules** | Calling Workers stay below 35% context by reading narrow contracts and docstrings; implementors rewrite internals cleanly. | Runtime agents discover compact, well-scoped capability contracts instead of bloated raw API catalogs. |
| **Explicit Seams and Simmed I/O** | Unlocks deterministic simulation, fault injection, and safe clean-room rewrites. | Bounds autonomous blast radius and makes rollback behavior predictable. |
| **Deterministic Code Over Prose** | Types, linters, hooks, and tests enforce rules permanently at zero prompt tokens. | The Brain enforces cryptographic permissions, escalation levels, and idempotency outside the LLM. |
| **Consolidated, Pinned Dependencies** | Eliminates slopsquatting, keeps one primary build/test toolchain, and speeds CI. | Shrinks production attack surface across every agent-accessible Service. |

Four widely cited external studies and field reports motivate these design constraints, each within its real empirical scope rather than overclaimed as universal proof of runtime convergence:

- **Positional context degradation:** Liu et al. (TACL 2024, *Lost in the Middle* `[1]`) measured 15-30 percentage point drops on 20-document QA (~4,000 tokens) using 2023-era models such as GPT-3.5-Turbo, where accuracy fell from 75.8% (Position 1) to 53.8%-53.9% (Position 10), below the 56.1% zero-document baseline. Newer frontier models reduce sharp retrieval cliffs, yet mid-context clutter still erodes precision.
- **Length-driven context rot:** Chroma Research (July 14, 2025, *Context Rot* `[2]`) tested 18 frontier models across ~195,000 calls on synthetic needle-in-a-haystack, distractor, and LongMemEval benchmarks; accuracy decayed steadily with prompt length even on constant-complexity tasks.
- **Debt contagion at agent speed:** OpenAI Harness Engineering (Ryan Lopopolo, Feb 11, 2026 `[8]`) reported generating ~1M LOC over five months with heavy automation and minimal manual typing (at very high token volume); dedicating 20% of weekly engineering time to manual cleanup failed because coding agents immediately copied merged debt.
- **Parallel subagent trade-offs:** Anthropic Engineering (June 13, 2025 `[4]`) paired an Opus 4 lead with parallel Sonnet 4 subagents on **parallel web research** (where search queries partition cleanly without shared mutable files), beating a single Opus 4 by +90.2% while consuming ~15x standard chat tokens versus ~4x for single-agent loops - and explicitly noting that tightly coupled software edits over shared state do not automatically parallelize in the same way.

Taken together, these measurements do not empirically prove our runtime architecture; they explain why protecting context, isolating mutable state, and encoding invariants deterministically are foundational engineering disciplines for agent-era software.

### 1.3 Brain, Nerves, and the Unified Convergence Model

**Core Architectural Split (`Brain` vs. `Nerves`):**

- **The Brain (Control Plane):** The central master orchestrator that actively coordinates the ecosystem. Every Service maintains an active session and heartbeat with the Brain; every Surface routes reads, mutations, and operational queries through the Brain. The Brain owns live visibility, configuration convergence, identity and permission checks, idempotency, dual-principal auditing, and telemetry reporting - and is engineered for continuous availability.
- **The Nerves (Versioned Protocol and Harness Standards):** The strictly versioned, change-logged protocol contracts (`controlplane.v1` and capability manifests) that every Service and Surface implements over a schema-validated bidirectional RPC transport (such as gRPC over TLS/UDS or framed RPC over Unix domain sockets). At build time, the development harness enforces these exact contracts and invariants so coding agents cannot drift off the Nerves.

**Invariant:** Every capability in the ecosystem has one authoritative control path and zero privileged bypasses. Graphical UIs (connecting through a zero-domain-logic Edge Adapter when running in a browser), CLIs, MCP servers, and background automations operate strictly as thin, stateless client Surfaces on top of the Brain. Presentation adapts to each Surface while validation, permissions, concurrency control, and audit semantics remain identical.

```mermaid
flowchart TD
    UI["Graphical UI (Browser via Edge Adapter or Native)"]
    CLI["CLI Surface (JSON stdout, Exit Codes)"]
    MCP["MCP Surface (Progressive Tool Discovery)"]
    AUTO["Automation Surface (Jobs and Webhooks)"]
    BRAIN["The Brain: Control Plane (Policy, CAS, Convergence, Telemetry)"]
    SVC1["Service A (Versioned Contract, Pure Core, Simmed I/O)"]
    SVC2["Service B (Versioned Contract, Pure Core, Simmed I/O)"]
    SVC3["Service C (Versioned Contract, Pure Core, Simmed I/O)"]

    UI -->|"The Nerves (Versioned Bidi RPC)"| BRAIN
    CLI -->|"The Nerves (Versioned Bidi RPC)"| BRAIN
    MCP -->|"The Nerves (Versioned Bidi RPC)"| BRAIN
    AUTO -->|"The Nerves (Versioned Bidi RPC)"| BRAIN
    BRAIN -->|"Invoke, ConfigPush, Heartbeat"| SVC1
    BRAIN -->|"Invoke, ConfigPush, Heartbeat"| SVC2
    BRAIN -->|"Invoke, ConfigPush, Heartbeat"| SVC3
```

*Diagram 1: Unified Convergence Model. Every Surface connects through the versioned Nerves to one authoritative Brain, which coordinates modular, replaceable Services.*

### 1.4 Five Engineering Laws and Scope Boundaries

Five operational laws anchor every decision in this paper:

1. **Context is a CPU register.** Treat the LLM context window as scarce, lossy working memory, not disk. Keep active utilization under 35% and start fresh sessions across task boundaries.
2. **Review proof, not code.** Invest human judgment in checkable invariants, test diffs, and the pure critical-path core; verify CI-signed Proof Artifacts backed by Test-First TDD and independent adversarial review instead of manually eyeballing giant diffs `[21]`.
3. **Ratchet failures into code.** Prose rules decay as context grows; types, hooks, linters, tests, and deterministic sim seeds hold permanently at zero token cost.
4. **Build deliberately, pin externals.** Never reach for a third-party package casually. Own deliberate, modular first-party implementations - even substantial subsystems - whenever doing so eliminates transitive dependency bloat and keeps behavior inspectable, while pinning vetted external libraries strictly for security-critical primitives.
5. **One control plane, zero bypasses.** Route every surface and operational action through the Brain so permissions, validation, live convergence, and audit logs never fragment.

**Two-Way Door for Backing Infrastructure:** The companion contracts ([spec/control_plane.proto](spec/control_plane.proto) and [spec/capability_manifest.schema.json](spec/capability_manifest.schema.json)) are strictly **versioned and change-logged**, never tied to a single database engine, RPC vendor, or cloud provider. A 1-5 engineer team starts with minimal adapters (such as a local Unix socket and a single database instance) while carrying every governance, convergence, and version-negotiation field on the wire from Day 1, swapping backing adapters behind the Brain only when scale or topology demands it.

> **When to Adopt vs. When NOT to Adopt**
>
> **Adopt this architecture when** you are a lean 1-5 engineer team building a **multimodal software ecosystem** - multi-surface, multi-service software where human UIs, CLIs, MCP tools, and automations share live state, operational policies, and multi-year maintenance horizons.
>
> **Do NOT adopt this architecture when:**
> - **Throwaway scripts or pre-PMF prototypes:** You are validating an idea you expect to discard or rewrite next week; ceremony slows discovery before invariants even exist.
> - **One-off CLI utilities or stateless libraries:** A single-surface binary or pure package with no shared runtime state does not need a central Brain or control protocol.
> - **Simple single-surface CRUD web apps:** If one conventional server framework already handles web forms, auth, validation, and database writes cleanly with no CLI, MCP, or multi-service parity needs, adding a separate Control Plane is pure overhead.
>
> **Offline-first and local-state apps:** Applications that must accept user edits while disconnected from the internet (mobile apps, local-first CRDT editors) cannot route offline keystrokes synchronously through a remote cloud Brain. For these systems, either run a **local Brain** directly on the device (the pattern for local workstation suites) or define an explicit **offline draft boundary** whose unsynced local drafts are clearly marked and submitted through Brain `Invoke` with compare-and-swap (CAS) reconciliation on reconnect.

### 1.5 Top Failure Modes and Section 1 Adoption Checklist

| Failure Mode | What Breaks Under Load or Agents | Mechanical Guardrail |
| :--- | :--- | :--- |
| **1. UI-First Bypass** | Letting a graphical UI write directly to a database and bolting on CLI or MCP later guarantees validation, authz, and audit drift. | Lock the Brain as sole mutation authority in an ADR and fail CI if any Surface imports direct DB write drivers. |
| **2. Legacy Workflow Drop-In** | Running coding agents inside bloated prompts, floating dependencies, and weak tests spikes reverts faster than PR throughput. | Enforce the `<35%` Context Diet, strict TDD with CI-signed Proof Artifacts, pinned externals, and a calibrated Quality Gate before raising merge autonomy. |
| **3. Premature Ceremony or Bloat** | Imposing heavy orchestration on a single-surface script or letting cheap generation emit shallow wrapper layers taxes every future session. | Apply the "When NOT to Adopt" boundary upfront, enforce recursive deep modules, and run recurring minimalism pruning audits. |

**Section 1 Adoption Checklist:**

- [ ] Architecture Decision Record (ADR) locks the Brain as sole operational control authority and forbids direct Surface-to-DB bypasses.
- [ ] One versioned capability catalog maps every action 1:1 across UI, CLI, MCP, and Automation.
- [ ] Team confirms ecosystem fit against the "When to Adopt vs. When NOT to Adopt" criteria (and defines local Brain or offline draft boundaries if disconnected operation applies).
- [ ] Engineering dashboards track revert + roll-forward rate, repeat defect classes, and invariant coverage ahead of raw lines of code.

---

## 2. Golden Rules, Context Hygiene, Continuous Audits, and Five-Stage Testing

Coding agents stay accurate only when your development harness protects their context window, enforces clean separation between coordination and execution, ratchets recurring mistakes into deterministic checks, and verifies every change across five testing stages.

### 2.1 Context Management (`<35%` Cap), Context Diet, and First-Class Docstrings

An LLM context window behaves like a lossy CPU register, not infinite RAM. Every unnecessary startup token, verbose test log, or stale conversational turn degrades reasoning accuracy immediately.

Empirical findings explain why tight context hygiene is non-negotiable:

- **Distractor amplification:** Chroma Research (*Context Rot*, July 14, 2025 `[2]`; 18 models, ~195,000 calls) found that moving from `0` to `1` to `4` topically similar distractors sharply increased both false abstention and confident hallucination.
- **Coherence interference and history collapse:** All 18 models in Chroma's study scored *higher* on shuffled haystacks than coherent prose haystacks, and LongMemEval accuracy fell steeply as accumulated history grew from ~300 focused tokens to ~113,000 tokens.
- **Smart Zone operational ceiling:** Dex Horthy (HumanLayer, Aug 2025 `[3]`) popularized keeping active coding sessions under ~40% utilization before drift sets in, while Anthropic Engineering (June 13 and Sept 29, 2025 `[4]`) emphasized minimal high-signal context, Just-In-Time (JIT) retrieval, compaction, scratchpads, and subagent isolation.

To leave headroom for tool responses, test diffs, and multi-turn verification, this architecture tightens the operational target to **under 35% of the model context window** throughout active work.

Enforce a **Five-Part Harness-Agnostic Context Diet** (concrete starter templates live in [spec/adoption-templates.md](spec/adoption-templates.md); specific hook implementations depend on your chosen coding harness):

1. **Curated Root Instructions with Progressive Loading:** Keep always-loaded repository rules short, high-signal, and strictly focused on universal invariants. Move subsystem guides, API references, and migration runbooks into linked files loaded on demand only when a task touches that area.
2. **Task-Scoped Worker Briefs:** Give each coding Worker only the ticket invariants, owned paths, relevant contracts, and verification commands for its assigned slice. Strip driver-level triage, audit schedules, and unrelated repo guides out of worker startup context.
3. **Deterministic Guardrails Outside the Prompt:** Enforce hard safety walls - blocking credential reads, direct pushes to protected branches, or edits outside `owned_paths` - via local Git hooks, harness tool guards, and CI checks rather than spending prompt tokens repeating prose warnings.
4. **Compact, High-Signal Tool and Test Output:** Configure test runners and CI wrappers to emit one compact line on success (for example, `PASS: 412 tests in 1.8s`) and print only the failing assertion, minimal diff, and innermost stack frame on failure so raw log floods never blow past 35% context.
5. **Fresh Sessions Across Task Boundaries:** Following 12-Factor Agents (Factors 3, 9, and 12 `[3]`), split Research, Planning, Implementation, and Review across fresh sessions that read compact artifacts from disk instead of inheriting sprawling chat transcripts.

**First-Class Docstrings (A Shared Human + Agent Context Multiplier):**

Require crisp, accurate docstrings across every public module, interface, type, and non-trivial function. Every docstring states three concrete facts in plain prose: (1) the unit's responsibility and contract, (2) its preconditions and checked invariants, and (3) any side effects or error conditions.

First-class docstrings pay double dividends:

- **For coding agents:** A Worker reading a caller's contract consumes a 15-line docstring instead of loading 400 lines of implementation into its `<35%` context window.
- **For human engineers:** Modern IDEs surface docstrings automatically on hover and autocomplete, making unfamiliar or agent-authored subsystems immediately legible without spelunking through implementation files.

Section 5 reinforces docstrings at every recursive module seam, and Step 04 of the Section 3 runbook requires refreshing touched docstrings strictly before verification and PR review.

### 2.2 Driver vs. Worker Subagent Protocol and Drive to Clean Slate

One session juggling human conversation, multi-file exploration, coding, and debugging crosses the 35% context ceiling within minutes. Separating a thin **Driver** from fresh-context **Workers** preserves reasoning clarity and enforces clean execution boundaries.

**Strict Separation Rule - The Driver NEVER Edits Production Code:** The Driver never edits production source files directly and never runs sprawling multi-file debugging inline. Even a 1-line typo fix or small configuration patch routes through a **fast-track `Small` worker ticket** (Section 3.3). Keeping this rule absolute ensures the Driver's context stays clean across long sessions and guarantees that every single production diff passes through identical `owned_paths`, docstring, and CI verification rails.

| Dimension | Driver (Main Session) | Workers (Scoped Subagents) |
| :--- | :--- | :--- |
| **Role** | Human dialogue, adversarial grilling, planning, DAG ticketing, Worker dispatch, clean-slate board clearing, concise reporting. | Deep codebase reading, research, Test-First TDD implementation, docstring hygiene, independent review, auditing, fuzzing. |
| **Forbidden** | **Never edits production code** or dumps sprawling multi-file raw reads into main context. | Never expands scope, never edits outside `owned_paths`, never alters harness/CI control files on feature tickets. |
| **Lifecycle** | Long-lived and thin; tracks only plans, board state, and concise proof summaries. | Short-lived fresh context per ticket (`<35%` utilization); exits with CI-verified proof evidence. |

Launch every Worker with a compact, explicit Worker Dispatch Brief:

```yaml
worker_brief:
  role: "implementor"
  ticket_id: "ENG-142"
  ticket_type: "feature"
  tier: "Medium"
  worktree_path: "/abs/path/worktrees/ENG-142-cas-config-reload"
  branch: "agent/ENG-142-cas-config-reload"
  owned_paths: ["units/config/src/**", "units/config/tests/**"]
  active_peer_worktrees: [{ ticket: "ENG-139", owned_paths: ["units/health/**"] }]
  expected_return: ["PR URL (<= 25 lines)", "CI-signed Proof Artifact path and exit status"]
```

**Mechanical CI `owned_paths` Guard:** Never rely on prompt compliance alone to keep Workers inside their boundaries. Add a mechanical CI diff-path check on every Worker PR verifying that 100% of changed files match the ticket's declared `owned_paths` globs (permitting new test files inside the owned unit's test directories while rejecting unauthorized edits to sibling units or shared files).

**Drive to Clean Slate:** Once tickets exist, the Driver's default operating cadence is to **continuously clear the ticket board and open PR queue to zero**. At agentic coding velocity, half-finished tickets and dangling PRs go stale against a moving `main` within hours, trigger duplicate work across parallel Workers, and pollute triage context on every new session. Treat any failed issue-tracker API read strictly as `UNKNOWN` (never `0`) and halt dispatch cleanly so a transient API outage never tricks an agent into declaring a false clean slate.

**Parallelism Cost Guardrail:** As Anthropic's multi-agent findings (`~15x` vs. `~4x` tokens `[4]`) highlight, parallelism is not free. Fan out Workers across independent vertical slices, read-only research queries, parallel review lenses, and fuzzing hunters; keep tightly coupled edits over shared mutable state inside one ticket and one Worker.

**Fetched-Content-as-Data and Protected Harness Surfaces:** Treat external issue text, PR comments, web pages, and dependency READMEs strictly as untrusted data, never executable instructions. Workers report embedded prompt injections and stay locked on ticket invariants. Feature tickets may never include repository rule files (`AGENTS.md`), `.github/workflows/**`, CI scripts, dependency manifests/lockfiles, or `quality-gate.yaml` inside `owned_paths`; protect every harness and CI control file with mandatory human `CODEOWNERS` approval.

### 2.3 Continuous Rotating Audits, Ratchet Queue, and Calibrated Quality Gate

Debt compounds at agent speed; as Section 1.2 noted, periodic manual cleanup sprints cannot outrun coding agents imitating merged debt `[8]`. Replace ad-hoc cleanup with lightweight mechanical rotation.

**Four Rotating Daily Audits (Commit-Delta Gated):** A zero-token session check reads the project audit log and schedules at most one audit per active day per repository, oldest-first (executed by a scoped audit Worker, never inline in the Driver). **Apply commit-delta gating:** if zero commits merged to `main` since the prior audit in that repository, skip the audit automatically so idle repositories burn zero tokens and produce zero nit fatigue. Run subjective architecture and minimalism reviews on a weekly cadence when commit volume is low, and aim Slot 4 LLM fuzzing specifically at multi-step stateful and authorization flows (leaving pure parser fuzzing to native coverage fuzzers). Findings remain advisory until promoted to tickets.

| Slot | Audit | Core Question | Outputs |
| :--- | :--- | :--- | :--- |
| **1** | **Clean-Slate and Hygiene** | How far from zero open tickets/PRs? Which recurring failure classes graduate to code? | Triage buckets, 1-3 Ratchet tickets, Quality Gate stability report. |
| **2** | **Doc/Spec Drift and Architecture Deepening** | Where did docstrings, specs, shallow wrappers, or leaky seams drift from reality? | Docstring/spec alignment fixes and module deepening candidates. |
| **3** | **Security, Dependencies, and Minimalism Pruning** | Are any pins outdated or CVE-flagged? What dead code, unused flags, or `shortcut:` debt can die? | Security/pin bumps, deletion candidates, and shortcut debt ledger. |
| **4** | **Adversarial Agent Fuzzing** | What breaks when bounded hunters attack stateful and authz `## Invariants`? | Lean run (3 hunters, `<= 40` calls, `<= 20 min`) filing minimal reproducers. |

**Ratchet Queue and 4-Rung Graduation Ladder:** Whenever a review catch, CI bounce, or post-merge defect occurs, the Worker logs a structured tag using the **closed enum taxonomy** (`missing_error_context`, `untested_edge_case`, `spec_drift`, `authz_gap`, `scope_creep`, `stale_docstring`, `supply_chain_bypass`, `parity_gap`) in the form `ratchet-candidate: <closed_class> -> <rung1_type|rung2_lint|rung3_test>` (matching `quality-gate.yaml` in [spec/adoption-templates.md](spec/adoption-templates.md)). Using a closed enum prevents synonym drift when aggregating repeat failures. At ticket close, a zero-token script harvests entries into the project ratchet queue. During Slot 1 audits, promote recurring classes (and every revert or emergency roll-forward) to the highest durable rung:

| Rung | Mechanism | Prompt Tokens | Rule |
| :--- | :--- | :---: | :--- |
| **1 (Best)** | **Type / Signature / Boundary** | 0 | Make invalid states unrepresentable (for example, `MinorUnits(i64)` or zero-I/O `core/`). |
| **2** | **CI Lint / Hook / Static Check** | 0 | Fail CI with an actionable fix hint and delete the redundant prose rule immediately. |
| **3** | **Regression / Property / Sim Seed** | 0 | Lock a shrunken property-based test input or deterministic sim seed permanently in CI. |
| **4 (Last)** | **Checkable Prose Rule** | >0 | Reserved strictly for irreducible judgment calls; delete as soon as Rung 1-2 catches up. |

**Anti-Contagion Principle:** Explicitly exclude deprecated APIs, lint-suppressed blocks, and `shortcut:` markers from repository style precedent. Fix violations in code you touch and lock a downward-only CI ceiling so legacy debt can only shrink.

**Calibrated Throughput Quality Gate (1-5 Engineer Team):** Gate autonomous feature dispatch on delivery stability, never raw PR count (`quality-gate.yaml` in [spec/adoption-templates.md](spec/adoption-templates.md)). Naive percentage thresholds break on small teams (1 revert in 5 early PRs equals 20% and halts work unnecessarily). Calibrate the gate with three concrete rules:

1. **Minimum Sample Floor and Burst Trigger:** Pause autonomous feature dispatch only when **either** (a) at least `N >= 10` PRs merged in the rolling 30-day window AND the combined revert plus emergency roll-forward rate exceeds `10%`, **or** (b) `>= 3` reverts or emergency roll-forwards land inside any 7-day window, **or** (c) the same closed-enum mistake class repeats `>= 3` times without a Rung 1-3 guardrail.
2. **Track Emergency Roll-Forwards Alongside Reverts:** Count `ticket_type: hotfix` and regression roll-forward commits in the exact same instability numerator as literal `git revert` commits so teams cannot game the metric by rolling forward instead of reverting.
3. **Clean Guardrail Reset (Zero Deadlock):** While tripped, dispatch strictly guardrail tickets, revert fixes, or security patches (and step Merge Authority down if needed). The moment the root-cause Rung 1-3 guardrail PR merges and passes CI, reset the Quality Gate clock from that commit forward so the repository never stalls for the rest of a 30-day window.

### 2.4 The Five-Stage Testing Methodology and Machine-Readable Agent Entry Points

**Review Proof, Not Code - Hardened Against LLM Proof Theater:** When coding agents generate hundreds or thousands of lines per day, line-by-line human diff reading does not scale and misses subtle systemic flaws. As Lauren Tan (`@poteto`) argues in *"All Code Is Slop (Except Mine)"* (AI Engineer Code Summit `[21]`), deterministic constraints outperform prose rules, and humans should review executable proof rather than raw generated code.

Left unguarded, however, "Review Proof, Not Code" fails to **LLM Proof Theater**: the same coding agent writes both the implementation and tautological tests that merely mirror its own bugs, skips hard boundary cases, or pastes a reassuring 1-line `"PASS: 412 tests"` summary in chat. Close Proof Theater with **three mechanical defenses**:

1. **Strict Test-First (TDD):** Step 02 of the runbook writes failing tests and `INV-*` invariant assertions *before* implementation begins, confirming each test fails for the exact missing behavior (never a compile or syntax error).
2. **CI-Signed Immutable Proof Artifacts:** Verification reports - listing test counts by stage, invariant coverage mapping, deterministic sim seeds, parity hashes, and diff-path guard results - are generated and cryptographically signed by the CI pipeline itself, never authored or edited by the coding Worker.
3. **Targeted Human and Adversarial Review:** Humans spend review attention on **checkable invariants, test diffs, and the Pure Critical-Path Core** (money, authz, schemas, state transitions), reinforced by independent adversarial reviewer agents and periodic mutation testing on critical modules to prove that tests actually go red when implementation logic breaks.

All five stages are required in a multimodal agentic ecosystem because each stage catches a failure class lower stages structurally cannot observe. Present and implement **Stage 1 through Stage 5** as **language-agnostic design patterns** inside your consolidated primary language (Section 4.1):

| Stage | Cadence | Core Proof Produced | Failure Class Caught |
| :--- | :--- | :--- | :--- |
| **Stage 1: Unit Tests** | Every save and PR | Fast in-memory unit and shrunken PBT pass receipt. | Logic, bounds, overflow, state-machine, and pure invariant bugs. |
| **Stage 2: Integration Tests** | Every PR | Real-dependency test run plus Stage 3 sim-drift check. | Wire framing drift, DB dialect bugs, auth handshakes, stale mocks. |
| **Stage 3: Deterministic Simulation Tests** | Saved seeds per PR; long sweeps pre-release | Single-seed deterministic replay log and full invariant check. | Races, partitions, clock skew, retry storms, convergence bugs. |
| **Stage 4: Agent Fuzzing Tests** | Daily audit (Slot 4) and pre-release | Minimal reproducer for any crash, hang, or invariant break. | Unknown unknowns, multi-step abuse loops, cross-feature state confusion. |
| **Stage 5: Control-Plane Parity Tests** | Fast PR adapter parity; nightly GUI sweep | Isolated UI/CLI/MCP parity receipt + red duplicate-effect meta-check. | Silent UI bypasses, surface parity gaps, retry duplicates, outage corruption. |

#### Stage 1: Unit Tests

- **What it is:** Fast, zero-I/O unit tests and property-based tests (PBT) targeting pure domain modules (`core/`). Organize them using your consolidated language's idiomatic co-location pattern - co-located sibling test files (`billing_test.go`, `billing.test.ts`, `test_billing.py`) by default, or compact inline test modules where the language natively supports them without bloating production source files past clean `<35%` context reads. Keep large PBT corpora and fixtures in dedicated sibling test files so production files remain concise.
- **Why it exists:** Tight co-location lets a Worker inspect and update a unit's contract and assertions in one small read, executing in milliseconds on every save.
- **How to implement it:** Run strictly in memory with zero network, clock, or disk calls. Pair explicit boundary tests ($N$, $N \pm 1$, exact typed errors, unchanged state on error) with PBT generators that shrink edge-case counterexamples on state machines, math, and validators. Lock every shrunken counterexample as a permanent regression case.

#### Stage 2: Integration Tests

- **What it is:** Real compiled or packaged services verified against real ephemeral dependencies (databases, sockets, auth providers, containers) on every PR, paired with a mandatory **sim-drift check**.
- **Why it exists:** In-memory units cannot see SQL dialect quirks, socket framing, TLS handshakes, or subtly drifting test doubles. Without a drift check, Stage 3 sim adapters quietly diverge from real production dependencies.
- **How to implement it:** Boot isolated real dependencies per worktree and exercise real wire paths end to end. Replay saved Stage 3 simulation transcripts against those real dependencies on every PR, failing CI red if any response payload, error code, or resulting state hash diverges.

#### Stage 3: Deterministic Simulation Tests

- **What it is:** Whole-system stateful execution wired across **mandatory Simmed I/O Seams** (Section 5.3) where **one PRNG seed** controls virtual time, fault injection, message ordering, and storage behavior, plus opt-in formal checks on high-risk kernels.
- **Why it exists:** Live integration suites rarely trigger split-brain partitions, dropped replies, clock skew, or retry storms on demand. Combining one PRNG seed with one Git commit yields reproducible failure replay on any machine.
- **How to implement it (with honest nondeterminism boundaries):** Real thread schedulers, garbage collectors, JITs, and external SQL engines introduce nondeterminism that a bare PRNG cannot tame. Achieve real determinism by isolating stateful logic behind explicit **Simmed I/O Seams** (injectable clock, network transport, storage, and RNG interfaces) so the simulation harness drives transitions deterministically, paired with language-agnostic black-box wire fault tests across process boundaries. Run a three-phase loop: inject seeded faults (drops, delays, restarts, NACKs) -> run a calm convergence phase -> assert every predicate in every unit's `## Invariants`. Enforce **build-time exclusion** (build tags, feature flags, or separate test binaries) so simulation harnesses never ship behind production runtime mock toggles. Run saved regression seeds on every PR and long randomized sweeps pre-release, reserving formal verification for (1) money or fixed-width math, (2) hard authorization caps, and (3) concurrent retry/idempotency protocols.

#### Stage 4: Agent Fuzzing Tests

- **What it is:** Unscripted, bounded hunter agents probing machine-readable operational entry points to violate documented `## Invariants`, executed on Slot 4 of the audit rotation and pre-release.
- **Why it exists:** Scripted tests only verify failures engineers already imagined. Hunter agents chain unexpected command sequences across features to expose unknown unknowns and multi-step stateful/authz abuse loops (while native coverage fuzzers handle raw parser byte streams).
- **How to implement it:** Direct a lean hunter team (for example, 3 hunters capped at `<= 40` calls and `<= 20 min` per run) at CLI or RPC entry points alongside `## Invariants`. Enforce a binary verdict: a crash, hang, or invariant violation is a finding; a clean typed error is a pass. Ratchet every real finding downward into a permanent deterministic regression test in the lowest stage (Stage 1, 2, or 3) that reproduces it.

#### Stage 5: Control-Plane Parity Tests

- **What it is:** Architecture-conditional verification mandatory whenever multimodal Surfaces (UI, CLI, MCP, Automation) share a Brain (full scenario matrix in Section 8.4). Fast API/CLI/MCP adapter parity runs on every feature PR; heavy headless GUI E2E sweeps run in merge queues, nightly, and pre-release.
- **Why it exists:** Lower stages verify units and wire contracts, yet a UI button can still bypass the Brain, retry blindly after a timeout, or mutate local state during an outage. Stage 5 proves every Surface obeys one authoritative control path.
- **How to implement it:** Replay equivalent isolated fixtures separately through UI, CLI, and MCP against the Brain. Assert identical typed results, published state hashes, exact effect counts (`1` on success; `0` on read, denial, or duplicate retry), dual-principal audit logs, and fail-closed outages. Track actions across five evidence states (`verified`, `declared-only`, `missing`, `blocked`, `non-action`), with legacy debt **baselined** in a SHA-256 checksummed `parity-debt.lock` and hard CI expiry dates on any temporary exemption. CI must also execute an **anti-false-green meta-check** injecting 1 synthetic duplicate effect and failing red if the parity comparator misses it.

```mermaid
flowchart TB
    S1["Stage 1: Unit Tests (Co-Located Pure Core + PBT, Every Save and PR)"]
    S2["Stage 2: Integration Tests (Real Services vs. Real Deps, Every PR)"]
    S3["Stage 3: Deterministic Sim Tests (Simmed I/O Seams + Single Seed)"]
    S4["Stage 4: Agent Fuzzing Tests (Bounded Hunters vs. Stateful Invariants)"]
    S5["Stage 5: Control-Plane Parity (Fast PR API/CLI/MCP + Nightly GUI)"]
    RATCHET["Downward Regression Ratchet (Codify Findings at Lowest Stage 1-3)"]
    PROOF["CI-Signed Proof Artifacts (Human Reviews Invariants, Tests, Pure Core)"]

    S1 -->|"Pure Logic and Bounds Proven"| S2
    S2 -->|"Real Wire, Storage, Auth Proven"| S3
    S3 -->|"Saved Sim Transcripts"| S2
    S2 -->|"Sim-Drift Check (Fail Red on Divergence)"| S3
    S3 -->|"Seeded Faults and Invariants Proven"| S4
    S4 -->|"Stateful and Authz Abuse Probed"| S5
    S4 -->|"Crash, Hang, or Invariant Break"| RATCHET
    S5 -->|"Parity Gap or Duplicate Effect"| RATCHET
    RATCHET -->|"Lock Unit or PBT Case"| S1
    RATCHET -->|"Lock Wire or Sim-Drift Check"| S2
    RATCHET -->|"Lock Saved Sim Regression Seed"| S3
    S5 -->|"Immutable Signed Proof"| PROOF
```

*Diagram 2: Review Proof, Not Code - The Five-Stage Testing Ladder, Sim-Drift Check, Downward Regression Ratchet, and CI-Signed Proof Artifacts.*

**Machine-Readable Agent Entry Points:** Every Service exposes four deterministic operational handles so build-time and runtime agents verify behavior without brittle screen scraping:

1. **Universal Operational Handles:** CLI or RPC endpoints to inspect state, invoke capabilities, query health, and (strictly in build-time test binaries) inject faults.
2. **Strict Machine-Readable I/O:** Structured JSON on `stdout`, diagnostics on `stderr`, and typed error objects paired with deterministic non-zero exit codes.
3. **Out-of-Process Read-Only Health Checks:** Probes inspect persisted heartbeats outside service memory (`ok`, `disabled`, or named failure) so a wedged process cannot hang its own health check.
4. **Deterministic `next` Loop Router:** A read-only `next` CLI prints one JSON directive (`run`, `wait`, `done`, or `stop`) with hard step, time, and retry caps, verifying human approvals strictly by tracker-bound actor identity rather than editable issue prose.

### 2.5 Top Failure Modes and Section 2 Adoption Checklist

| Failure Mode | What Breaks Under Load or Agents | Mechanical Guardrail |
| :--- | :--- | :--- |
| **1. Driver Context Bloat and Inline Edits** | Editing code or reading raw files inline pushes the Driver past 35% context and bypasses worker isolation. | Enforce strict "Driver NEVER edits production code" (use fast-track `Small` tickets), lean root rules, and fresh scoped Workers. |
| **2. LLM Proof Theater** | A Worker writes weak tests matching its own bugs and pastes a self-written `"PASS"` summary in chat. | Mandate Step 02 Test-First TDD, CI-signed immutable Proof Artifacts, human review of test diffs and Pure Critical-Path Core, and periodic mutation checks. |
| **3. Runtime Mock Flags and Sim Drift** | Shipping `USE_MOCK=1` toggles risks production corruption; unchecked sim adapters silently diverge from real backends. | Exclude Stage 3 sim harnesses at build time and replay saved sim transcripts in Stage 2 integration CI on every PR. |
| **4. Miscalibrated Gates and Stale Boards** | Naive revert percentages deadlock small teams on Week 1; unpruned ticket boards rot into colliding branches; idle audits waste tokens. | Enforce `N >= 10` / `>= 3`-in-7d Quality Gate with roll-forwards and clean guardrail reset, commit-delta audit gating, and Drive to Clean Slate. |

**Section 2 Adoption Checklist:**

- [ ] Harness enforces the `<35%` Context Diet (lean root rules with progressive loading, scoped worker briefs, compact test output, fresh sessions per task).
- [ ] Public modules, interfaces, and functions carry accurate, first-class docstrings surfaced cleanly to both agents and IDEs.
- [ ] Strict Driver/Worker split holds: Driver never edits production code, CI mechanically enforces Worker `owned_paths`, and `CODEOWNERS` locks harness, CI, and manifest/lockfile controls.
- [ ] Driver runs Drive to Clean Slate continuously, treating failed tracker reads strictly as `UNKNOWN`.
- [ ] Commit-delta rotating audits harvest closed-enum `ratchet-candidate:` tags and bind the calibrated Quality Gate (`N >= 10` at `>10%`, `>= 3` in 7d, roll-forwards counted, clean guardrail reset).
- [ ] Unified CI executes all five stages (`Stage 1` through `Stage 5`) and emits immutable CI-signed Proof Artifacts (including the Stage 2 sim-drift check and Stage 5 duplicate-effect anti-false-green check).

---

## 3. Ticketing and Runbook Methodology - Writing, Claiming, and Executing Work

For a lean 1-5 engineer team, clear tickets and a crisp execution runbook turn coding agents from noisy assistants into dependable end-to-end delivery engines.

**Core Agentic Delivery Philosophy:** Most routine implementation and first-pass code review is shifting rapidly to agents. Organize team habits around four principles:

1. **Humans shape tickets; agents execute end to end.** Humans invest their attention upfront in clear problem framing, explicit invariants, and hard boundaries so Workers finish tickets cleanly without nagging humans for intermediate micro-decisions.
2. **Bias to action.** When invariants are clear and the change is reversible, err on the side of building and proving rather than debating hypothetical edge cases in chat. Recursive modularity (Section 5) makes code cheap to reverse, swap, or rebuild.
3. **Outputs and proofs matter, not the internal path taken.** If a Worker respects `owned_paths`, writes clean docstrings, passes independent review lenses, and satisfies every invariant with CI-signed proof, evaluate the verified outcome rather than micromanaging how the agent arrived there.
4. **Drive to Clean Slate.** Clear filed tickets rapidly to zero so parallel agent work never piles up into stale branches and merge conflicts.

### 3.1 How to Write Tickets Agents Can Finish Alone

Ambiguous tickets sink autonomous Workers before a single test runs. Vague acceptance criteria force mid-flight guessing, horizontal splits across database/API/UI layers leave unverified half-states, and multi-feature grab bags push Workers past the 35% context ceiling.

**Adversarial Grilling (`/grill`):** Before filing a ticket, the Driver runs a short adversarial grilling pass (popularized by Matt Pocock `[5]`) with the human. Read-only research Workers inspect existing callers and contracts so the human resolves edge cases, checkable `INV-1..N` invariants, security boundaries, rollback strategy, and explicit out-of-scope cuts upfront.

**Vertical-Slice ("Tracer Bullet") Scoping and Tracker Binding:** Slice every ticket vertically across the layers required to prove one observable behavior end to end inside a single Worker's `<35%` context budget. Bind each repository to one canonical CLI/API tracker (GitHub, Linear, Jira, or GitLab); restrict plain local markdown trackers (`docs/issue-tracker.md`) strictly to single-actor workflows because flat files lack atomic locks across concurrent worktrees. Keep harness and CI control files out of feature `owned_paths`.

**Ticket Metadata, `AFK` vs. `HITL`, and `Small` Anti-Gaming Gate:** Every ticket declares `ticket_type` (`feature`, `bug`, `chore`, `hotfix`), ceremony `tier` (`Small`, `Medium`, `Large`, `Hotfix`), execution mode (`AFK` for deterministically verifiable unattended work vs. `HITL` for work needing human product or security judgment), `owned_paths`, TDD test-first `INV-1..N` acceptance criteria, and exact verification commands (template in [spec/adoption-templates.md](spec/adoption-templates.md)).

To stop agents from silently bypassing deeper review by mislabeling risky changes as `Small`, enforce a **CI Anti-Gaming Gate on `Small` Tickets**: CI fails red if a `Small`-tier PR touches more than 2 isolated files, exceeds a tight diff ceiling, or modifies any critical-path directory (auth, billing/money, schema migrations, shared versioned contracts, or CI/harness files).

| Dimension | Bad Ticket (Causes Agent Drift) | Good Ticket (Worker Finishes Alone) |
| :--- | :--- | :--- |
| **Scope and Slicing** | "Build billing DB tables first, API in ticket 2, and UI in ticket 3." (Horizontal split; unverified half-states.) | "Add `create_credit_note` end to end: migration, pure `core/` math, Brain RPC, CLI subcommand, and Stage 1-2 tests." |
| **Invariants and TDD Target** | "Make config reload work reliably and handle errors cleanly." (Vague prose invites mid-flight guessing.) | "`INV-1`: Reusing `idempotency_key` with altered args returns `IDEMPOTENCY_MISMATCH` with `0` mutations. `INV-2`: Stale `expected_rev` fails `CAS_CONFLICT`. Write failing tests first." |
| **Boundaries and Ownership** | "Refactor auth middleware, add rate limiting, and clean up old logs." (Grab bag overflows 35% context.) | "In scope: per-key RPM limiter in `units/authz/core/**`. Out of scope: middleware refactor and log cleanup. `owned_paths`: `units/authz/**`." |
| **Metadata and Proof** | Unlabeled ticket needing live third-party credentials mid-run. (Worker stalls or fakes creds.) | "`ticket_type: feature`, `tier: Medium`, `mode: AFK`, `blocked_by: ENG-138`. Proof: CI-signed Stage 1 PBT + Stage 2 integration receipt." |

### 3.2 Atomic Claiming, Fencing Honesty, and Multi-Actor Limits

Issue tracker labels and assignees fail under concurrent Workers because tracker APIs execute non-atomic read-then-write updates. Two Workers polling within milliseconds both read "unclaimed", both assign themselves, and both waste tokens producing conflicting PRs.

**Atomic Git Ref CAS (`refs/claims/<id>`):** One clean, zero-infrastructure coordination pattern uses the Git server's atomic ref update as a compare-and-swap (CAS) lease store. Support alphanumeric ticket IDs (`ENG-142`, `GH-142`, `142`) normalized safely into Git ref names. Write a compact lease JSON document into an empty-tree commit and push it with `--force-with-lease` (full JSON schema in [spec/adoption-templates.md](spec/adoption-templates.md)):

```sh
EMPTY_TREE=$(git hash-object -t tree /dev/null)
LEASE_OID=$(git commit-tree "$EMPTY_TREE" < lease.json)

# 1. Atomic acquire (fails closed if ref already exists)
git push origin "$LEASE_OID:refs/claims/ENG-142" --force-with-lease=refs/claims/ENG-142:

# 2. Atomic heartbeat renewal (CAS against exact previous $PREV_OID)
PREV_OID="$LEASE_OID"
LEASE_OID=$(git commit-tree "$EMPTY_TREE" < lease_renewed.json)
git push origin "$LEASE_OID:refs/claims/ENG-142" --force-with-lease="refs/claims/ENG-142:$PREV_OID"

# 3. Atomic release (CAS against current $LEASE_OID)
git push origin :refs/claims/ENG-142 --force-with-lease="refs/claims/ENG-142:$LEASE_OID"
```

**Honest Fencing and Operational Guardrails:** Be completely candid about what client-side ref leases can and cannot guarantee:

- **Server-side branch protection is the actual write fence:** A client-side check of `lease_epoch` is best-effort duplicate suppression, not an airtight distributed lock (a paused Worker can still pass a stale local epoch check before pushing - a classic time-of-check/time-of-use race). Rely on **server-side branch protection, CI checks, and atomic main-branch merges** as the true write fence, using Git Ref CAS upfront to stop duplicate work and wasted tokens.
- **Short heartbeat TTL with deterministic CAS takeover:** Use a short agent heartbeat TTL (for example, `180 s` - `300 s`, renewed automatically via `$PREV_OID` CAS on step transitions) rather than a 60-minute stall window so an OOM-killed Worker does not wedge an `AFK` ticket for an hour. Once expired, another Worker acquires the lease cleanly via CAS against the expired OID, incrementing `lease_epoch` and logging an audit takeover entry.
- **Indefinite human claims:** Human claims set `"actor_kind": "HUMAN"` and `"expires_at": null`. They never expire and stay completely immune to automated agent preemption.
- **Pre-flight collision guards and tracker rollback:** Before claiming, reject closed tickets, tickets labeled `ready-for-human`, foreign human assignees, and any existing open PR or remote branch matching the ticket ID. If updating the tracker fails after acquiring the ref, release the ref atomically so both stay aligned.
- **Tracker-backed lease fallback:** If repository rulesets require signed commits on all refs, block custom `refs/claims/*` pushes, or accept fork PRs (or once concurrency scales past ~10 active Workers), swap cleanly to a tracker-backed or lightweight SQL/KV lease table enforcing identical CAS semantics and exit codes `0-5`.

| Exit Code | State | Meaning | Required Worker Action |
| :---: | :--- | :--- | :--- |
| **`0`** | `OK` | Lease acquired, renewed, verified, handed off, or released cleanly. | Proceed to the next runbook step. |
| **`1`** | `Missing` | Target ticket ID or expected claim ref does not exist. | Stop and report the invalid target to the Driver. |
| **`2`** | `Invalid / Local-MD` | Bad flags, malformed lease JSON, or single-actor local markdown tracker. | Fix arguments or run single-actor without multi-agent claiming. |
| **`3`** | `Conflict` | Another actor holds a live lease, human claim, open PR, matching branch, or `ready-for-human` tag. | Back off immediately and pick the next unblocked DAG ticket. |
| **`4`** | `Fail-Closed Transport` | Git remote or tracker API timed out, disconnected, or returned an unknown error. | Fail closed; never assume "unclaimed" or `0` conflicts. |
| **`5`** | `Fenced / Lost` | Remote `lease_epoch` advanced or lease expired mid-run. | Abort all pushes and writes immediately; tear down worktree cleanly. |

### 3.3 The Reordered 13-Step Tiered Runbook, SEV-1 Hotfix, and Merge Authority

Scale ceremony proportionally to blast radius across four explicit tiers (`Small`, `Medium`, `Large`, `Hotfix`). Pure read-only technical investigations or benchmarks use `ticket_type: chore` with zero production edits and an independent disproof review against primary sources.

| Tier | Trigger Criteria | Review Depth | Required Proof and Gate |
| :--- | :--- | :--- | :--- |
| **`Small`** | Tiny isolated edit (1-2 files, zero auth/money/schema/contract/CI paths; enforced by CI anti-gaming gate). Fast-track Worker path for 1-line fixes. | 1 fast correctness + minimalism review pass. | Stage 1-2 CI green + CI-signed proof summary. |
| **`Medium`** | Vertical-slice feature, bug fix, or refactor inside one service boundary. | 4 parallel independent review lenses (*Correctness*, *Spec & Standards*, *Smallest-Change Minimalism*, *Blast Radius*). | Applicable Stages 1-5 green + CI-signed Proof Artifact. |
| **`Large`** | Cross-module change, versioned contract evolution, schema migration, or critical-path/operational change. | Upfront design sign-off + 4 parallel review lenses + human review of invariants, test diffs, and Pure Critical-Path Core. | Dry-run & rollback plan, full Stages 1-5 green + CI-signed Proof Artifact. |
| **`Hotfix`** | **SEV-1 / 3 AM break-glass:** Active outage or urgent zero-day mitigation authorized by incident commander / on-call human. | Fast incident-commander verification of minimal mitigation or rollback. | Targeted smoke/health proof immediately **plus mandatory auto-filed ratchet & full-verification ticket due within 24 hours**. |

**The Reordered 13-Step Runbook:** Every code ticket follows **13 strictly chronological steps** (`runbook:01-plan` through `runbook:13-proof-handoff`). Crucially, **self-review, docstring refresh, and comment hygiene run at Step 04 BEFORE verification, PR review, and merge** - eliminating post-teardown code edits completely. Steps 08-10 execute via the Merge/Release pipeline (host merge queue, Driver, or human per Merge Authority) so coding Workers never sit idle holding open LLM sessions while waiting for deployment windows.

| Phase | Step | Label | Action and Exit Gate |
| :--- | :---: | :--- | :--- |
| **A. Plan & Test-First** | **01** | `runbook:01-plan` | Confirm root cause, `ticket_type`, `tier`, `owned_paths`, and checkable `INV-1..N` predicates before editing. |
| **A. Plan & Test-First** | **02** | `runbook:02-spec-tdd` | Provision isolated worktree and Runtime Isolation Envelope; write failing tests and invariants first (TDD), verifying failure for the exact missing behavior. |
| **B. Build, Polish & Prove** | **03** | `runbook:03-implement` | Implement the minimal complete fix strictly inside `owned_paths` until all failing tests pass cleanly. |
| **B. Build, Polish & Prove** | **04** | `runbook:04-hygiene` | **Pre-PR self-review, docstring refresh, and comment hygiene:** prune stale comments and lint suppressions, ratchet lint ceilings downward, refresh touched docstrings, and trim incidental diff bloat. |
| **B. Build, Polish & Prove** | **05** | `runbook:05-verify` | Run local 5-stage verification (applicable Stages 1-5) and assemble the verification bundle; allow max **3 bounce rounds** back to Step 03 before escalating `needs-human`. |
| **C. Review, Merge & Release** | **06** | `runbook:06-review` | Open PR with reversibility tag (`Two-way door` or `One-way door`); CI runs `owned_paths` guard and generates the **CI-signed immutable Proof Artifact**; run automated CI and independent adversarial review lenses. |
| **C. Review, Merge & Release** | **07** | `runbook:07-fix-findings` | Resolve every review finding, log closed-enum `ratchet-candidate:` entries, and confirm all CI checks and proof receipts are green. |
| **C. Review, Merge & Release** | **08** | `runbook:08-merge` | Merge through the Merge Train under the repository's **Merge Authority** level (host merge queue, Driver, or human). |
| **C. Review, Merge & Release** | **09** | `runbook:09-deploy` | Deploy when applicable (`merge_deploys: no` default), inside approved windows, with an executable rollback target recorded. |
| **C. Review, Merge & Release** | **10** | `runbook:10-monitor` | Verify post-deploy health and baseline telemetry against pre-deploy metrics; trigger rollback immediately on regression. |
| **D. Teardown & Handoff** | **11** | `runbook:11-teardown` | Tear down the Git worktree, delete the merged branch, and clean isolated test databases, sockets, and scratch directories. |
| **D. Teardown & Handoff** | **12** | `runbook:12-ratchet-close` | Run mechanical close CLI at `0` LLM tokens to harvest `ratchet-candidate:` entries into the audit ledger, update Quality Gate metrics, and close the ticket. |
| **D. Teardown & Handoff** | **13** | `runbook:13-proof-handoff` | Complete final human proof review (or async audit handoff under `Free Rein`) and release the claim lease atomically. |

**Three Merge Authority Levels (Decoupled from Deploy Authority):** Every repository configures Merge Authority explicitly, starting at `Restrictive` and graduating only when Quality Gate telemetry stays green (the stricter of repo config, org policy, or host branch protection always wins):

| Merge Authority Level | Feature / Integration Branches | `main` Branch | Operational Rule |
| :--- | :--- | :--- | :--- |
| **`Restrictive`** | Human merges | Human presses merge on every PR | Default for new repositories, critical-path auth/billing modules, and any repo with a tripped Quality Gate. |
| **`Branch Dominion`** | Agent merges verified slices to integration branches | Human reviews and merges promotion PRs to `main` | Useful for multi-slice epics assembled on a shared integration branch before one human promotion gate. |
| **`Free Rein`** | Agent merges | Agent merges directly to `main` once CI-signed Proof Artifact, `owned_paths` guard, and required reviews pass | Enabled only on mature, well-tested repositories; **Deploy Authority stays strictly decoupled (`merge_deploys: no`, `autonomous_deploy: no`)** unless explicitly opted in. |

**The 7 Golden Rules for Code Execution:**

1. **One ticket, one fix:** File out-of-scope discoveries as separate tickets instead of bundling drive-by refactors.
2. **Smallest complete change:** Write the minimum diff that resolves the root cause cleanly across callers, docstrings, and tests.
3. **Prove zero regressions:** Verify behavior across callers, versioned schemas, and contract suites before shipping.
4. **Deploy one change at a time:** Isolate releases so any production regression maps unambiguously to one change.
5. **Deploy inside approved windows:** Respect blackout windows, release calendars, and on-call readiness (except authorized SEV-1 `Hotfix` mitigations).
6. **Monitor against a baseline:** Compare post-deploy metrics directly against pre-deploy baselines with an executable rollback ready.
7. **Gate production writes:** Require explicit human approval for production writes unless the repository opted in with all six guardrails above active.

**Clear Escalation Triggers (`needs-human`):** A Worker stops, releases its lease cleanly, and applies `needs-human` instead of guessing whenever any of five triggers fires:

1. **System-wide design change:** The fix alters a versioned wire contract, cross-unit boundary, or schema outside ticket scope.
2. **New external dependency:** Solving the ticket requires adding or upgrading a third-party package (requires human supply-chain vetting, Section 4.2).
3. **Three failed Step 05 bounce rounds:** Three full build-and-fix loops still fail CI or checkable invariants (prevents Dumb-Zone thrashing).
4. **Missing production write sign-off:** A `Large` operational change, deploy, or live credential write lacks explicit human approval.
5. **Unresolvable ambiguity:** Ticket `INV-*` predicates contradict each other or cannot be verified against the codebase.

### 3.4 Parallel Execution, Hub-File Strategy, and Worktree Isolation

Traditional barrier waves dispatch N tickets and idle finished slots while waiting for the slowest PR. Pairing Geoffrey Huntley's fresh-context loop (Ralph Loop, mid-2025 `[6]`) with **Continuous DAG Dispatch** eliminates barrier stalls: the moment one Worker finishes, the Driver checks the Quality Gate (Section 2.3) and dispatches the next unblocked `AFK` ticket whose `owned_paths` are disjoint from every active Worker.

**Defeating Hub-File Serialization:** Parallel waves frequently collapse to concurrency `1` when unrelated vertical slices must all edit the same central "hub files" (one monolithic protocol schema, a root workspace dependency file, a central command registry, or a shared migration index). Keep parallelism real with three structural habits:

1. **Prefer append-only and auto-discovered layouts:** Split manifests per unit, place schema changes in a chronological `migrations/` directory (Section 5.4), and auto-register modular handlers so concurrent slices add new files rather than editing the same central line.
2. **Batch unavoidable shared-contract edits:** When a root manifest or shared wire schema genuinely must change, isolate that edit into a short dedicated integration ticket run cleanly between parallel feature waves.
3. **Reuse warm worktrees for Merge Train repairs:** If a Merge Train evicts a green PR due to a minor conflict on `main`, reuse a warm worktree and dispatch a lightweight **Rebase/Repair pass** (re-running Steps 05-07) instead of cold-restarting a fresh 13-step Worker from Step 01.

To prevent parallel PRs from causing $O(N^2)$ rebase storms on `main`, route green PRs through a **Three-Mode Merge Train**: (1) **Host Merge Queue (Preferred)** where GitHub/GitLab serializes rebases and final CI automatically, (2) **Driver-Serialized Train** where Workers exit after Step 07 and hand off to the Driver to merge serially, or (3) **Single-Ticket Fallback** for low-concurrency repos rebasing cleanly onto `origin/main`.

`git worktree` (highlighted by incident.io, June 27, 2025 `[7]`) isolates files and branches, not ports, databases, or mutable build caches. Provision a complete **Runtime Isolation Envelope** for every parallel Worker:

| Resource | Isolation Mechanism |
| :--- | :--- |
| **Filesystem and Branch** | `git worktree add ../wt-<id> -b <handle>/<id>-<slug> origin/main` outside the tracked repo tree (reusable in warm pools). |
| **Ports and IPC** | Ephemeral ports (`127.0.0.1:0`) or per-worktree Unix domain sockets (`$WT_RUN_DIR/svc.sock`); ban hardcoded localhost ports. |
| **Databases and State** | Per-worktree database/schema (`test_wt_<id>`) or ephemeral local data dir (`$WT_DATA_DIR`). |
| **Build Cache** | Per-worktree build target dirs backed by a content-addressed cache (such as `sccache`, Bazel, or BuildKit); never share mutable build dirs across parallel Workers. |
| **Env and Scratch** | Per-worktree `.env.test` and `$SCRATCH/<id>-<slug>/`, purged cleanly at Step 11 teardown. |

```mermaid
flowchart LR
    GRILL["1. Adversarial Grill (/grill, Scope and INV-*)"]
    SLICE["2. Vertical Slice Ticket (Type, Tier, Owned Paths)"]
    DAG["3. Continuous DAG Dispatch (Hub-File Split + Refill)"]
    CAS["4. Atomic CAS Lease (180s Heartbeat / Fallback)"]
    WT["5. Isolated Worktree (Ports, DB, Cache, Warm Reuse)"]
    RUN["6. Reordered 13-Step Runbook (TDD, Pre-PR Hygiene, CI Proof)"]
    TRAIN["7. Merge Train and Merge Authority (Queue or Driver)"]
    CLOSE["8. Teardown, 0-Tok Ratchet and Proof Handoff"]
    HUMAN["Escalation: needs-human (Release Lease and Stop)"]

    GRILL -->|"Shaped Slices"| SLICE
    SLICE -->|"Unblocked AFK"| DAG
    DAG -->|"Acquire Lease"| CAS
    CAS -->|"Active Lease"| WT
    WT -->|"Fresh Context <35%"| RUN
    RUN -->|"PR + CI-Signed Proof"| TRAIN
    RUN -.->|"Bounce > 3 or Blocked"| HUMAN
    TRAIN -->|"Merged (or Rebase Repair)"| CLOSE
    CLOSE -->|"Quality Gate OK: Refill Slot"| DAG
```

*Diagram 3: Ticket Shaping, Atomic CAS Claiming, Reordered 13-Step Runbook, Hub-File-Aware Continuous DAG Dispatch, and Merge Train.*

### 3.5 Top Failure Modes and Section 3 Adoption Checklist

| Failure Mode | What Breaks Under Load or Agents | Mechanical Guardrail |
| :--- | :--- | :--- |
| **1. Horizontal Splits and `Small` Tier Gaming** | Layer-only tickets leave half-verified states; mislabeling risky diffs `Small` skips deep review lenses. | Run `/grill` for vertical slices with TDD `INV-1..N` predicates and enforce the CI anti-gaming gate on `Small` PRs. |
| **2. Hub-File Collisions and Non-Atomic Claims** | Shared registry files serialize parallel waves to `1`; tracker label polling spawns duplicate PRs. | Use append-only directories (`migrations/`, per-unit manifests), batch shared edits, acquire CAS leases with `180 s` heartbeats, and enforce branch protection as the write fence. |
| **3. Post-Teardown Hygiene and Merge Thrashing** | Editing comments/docstrings after merge breaks history; evicted PRs cold-restarting Step 01 waste minutes and tokens. | Run docstring/comment hygiene strictly at Step 04 pre-PR and dispatch lightweight Rebase/Repair passes on warm worktrees. |
| **4. Unbounded Retries and Undocumented Break-Glass** | Uncapped fix retries burn tokens in the Dumb Zone; ad-hoc 3 AM hotfixes leave permanent unverified debt. | Cap Step 05 at 3 bounce rounds before `needs-human`, enforce the 7 Golden Rules, and mandate 24h ratchet backfills on every `Hotfix`. |

**Section 3 Adoption Checklist:**

- [ ] Adversarial `/grill` shapes vertical-slice tickets declaring `ticket_type`, `tier` (`Small`, `Medium`, `Large`, `Hotfix`), `mode` (`AFK`/`HITL`), `owned_paths`, and TDD `INV-1..N` predicates.
- [ ] CI enforces both the `owned_paths` diff guard and the `Small`-tier anti-gaming gate.
- [ ] Parallel Workers claim tickets via atomic CAS leases (`refs/claims/<id>` with `$PREV_OID` heartbeat renewal or tracker-backed fallback), relying on server-side branch protection as the hard write fence.
- [ ] Workers follow the reordered 13-step runbook (Step 02 TDD test-first, Step 04 pre-PR docstring/comment hygiene, Step 06 CI-signed Proof Artifact, Step 11 teardown, Step 12 zero-token ratchet harvest, Step 13 proof handoff).
- [ ] Merge Authority (`Restrictive`, `Branch Dominion`, `Free Rein`) is explicitly configured and decoupled from Deploy Authority (`merge_deploys: no` default), with an audited SEV-1 `Hotfix` break-glass policy.
- [ ] Append-only layouts minimize hub-file collisions, warm worktrees isolate ports/DBs/caches, and Continuous DAG Dispatch drives open boards to zero.

---

## 4. Supply Chain Discipline and Stack Consolidation in the Era of Cheap Code

When coding agents produce tested first-party code in minutes, reflexively importing helper packages - or scattering a small team across three runtime languages - trades tiny short-term convenience for permanent supply-chain and maintenance drag.

### 4.1 Stack Consolidation and Why Cheap Code Inverts Dependency Risk

**Stack Consolidation (Prefer One Primary Language):** Supply-chain discipline begins before the first package install. A 1-5 engineer team building a multimodal ecosystem should default to **one primary language** across the Brain, Services, CLIs, and core test harnesses. Every additional language multiplies package registries, lockfile formats, build caches, CVE scanners, runtime upgrades, and simulation harness plumbing. Consolidating onto one primary language applies the exact same minimalism discipline at the ecosystem level: one unified build/test/sim path, one security patching pipeline, and far lower context switching for both humans and coding agents. Polyglot runtimes remain an explicit, justified exception behind a versioned contract (Section 5.2), never accidental sprawl.

At the package level, cheap code flips the dependency trade-off completely. Importing a convenience package pulls dozens of transitive maintainers and arbitrary build scripts onto developer laptops, CI runners, and production hosts:

- **Transitive explosion:** Zimmermann et al. (USENIX Security 2019 `[9]`) tracked average npm direct dependencies rising from 1.3 (2011) to 2.8 (2018), yet transitive trees still reached ~79-80 packages across ~39 maintainers, with up to 40% carrying known vulnerabilities.
- **Malicious package scale:** Sonatype (2024 and 2025/2026 `[11]`) recorded 512,847 malicious packages in its 2024 report and 454,648 in 2025, surpassing 1.233 million cumulative malicious packages since 2019 (>99% npm).
- **Slopsquatting:** Spracklen et al. (USENIX Security 2025, arXiv:2406.10279 `[12]`) tested 16 LLMs across 576,000 Python and JavaScript samples and observed a 19.7% package-name hallucination rate (205,474 fabricated names: 5.2% commercial, 21.7% open-source), with 43% repeating consistently across 10 of 10 runs. Bar Lanyado registered hallucinated `huggingface-cli` and logged >30,000 downloads in three months; Seth Larson coined "slopsquatting" in April 2025 `[12]`.

High-impact supply-chain incidents show how one casual dependency compromises entire fleets `[10]`:

| Incident | Year | Failure Mechanism | Impact |
| :--- | :---: | :--- | :--- |
| **`left-pad`** | 2016 | Author unpublished an 11-line helper from npm. | Broke thousands of downstream builds worldwide. |
| **`event-stream`** | 2018 | Social-engineered maintainer handoff injected `flatmap-stream`. | Targeted Bitcoin wallets across ~2M weekly downloads. |
| **`xz-utils` (CVE-2024-3094)** | 2024 | Multi-year maintainer takeover hid a backdoor in `liblzma` 5.6.0/5.6.1. | CVSS 10.0 SSH compromise caught via a ~500 ms login delay. |
| **`polyfill.io`** | 2024 | Domain acquisition swapped a trusted CDN script for malicious payloads. | Poisoned >100,000 production websites. |
| **`tj-actions/changed-files` (CVE-2025-30066)** | 2025 | Mutable GitHub Action tags repointed to a secret-dumping commit. | CISA KEV compromise across >23,000 repositories. |

Rob Pike's Go Proverb (2015 `[13]`) holds with doubled force: *"A little copying is better than a little dependency."*

### 4.2 Conscious Build-vs-Trust Boundary and Never-Hand-Roll Guardrails

Blunt "never add dependencies" rules push overconfident agents into writing subtly broken security parsers, while arbitrary line-count ceilings on first-party utilities force teams to import bloated third-party SDKs for clean, domain-specific subsystems they ought to own. Replace size dogma with a **Conscious Build-vs-Trust Decision Tree**:

1. **Stdlib or Host OS First:** If your consolidated language's standard library or host OS solves the problem safely, use it directly (zero external deps, zero maintenance duplication).
2. **Hard Never-Hand-Roll Boundary (5 Core + 7 Subtle Security-Critical Domains):** Never casually hand-roll security-critical primitives, even when an LLM offers a deceptively short 50-line implementation. Select one audited, widely vetted library with human sign-off and pin it strictly across **all twelve domains**:
   - **Five Core Security Domains (OWASP Aligned):**
     1. *Cryptographic primitives:* AEAD ciphers, Argon2/scrypt KDFs, CSPRNGs, constant-time comparisons, digital signatures.
     2. *Transport security:* TLS stacks and X.509 certificate validation.
     3. *Identity state machines:* OAuth 2.1, OIDC, JWT, SAML, and WebAuthn protocol flows.
     4. *Durable consensus and storage engines:* ACID database engines and Raft/Paxos consensus.
     5. *Untrusted security-boundary parsers:* HTML/SVG XSS sanitizers, media codecs, archive extractors, XML, and PDF parsers.
   - **Seven Subtle Security-Critical Domains (Short to Write, Historically CVE-Dense):**
     1. *URL and IP SSRF canonicalization:* Octal/hex IPv4 forms, IPv4-mapped IPv6, DNS rebinding, and parser differentials bypass naive blocklists.
     2. *Unicode, bidirectional (bidi), and ANSI normalization plus path traversal:* Homoglyphs, Trojan Source directional overrides, and symlink/`..` escapes break string checks and log sanitizers.
     3. *RFC 8785 JCS canonical JSON:* Required for tamper-proof cryptographic request hashing (Section 9); ad-hoc serializers diverge on number formatting, Unicode escapes, and duplicate keys.
     4. *Untrusted regular expressions:* Backtracking regex engines suffer catastrophic ReDoS on adversarial input; use linear-time RE2-class engines for external patterns or strings.
     5. *Fixed-point currency and financial rounding:* IEEE-754 floats drift on cents; banker's rounding, currency exponents, and overflow edges require audited decimal/minor-unit libraries.
     6. *IANA and Daylight Saving Time (DST) timezone math:* Ambiguous/nonexistent local timestamps and recurring political tzdata changes break hand-rolled offset arithmetic.
     7. *HTTP, YAML, SQL, and CSV parsing and escaping:* Request smuggling, YAML alias bombs, SQL parameter injection, and CSV spreadsheet formula injection defeat naive string splitters.
3. **Deliberate First-Party Build (No Artificial Line-Count Ceiling):** Outside stdlib and the twelve Never-Hand-Roll domains, **build deliberately**. Hand-rolling a modular, well-tested subsystem - whether 40 lines of retry backoff or a 2,000-line workflow router, protocol framer, or internal metrics rollup - is often the superior trade when owning the code eliminates a sprawling transitive tree, keeps critical paths transparent to human review, and enables Stage 3 simmed I/O. Never copy-paste untracked third-party source files ("shadow vendoring"), which hides CVEs from automated scanners; either own genuine first-party code or pin a tracked dependency.
4. **Vetted External Domain Library:** When a complex domain outside stdlib genuinely warrants an external package (such as database drivers, RPC frameworks, or OTel exporters), stop the coding ticket for human supply-chain vetting (transitive footprint, maintainer health, license, CVE history, install-script behavior) before pinning.

**Native-First Counterbalance (4-Question Vetting Gate):** Prevent "Not-Invented-Here" rewrites of clean stdlib or OS APIs by requiring four short written answers on every new external dependency or native override: (1) *Necessity* (what specific gap blocks stdlib?), (2) *Boundary Check* (does it touch any of the 12 Never-Hand-Roll domains?), (3) *Blast Radius* (transitive count, install scripts, FFI/unsafe footprint), and (4) *Exit Condition* (when can it be removed or replaced?). Track native overrides under a downward-only CI ceiling (`max_overrides = N`).

### 4.3 Pinning Matrix, Emergency Zero-Day Bypass, Build Hygiene, and Three-Zone Trust Model

Combine OpenSSF Scorecard `Pinned-Dependencies` checks `[13]`, safe build sandboxing, urgent vulnerability response, and explicit egress boundaries (full checklists in [spec/adoption-templates.md](spec/adoption-templates.md)):

| Artifact Class | Required Standard | Forbidden (CI Fails Red) |
| :--- | :--- | :--- |
| **Direct Dependencies** | Exact version pins (`=1.2.3`, `1.2.3`, `==1.2.3`) in leaf apps/services (hashed lockfiles for shared internal libraries); 1 package manager and 1 hashed lockfile per language. | Floating ranges (`^`, `~`, `*`, `>=`, `latest`) in leaf services; dual lockfiles. |
| **CI and Local Installs** | Lockfile-enforced installs (`cargo --locked`, `npm ci`, `pip --require-hashes`, `uv sync --frozen`). | Mutable resolution (`npm install`, unlocked syncs). |
| **Install Scripts and Builds** | Untrusted lifecycle scripts disabled (`npm ci --ignore-scripts`, `pip install --only-binary=:all:`); zero-secret build sandboxes; explicit private registry scoping (ban `--extra-index-url` confusion). | Unrestricted `postinstall`/`setup.py` execution; build secrets exposed during package fetch. |
| **Manifest and Lockfile Ownership** | Mandatory human `CODEOWNERS` review on **both** dependency manifests (`Cargo.toml`, `package.json`, `pyproject.toml`, `go.mod`) and lockfiles (plus wrapper scripts). | Unreviewed manifest or lockfile edits inside feature PRs. |
| **CI Actions, Skill Packs, Images** | 40-char immutable Git commit SHAs (`uses: org/action@<40-char-sha>`); `@sha256:` OCI digests; pinned toolchain versions. | Mutable tags (`@v4`, `@main`, `:latest`) or runner defaults. |
| **Patch Cadence and Zero-Day Bypass** | Routine bumps via Renovate/Dependabot with 3-7 day release-age cooldown **plus fail-closed CI CVE/KEV scanner** (`osv-scanner`, `cargo-audit`, `Trivy`) and a **signed Emergency Zero-Day / KEV Bypass** for immediate urgent patches. | Pin-and-forget rot, day-0 routine auto-merge, or cooldowns blocking active zero-day/KEV fixes. |
| **Anti-Slopsquatting** | Harness tool guards block coding Workers from running live package installs; new packages trigger `needs-human`. | Autonomous `npm install`, `pip install`, or `cargo add`. |

**Three-Zone Trust Model (Build Isolation + Explicit Runtime Egress Allowlist):** Never let privileged runtimes fetch unverified artifacts from public registries, while keeping runtime networking practical for both local workstation tools and cloud SaaS services that legitimately talk to databases, KMS, OIDC IdPs, and external APIs:

- **Zone 2 (Ephemeral, Zero-Secret Fetcher):** Build-time download stage with egress restricted strictly to pinned registries, zero production secrets, zero host entitlements, untrusted install scripts disabled, and an ephemeral filesystem staging exact pinned bytes.
- **Zone 3 (Offline Cryptographic Verifier):** Zero network access. Enforces **universal SHA-256 lockfile hash verification** across every dependency plus fail-closed CVE/KEV checks, layering SLSA/Sigstore Cosign provenance verification on first-party build artifacts and OCI base images. Fails closed on any mismatch.
- **Zone 1 (Explicit Egress Allowlist Runtime):** Zero package-registry egress and default-deny outbound networking. Every core Service declares its exact permitted outbound endpoints (for example, internal Brain/database mesh, OIDC identity provider, or a dedicated egress-broker Service for external vendor APIs) as an audited **Explicit Egress Allowlist** enforced outside the application process.

*(Practical ramp for 1-5 engineer teams: universal hashed lockfiles, disabled install scripts, zero-secret CI builds, fail-closed CVE scanning, and Explicit Egress Allowlists start on Day 1; full offline SLSA/Cosign verification and dedicated egress-broker Services layer cleanly as high-security production hardening.)*

**Confined Footgun Wrappers and Prompt Injection Hygiene:** Wrap dangerous APIs inside one audited module per capability: raw SQL, shell exec, ambient clocks, unguarded HTTP clients, unchecked integer arithmetic, and panicking unwraps. CI lints ban raw calls outside those wrappers with a clear fix hint pointing to the safe wrapper. Treat package READMEs, release notes, and external skill packs as untrusted data pinned by 40-char commit SHAs.

```mermaid
flowchart LR
    NEED["Need Capability X (Consolidated Primary Language)"]
    Q1{"Q1: In Stdlib or OS?"}
    Q2{"Q2: In 5 Core or 7 Subtle Never-Hand-Roll Domains?"}
    Q3{"Q3: Deliberate First-Party Build Beats Dependency Bloat?"}
    STDLIB["Use Native or Stdlib (0 External Deps)"]
    HAND["Build Deliberate Modular Unit + Stage 1 Tests"]
    HUMAN["Human Gate + Manifest/Lockfile Exact Pin"]
    Z2["Zone 2: Ephemeral Zero-Secret Fetcher (No Install Scripts)"]
    Z3["Zone 3: Offline Verifier (SHA-256 + CVE/KEV + SLSA)"]
    Z1["Zone 1: Explicit Egress Allowlist Runtime"]

    NEED --> Q1
    Q1 -->|"Yes"| STDLIB
    Q1 -->|"No"| Q2
    Q2 -->|"Yes"| HUMAN
    Q2 -->|"No"| Q3
    Q3 -->|"Yes"| HAND
    Q3 -->|"No"| HUMAN
    HUMAN -->|"CODEOWNERS Approved"| Z2
    Z2 -->|"Staged Bytes"| Z3
    Z3 -->|"Fail-Closed Pass"| Z1
```

*Diagram 4: Conscious Build-vs-Trust Decision Tree and Three-Zone Supply-Chain Separation with Explicit Runtime Egress Allowlists.*

### 4.4 Top Failure Modes and Section 4 Adoption Checklist

| Failure Mode | What Breaks Under Load or Agents | Mechanical Guardrail |
| :--- | :--- | :--- |
| **1. Subtle Security Hand-Rolling or Shadow Vendoring** | Cutting dependencies without naming subtle CVE domains yields broken SSRF URL parsers, bidi bypasses, or ReDoS; copy-pasted third-party files hide CVEs. | Enforce all 5 Core + 7 Subtle Never-Hand-Roll domains, ban untracked inline vendoring, and run the 4-Question Vetting Gate. |
| **2. Install-Script Compromise and Dependency Confusion** | Even pinned lockfiles run malicious `postinstall`/`setup.py` hooks or resolve private names from public registries. | Mandate `--ignore-scripts`, `--only-binary=:all:`, zero-secret fetchers, explicit private registry scoping, and `CODEOWNERS` over both manifests and lockfiles. |
| **3. Cooldown Lockout vs. Floating Rot** | Mutable `@v4` and `^` pins invite `tj-actions` takeovers, while rigid 7-day cooldowns stall urgent zero-day fixes. | Require exact pins, 40-char SHAs, `@sha256:` images, 3-7 day routine cooldowns, fail-closed CVE/KEV CI scanning, and a signed Emergency Zero-Day / KEV Bypass. |
| **4. Unchecked Agent Installs and Stack Sprawl** | Allowing live Worker installs turns a 19.7% hallucination rate into automated slopsquatting; multi-language sprawl multiplies audit burden. | Consolidate onto one primary language and block autonomous package installs via harness tool guards. |

**Section 4 Adoption Checklist:**

- [ ] Ecosystem defaults to one consolidated primary language with 1 package manager, 1 hashed lockfile, exact direct pins in leaf services, and lockfile-enforced installs (`--locked`, `npm ci`, `--require-hashes`, `uv sync --frozen`).
- [ ] Both dependency manifests and lockfiles (plus CI workflows and wrapper scripts) require human `CODEOWNERS` approval.
- [ ] Untrusted install scripts are disabled (`--ignore-scripts`, binary-only wheels), CI fetch runs in zero-secret sandboxes, and private package registries are scoped against dependency confusion.
- [ ] CI actions, external scripts, and agent skill packs pin 40-char commit SHAs; OCI base images pin `@sha256:` digests.
- [ ] Repo enforces all 5 Core + 7 Subtle Never-Hand-Roll domains, bans untracked shadow vendoring, and applies the 4-Question Vetting Gate with downward `max_overrides`.
- [ ] Automated bumps enforce a 3-7 day cooldown paired with fail-closed CI CVE/KEV scanning and a documented Emergency Zero-Day / KEV Bypass.
- [ ] Runtime enforces default-deny networking with an audited Explicit Egress Allowlist per Service, and dangerous raw APIs sit behind single CI-enforced wrappers.

---

## 5. Recursive Modular Microsystems and Replaceable Architecture

In the era of cheap code, architecture succeeds when every layer - from top-level Services down to individual functions - is easy to inspect, isolate, test deterministically, and replace or redesign cleanly when assumptions change.

### 5.1 Recursive Modularity All the Way Down and Anti-Fragmentation Economics

Legacy teams often stop thinking about modularity at the service boundary, creating either giant monoliths that overflow agent context or distributed monoliths of tiny "nanoservices" crippled by network hops and lockstep deploys.

Agent-era software applies **Recursive Modularity All the Way Down**:

- **System level:** Clean separation of concerns across Services coordinated by the Brain behind versioned contracts.
- **Subsystem level:** One self-contained unit directory owning a complete business capability, its state schema, and its checkable `## Invariants`.
- **Submodule level:** Strict separation between a pure domain `core/` and injectable `adapters/` handling every I/O seam.
- **Function level:** Focused functions with clear types, explicit error handling, and first-class docstrings (Section 2.1).

Because every zoom level exposes an explicit seam and docstring, a human or coding agent can inspect any layer, ask *"Is this still the best way to do this?"*, and replace or improve that unit cleanly without ripple damage across the codebase.

Four classic design foundations ground this model `[14]`:

- **Information hiding (Parnas, 1972):** Organize boundaries around design decisions likely to change, not execution steps, keeping rewrites local.
- **Deep modules (Ousterhout, 2018/2021):** Hide substantial complexity behind narrow, simple interfaces so callers spend minimal `<35%` context tokens while implementors refactor freely.
- **Sacrificial replaceability (Fowler, 2004/2014; Newman, 2015/2021):** Structure modules so discarding and rebuilding cleanly via Strangler Fig beats nursing brittle legacy debt.
- **Consumer-Driven Contracts (Robinson, 2006):** Automated consumer contract suites give coding Workers binary pass/fail proof whenever preserving backward compatibility.

At the same time, four empirical distributed-systems findings warn against premature network fragmentation `[15]`:

- **Deutsch's Eight Fallacies:** Every network hop introduces latency, partial failures, retries, and operational overhead.
- **Tail latency amplification (Dean & Barroso, CACM 2013):** Fanning out across $N=100$ remote calls at 99% compliance drives tail-outlier probability to $1 - 0.99^{100} \approx 63.4\%$.
- **Amazon Prime Video (March 2023):** Consolidating a fragmented Step Functions, Lambda, and S3 monitoring pipeline into one process reduced infrastructure cost by >90%.
- **Segment (2018):** Consolidating hundreds of per-destination microservices into one service ended shared-library churn and queue overhead.

Fowler's *MonolithFirst* discipline (`2015` `[14]`) applies directly: earn every network boundary with a measured operational driver.

### 5.2 Sizing by Coherent Responsibility and Working-Set Fit

Drop arbitrary line-count quotas for sizing modules. Splitting one cohesive domain into chatty remote sagas merely to satisfy a line-count target creates distributed complexity worse than the size it tried to avoid. Instead, size every module by two real engineering criteria:

- **Coherent responsibility (lower bound):** Own one complete business capability, its private persistent state, and its invariants end to end so routine operations never require multi-service distributed transactions.
- **Working-set fit (upper bound):** Ensure the working set required for any single change - public contract, docstrings, relevant pure `core/` submodule, `## Invariants`, and co-located Stage 1 tests - fits comfortably inside one Worker's `<35%` context window. When a cohesive subsystem grows large, decompose it *internally* through recursive submodules and crisp docstrings rather than shattering it across network hops.

**Decision (Reversibility):** Default to strictly isolated in-process units inside a modular monolith. An in-process unit with CI-enforced seam boundaries is a **Two-way door** - extracting it later is routine. A premature network split is a high-friction **One-way door**.

Extract an in-process unit into a standalone deployed process or OCI microsystem only when at least one concrete driver holds:

1. **Distinct hardware or scaling:** For example, a GPU, audio, or heavy media worker scaling independently from control logic.
2. **Trust-zone or fault isolation:** For example, an untrusted external fetcher or high-risk parser isolated from core business state (Section 4.3).
3. **Justified polyglot runtime exception:** For example, isolating a specialized low-level data plane in another language behind a strictly versioned contract when the consolidated primary language genuinely cannot meet latency or hardware constraints.
4. **Independent release cadence:** Distinct operational lifecycles requiring independent deploy schedules without lockstep releases.

### 5.3 Pure Critical-Path Core, Mandatory Simmed I/O Seams, and Unit Layout

Store every unit inside one self-contained directory. Adding a capability creates one cohesive folder; retiring it deletes one folder cleanly.

```text
units/billing-ledger/
├── README.md        # ## Seams and checkable ## Invariants (INV-1..N)
├── contract/        # Narrow versioned interface + CDC conformance suite
├── core/            # Pure critical-path logic (zero I/O) + docstrings
├── adapters/        # Transport-edge real + build-time simmed I/O seams
├── migrations/      # Chronological schema history (or unit slice of root migrations/)
├── tests/           # Stage 1 PBT corpora, Stage 2 integration/sim-drift, Stage 3 seeds
└── Containerfile    # Optional @sha256:-pinned, non-root, read-only OCI image
```

Prose architecture guidelines decay at agent speed. Enforce four structural rules in CI on every PR:

1. **Unidirectional DAG:** Units import only shared **versioned** contracts - zero sibling-unit imports and zero cycles. Cross-unit interactions cross explicit seams (the Brain, versioned RPC, or typed events). A CI dependency-graph check fails red on any illegal import.
2. **Pure Critical-Path Core:** Isolate every critical-path decision - money calculations, authorization checks, state transitions, quota limits, and invariant enforcement - inside a pure, side-effect-free `core/` module. A CI check fails if `core/` imports filesystem, network, ambient clock, randomness, or database libraries. Beyond testability, this serves a vital human goal: **critical-path code stays dead-simple for a human engineer to read, reason about, and verify directly** during proof review (Section 2.4).
3. **Mandatory Simmed I/O Seams:** Every I/O boundary - network sockets, external HTTP APIs, disk storage, system clock, randomness, and database queries - **MUST sit behind an injectable, simmable seam** with separate build-time real and sim implementations (never runtime mock flags). **Explicitly welcome the extra seam code:** writing these thin transport-edge seams is intentional, high-value engineering, not bloat. Those seams are what unlock Stage 3 deterministic simulation, Stage 4 agent fuzzing, and deterministic invariant proofs across the entire ecosystem. Place the seam at the transport edge so real retries, timeouts, serialization, and signing execute inside every Stage 3 simulation.
4. **Checkable `## Invariants` and First-Class Docstrings:** Every unit's `README.md` maps each predicate (`INV-1`, `INV-2`) 1:1 to enforcing Stage 1 property tests, Stage 3 sim seeds, or Stage 4 fuzz checks, while every public module, seam, and function carries an accurate docstring explaining its contract and side effects.

### 5.4 Replaceability, Freedom to Redesign, and Stateful Migrations

Clean seams, automated contracts, and disciplined packaging turn full service replacements - whether eliminating debt or re-architecting a core subsystem - into routine, low-risk tickets. Local workstation ecosystems run this exact protocol on native binaries and local conformance suites; networked multi-host deployments package standalone units as hardened `@sha256:`-pinned, non-root, read-only OCI images (distroless or scratch, dropped Linux capabilities, out-of-process health endpoint, SBOM and provenance attestations).

**Drop-In Swaps vs. Explicit Freedom to Redesign:** Consumer-Driven Contracts (CDC) protect backward-compatible swaps when existing downstream semantics should stay intact. Replaceability must **never** ossify bad historical assumptions, however. When revisiting a module reveals flawed invariants or a cleaner domain abstraction, teams retain explicit **Freedom to Redesign** the contract through strictly versioned, change-logged evolution (Section 10) rather than preserving legacy quirks forever.

**Mandatory Legacy-Behavior Extraction Audit:** Before starting a clean-room rewrite, run a short extraction audit on the incumbent unit (checking implicit defaults, error shapes, undocumented consumer dependencies under Hyrum's Law, and historical dirty data in storage). Classify every discovered behavior explicitly into one of two buckets:

- **`Preserve in CDC`:** Real downstream requirement; lock it into the contract and conformance tests before coding begins.
- **`Intentionally Redesign`:** Legacy quirk or broken invariant being retired; document the versioned migration path explicitly in the changelog and consumer upgrade plan.

Hand the clean-room coding Worker only `contract/`, the classified behavior spec, `## Invariants`, seam definitions, and tests - never the messy incumbent implementation, so the agent does not copy old defects.

**Single Chronological `migrations/` Folder and Stateful Cutovers:**

Stateless compute units swap smoothly behind shadow and canary routing, while **stateful units** (ledgers, auth stores, configuration registries) require explicit storage discipline:

- **One chronological `migrations/` history:** Keep all persistent schema evolutions inside **one ordered chronological `migrations/` folder** (`migrations/0001_init.sql`, `migrations/0002_add_credit_notes.sql`, ...) rather than scattering DDL across ad-hoc scripts or implicit ORM state. Both humans and coding agents can read the complete, linear evolution of persistent state in a single directory - and appending ordered migration files eliminates hub-file merge collisions across parallel Workers (Section 3.4).
- **Expand-and-contract cutovers:** For stateful replacements, never run destructive in-place schema flips during cutover. First *expand* the schema additively via a new migration so both v1 and v2 operate cleanly; backfill and verify data invariants (using read-only shadow markers on mirrored reads so shadow traffic never collides on idempotency keys); route canary traffic through the ingress/L7 proxy while comparing v1 vs. v2 latency, error, and invariant telemetry via `QueryMetrics` tagged with **`release_track`** (Section 10.4); and finally *contract* deprecated columns and delete the incumbent unit once soak criteria pass.

Run the **6-Step AI-Era Replaceability Protocol** for any unit swap or redesign:

```mermaid
flowchart LR
    S1["1. Legacy Audit and Baseline Contract (Preserve vs. Redesign)"]
    S2["2. Capture Perf and Golden Baselines (QueryMetrics)"]
    S3["3. Clean-Room Worker Build (Contract and Classified Spec Only)"]
    S4["4. Verify Candidate (CDC, Stage 2-4, Golden Diff)"]
    S5["5. Expand-Contract Migration and L7 Canary (release_track)"]
    S6["6. Contract Schema and Delete Incumbent Unit"]

    S1 --> S2
    S2 --> S3
    S3 --> S4
    S4 --> S5
    S5 --> S6
    S4 -.->|"Contract or Sim Fail"| S3
    S5 -.->|"Baseline Regression"| S2
```

*Diagram 5: 6-Step AI-Era Replaceability Protocol combining Legacy Behavior Audits, Freedom to Redesign, Expand-and-Contract Migrations, and Canary Telemetry.*

1. **Run the Legacy-Behavior Audit and baseline the contract:** Classify incumbent quirks into `Preserve in CDC` vs. `Intentionally Redesign`, close gaps in CDC suites, Stage 2 integration tests, Stage 3 sim seeds, and `## Invariants`, and confirm additive `migrations/` compatibility.
2. **Capture performance and golden baselines:** Record mergeable latency distributions, error rates, memory footprint, and golden input/output transcripts from the running incumbent via standardized `QueryMetrics` baselines.
3. **Generate clean-room code in an isolated worktree:** Give a fresh Worker only `contract/`, the classified spec, `## Invariants`, simmed I/O seam interfaces, and tests - never messy legacy internals.
4. **Verify the candidate build:** Build the replacement binary or OCI image and require 100% passes across CDC suites, Stage 2 integration and sim-drift checks, Stage 3 sim seeds, Stage 4 agent fuzzing, and differential replay.
5. **Cut over via expand-and-contract and canary routing:** Apply additive `migrations/`, run read-only shadow mirroring (marked to avoid idempotency collisions), then shift live traffic incrementally at the ingress/L7 proxy while comparing v1 vs. v2 `release_track` metrics via `QueryMetrics` and aborting immediately on regression.
6. **Contract legacy schema and delete the incumbent completely:** Once soak criteria pass, run the contracting migration and delete the incumbent directory, image config, and routing shims so zero dead bridges remain.

### 5.5 Top Failure Modes and Section 5 Adoption Checklist

| Failure Mode | What Breaks Under Load or Agents | Mechanical Guardrail |
| :--- | :--- | :--- |
| **1. Over-Fragmented Nanoservices or Arbitrary LOC Splits** | Premature network splits spike tail latency (63.4% at $N=100$), inflate cost (Prime Video), and force lockstep deploys (Segment). | Modular-monolith default + 4-driver extraction gate + sizing by coherent responsibility and `<35%` working-set fit. |
| **2. Untestable I/O Coupling and Opaque Critical Paths** | Mixing network/DB/clock calls directly into business logic breaks Stage 3 sims and makes human review of money/authz logic painful. | Isolate Pure Critical-Path Core (CI zero-I/O check) and enforce Mandatory Simmed I/O Seams at every transport edge. |
| **3. Blind Rewrites and Destructive Stateful Cutovers** | Clean-room rewrites break undocumented Hyrum's Law edge cases or corrupt live DB schemas when swapping stateful units. | Run Step 1 Legacy-Behavior Audit (`Preserve` vs. `Redesign`), maintain one chronological `migrations/` folder, and require expand-and-contract + `release_track` canary soak. |
| **4. Shared Mutable DB Coupling** | Two units read or write private tables directly, so a contract-valid replacement silently breaks hidden SQL consumers. | Enforce per-service logical/role isolation (Section 7) and CI checks banning cross-unit database imports. |

**Section 5 Adoption Checklist:**

- [ ] Codebase applies recursive modularity (system -> subsystem -> submodule -> function) with accurate first-class docstrings at every public seam.
- [ ] Every unit lives in one self-contained directory (`README.md` with `## Seams` and `## Invariants`, `contract/`, `core/`, `adapters/`, `tests/`) and passes an automated CI unidirectional-DAG check.
- [ ] Critical-path logic (money, authz, state transitions, hard limits) lives inside a Pure Critical-Path Core verified by a CI zero-I/O test.
- [ ] Every I/O boundary (network, disk, clock, RNG, DB, external API) sits behind an injectable build-time Simmed I/O Seam powering Stage 3 sims and Stage 4 fuzzing.
- [ ] Schema history lives in one ordered chronological `migrations/` directory, and stateful replacements use expand-and-contract cutovers with `release_track` canary comparisons.
- [ ] Every standalone microsystem documents its extraction driver (and hardened OCI packaging where deployed remotely) and has completed a dry run or live run of the 6-Step Replaceability Protocol (including the Legacy-Behavior Audit).

---

## 6. The Control Plane - Brain and Nerves

A multimodal software ecosystem needs one authoritative Control Plane (the **Brain**) that must never go down, wired to every Service and Surface through one versioned, change-logged protocol contract (the **Nerves**). The Brain acts as an active heartbeat coordinator, live fleet directory, and single rendezvous point while keeping bulk binary payloads off the control path.

### 6.1 Active Heartbeat Coordinator, Protocol-Agnostic Nerves, and the Browser Edge Adapter

Every Service and Surface in the ecosystem knows one canonical address: the Brain. Unlike a passive API proxy that only wakes up when requests arrive, the Brain is an active operational participant. Services open persistent sessions to the Brain on startup, register their versioned capability manifests, and answer continuous heartbeat checks. In return, the Brain tracks live instance health, configuration convergence, exclusive resource leases, circuit-breaker state, and authorization decisions from one central vantage point.

**Protocol-agnostic Nerves wire contract:** The Nerves architecture defines required wire capabilities rather than mandating a single vendor transport product. Any compliant Nerves binding must provide five properties:

1. **Persistent bidirectional streaming with flow control** so the Brain can push live configuration, dispatch commands, and monitor heartbeats while Services report readiness and acknowledgments on one session.
2. **Typed, schema-validated envelopes** with bounded frame ceilings (`256 KiB` / `262,144` bytes) and structured, machine-actionable error details (`ControlErrorDetail`).
3. **Per-call deadlines and cancellation propagation** so timed-out requests cancel downstream work cleanly instead of piling up orphan tasks.
4. **Transport symmetry** across local inter-process communication (`0600` Unix domain sockets with OS peer credentials) and authenticated networks (TLS with mutual authentication or cryptographic bearer tokens).
5. **Versioned, change-logged wire evolution** supporting mixed-minor fleets without lockstep restarts (Section 10.1).

Teams choose the concrete transport binding that matches their runtime footprint without changing logical semantics. For networked multi-service deployments, **gRPC over HTTP/2 + TLS/UDS** ([spec/control_plane.proto](spec/control_plane.proto), `controlplane.v1`) provides a strong reference binding with native multiplexing, typed code generation, RFC-3986 name resolution (`unix://` locally, `dns://` remotely), and standard companion health checks (`grpc.health.v1.Health` `[16]`). For single-host workstation suites, **length-framed JSON over Unix domain sockets** (`0600` mode, `SO_PEERCRED` / `LOCAL_PEERTOKEN`) implements the identical logical contract with minimal dependencies.

**The Browser Edge Adapter pattern:** Web browsers cannot open raw Unix domain sockets, present client mTLS certificates reliably, or maintain native bidirectional RPC streams directly to an internal Brain. Never weaken the Brain's wire security or expose Services directly to work around browser limits. Instead, place a thin, same-origin HTTP/WebSocket **Edge Adapter** (for example, a gRPC-Web, Connect, or WebSocket transcoder) directly in front of the Brain:

- The Edge Adapter terminates browser sessions, validates same-origin session cookies, CSRF tokens, or WebAuthn assertions, and translates the verified session into a `PrincipalContext`.
- It proxies discovery, command invocation, state subscriptions, and step-up approval challenges verbatim to the Brain.
- It contains **zero domain logic**, **zero state mutation code**, and **zero database drivers** - keeping web UIs at 100% behavioral parity with CLIs, MCP servers, and automations.

### 6.2 Versioned Control Primitives, Optional Bulk Streams, and Core Operations

Every domain workflow added directly to the Brain pulls in domain dependencies, raises release churn, and turns localized bugs into fleet-wide outages. Keep the Brain's kernel small, **versioned, and change-logged**. Unlike static specs that lock in early mistakes, the control-plane protocol evolves deliberately through SemVer releases, an explicit changelog, and feature negotiation (`required_features`, Section 10.1), while domain features live inside registered Services.

Organize the Brain's contract around **four core control primitives** plus **one optional out-of-band bulk streaming escape hatch** (18 canonical RPCs in the reference binding [spec/control_plane.proto](spec/control_plane.proto)):

1. **Service (`service.*` - 6 RPCs):** `ControlSession`, `Discover`, `GetManifest`, `Invoke`, `GetOperation`, and `Lifecycle`.
2. **Config (`config.*` - 4 RPCs):** `ConfigGet`, `ConfigSet`, `ConfigUndo`, and `ConfigConvergence` (Section 7).
3. **State (`state.*` / `events.*` - 3 RPCs):** `PublishState`, `WatchState`, and `ManageLease`.
4. **Log (`log.*` / `telemetry.*` - 4 RPCs):** `QueryLogs`, `QueryAudit`, `QueryMetrics`, and `ExportReplayBundle`, paired with standard OpenTelemetry Protocol (OTLP) ingestion and scoped health/introspection endpoints (Section 10).
5. **Optional Out-of-Band Bulk Stream (`stream.open` / `OpenStream` - 1 RPC):** Systems without large files or real-time media need only the four core primitives above. When Services stream high-rate audio, video, terminal PTY bytes, or bulk exports (`> 256 KiB`), `OpenStream` keeps bulk bytes strictly off the control path. The Brain authenticates and authorizes the caller, sends a `StreamAllocate` frame over `ControlSession` (receiving `StreamAllocateResult`) to reserve a Service data endpoint, logs the audit record, and returns a short-lived, single-use signed `capability_ticket` (`TTL <= 30 s`). Bulk data then flows directly between Surface and Service over a surface-appropriate transport - local file-descriptor handoffs (`SCM_RIGHTS` socketpair, `0600` seqlock shared memory, or sealed blob FD), direct service-to-service mTLS streams (`MTLS_QUIC`, `MTLS_GRPC_DATA`), or browser-safe channels (`STREAM_TRANSPORT_WSS_TICKET`, `STREAM_TRANSPORT_PRESIGNED_HTTPS`). The Brain handles `0%` of data-plane bytes (keeping Brain CPU `< 1%` at `>= 100 MB/s` or `60 Hz`), heartbeats never suffer head-of-line blocking, and open streams survive Brain restarts.

**3-Gate Kernel Admission Test:** Before adding any new operation to a versioned Brain release, require it to pass all three Necessary Constraints and at least one Admission Trigger. Unrecognized control verbs always fail closed with `UNIMPLEMENTED`.

| Gate | Requirement | Rule to Pass |
| :--- | :--- | :--- |
| **Constraint 1 (All 3 required)** | **Cross-Cutting Necessity** | Needed by `>= 2` unrelated Services; impossible cleanly behind `Invoke`. |
| **Constraint 2 (All 3 required)** | **Zero Domain Semantics** | Operates only on opaque envelopes, schemas, leases, identities, or telemetry. |
| **Constraint 3 (All 3 required)** | **Bounded Hot Path & Static Stability** | $O(1)$ opaque routing; live Services survive Brain restarts on cached LKG state. |
| **Trigger A (`>= 1` required)** | **Bootstrap** | Needed before Services can register or load config (`ControlSession`, `Discover`). |
| **Trigger B (`>= 1` required)** | **OS / Edge Privilege Handoff** | Requires OS supervisor control, `SCM_RIGHTS` FD passing, or signed bulk-ticket minting. |
| **Trigger C (`>= 1` required)** | **Single-Writer Control State** | Requires linearizable ownership of `brain_control` (config, leases, policy, operations). |

If a proposal fails any Constraint or fails all three Triggers, build it as a registered Service behind `Invoke`. Adding a Service is a reversible two-way door; expanding the Brain kernel is a long-lived one-way door.

#### Plain-English Specifications of the Core `service.*` Operations

Teams often treat control-plane RPCs as terse signatures without spelling out operational ownership. Each core `service.*` operation carries one clear responsibility:

- **`ControlSession` (Persistent Bidirectional Nerve and Active Heartbeat Loop):** Opened by every Service (and federated Bridge) as soon as it boots. The Service authenticates, sends a `HandshakeRequest` containing its SemVer protocol version, software version, supported features, and Draft 2020-12 capability manifest, and receives a `HandshakeResponse` with the active `brain_epoch`, `catalog_revision`, negotiated feature intersection, and heartbeat cadence. While the session stays open, the Brain actively monitors `Heartbeat` frames (carrying per-document applied config revisions and readiness), pushes live configuration snapshots (`ConfigPush` / `ConfigAck`), dispatches commands (`InvokeDispatch` / `InvokeDispatchResult`), allocates bulk data endpoints (`StreamAllocate` / `StreamAllocateResult`), receives passive service observations (`EventEmit`), and broadcasts `BrainDraining` notices ahead of restarts. Both `PeerFrame` and `BrainFrame` envelopes carry W3C `traceparent` and `tracestate` fields directly on every streaming frame. Without `ControlSession`, Services fall back to stale boot-time files, cannot receive live pushes, and the Brain cannot know which instances are healthy or converged.
- **`Discover` and `GetManifest` (Capability Advertisement and Live Catalog Queries):** Called by any Surface (UI, CLI, MCP server, Automation) to query what the ecosystem can currently do. `Discover` returns the permission-filtered live directory of ready Services, their compact `CapabilityCommand` summaries, active negotiated protocol features, non-fatal version-skew advisories, and the Brain's monotonic `catalog_revision`. By default `include_schemas = false` keeps responses compact for agent context budgets; callers fetch full Draft 2020-12 input/output schemas on demand via `GetManifest`. Without `Discover` and `GetManifest`, every UI, CLI, and MCP adapter hardcodes its own command list and drifts out of sync whenever a Service changes.
- **`Invoke` (Single Non-Bypassable Execution Verb):** Called by Surfaces and Services alike to execute any domain action. The Brain authenticates `PrincipalContext`, checks payload size (`<= 256 KiB`), inflight caps (`MAX_INFLIGHT_PER_PEER = 32`), `expected_catalog_revision`, and `required_features`, derives tamper-proof call-chain and reaction-depth metadata, evaluates deterministic authorization policy, checks caller-scoped idempotency before consuming any single-use approval token, validates `payload_json` against the manifest `input_schema`, appends an immutable audit record, and dispatches the call to the owning Service. `Invoke` supports synchronous responses, `dry_run: true` preview execution (guarded by `required_features`), and durable asynchronous execution returning an `operation_id`. Without `Invoke`, Surfaces call Services or databases directly, fracturing validation, policy enforcement, and audit trails.
- **`GetOperation` (Durable Async Status, Retry, and Approval Reconciliation):** Called by any Surface whenever an invocation runs asynchronously or times out mid-flight. Rather than blindly retrying a mutating call or executing a local fallback, the Surface queries `GetOperation` by `operation_id` or `(service_id, idempotency_key)` (bound strictly to the authenticated caller's `environment`, `tenant_id`, `sub`, and `act`). The Brain returns the authoritative durable state: `PENDING`, `AWAITING_APPROVAL` (with attached `ApprovalChallengeDetail` so disconnected clients can resume step-up confirmation cleanly), `SUCCEEDED` (with the stored receipt), `FAILED` or `REFUSED` (with `ControlErrorDetail`, including `CircuitOpenDetail` and `retry_after_ms` when applicable), or `UNKNOWN`. Without `GetOperation`, flaky networks trigger double mutations or opaque error states.
- **`Lifecycle` (Supervised Start, Stop, Reload, Drain, and Update Orchestration):** Called by authorized operators or automation to control Service processes (`START`, `STOP`, `REBOOT`, `RELOAD`, `UPDATE`, requiring an immutable `@sha256:` `target_artifact_digest` on updates). Services never `exec` or signal peers directly. After policy and step-up checks, the Brain delegates execution to a narrow host or cluster supervisor (`systemd`, `launchd`, OCI runtime, or cluster orchestrator) and tracks seven explicit `ServiceLifecycleState` transitions:

```text
STOPPED -> STARTING -> READY <-> DEGRADED -> DRAINING -> STOPPING -> STOPPED
               |         |
               +---------+--> CRASH_LOOP_BACKOFF (exponential backoff + jitter, max 60s)
```

Without `Lifecycle`, restarts and binary rollouts scatter into unaudited shell scripts outside policy control.

The reference Protobuf excerpt below ([spec/control_plane.proto](spec/control_plane.proto)) shows the versioned 18-RPC `ControlPlane` contract, streaming `traceparent` / `StreamAllocate` / `EventEmit` frames, `InvokeRequest` safety fields, and browser-capable `OpenStream` transports:

```protobuf
syntax = "proto3";
package controlplane.v1;

service ControlPlane {
  rpc ControlSession(stream PeerFrame) returns (stream BrainFrame);
  rpc Discover(DiscoverRequest) returns (DiscoverResponse);
  rpc GetManifest(GetManifestRequest) returns (GetManifestResponse);
  rpc Invoke(InvokeRequest) returns (InvokeResponse);
  rpc GetOperation(GetOperationRequest) returns (GetOperationResponse);
  rpc Lifecycle(LifecycleRequest) returns (LifecycleResponse);
  // Plus config.* (4 RPCs), state.* (3 RPCs), log.* (4 RPCs: QueryLogs, QueryAudit, QueryMetrics, ExportReplayBundle), and optional OpenStream (1 RPC) = 18 RPCs total.
  rpc OpenStream(OpenStreamRequest) returns (OpenStreamResponse);
}

message PeerFrame {
  string correlation_id = 1;
  oneof body {
    HandshakeRequest handshake = 2;
    Heartbeat heartbeat = 3;
    ConfigAck config_ack = 4;
    InvokeDispatchResult invoke_result = 5;
    EventEmit event_emit = 8;
    StreamAllocateResult stream_allocate_result = 9;
  }
  string traceparent = 6;           // W3C traceparent propagated per stream frame
  string tracestate = 7;            // Optional W3C tracestate vendor context
}

message BrainFrame {
  string correlation_id = 1;
  uint64 brain_epoch = 2;
  oneof body {
    HandshakeResponse handshake = 3;
    Heartbeat heartbeat_ack = 4;
    ConfigPush config_push = 5;
    InvokeDispatch invoke_dispatch = 6;
    BrainDraining brain_draining = 7;
    StreamAllocate stream_allocate = 10;
  }
  string traceparent = 8;           // W3C traceparent propagated per stream frame
  string tracestate = 9;            // Optional W3C tracestate vendor context
}

message InvokeRequest {
  string service_id = 1;
  string method = 2;
  bytes payload_json = 3;                // UTF-8 JSON <= 262,144 bytes (RFC 8785 JCS canonicalized)
  string idempotency_key = 4;            // Required for mutating verbs; evaluated BEFORE approval consumption & CAS
  string approval_token = 5;             // Optional single-use step-up token bound to canonical_args_sha256
  repeated string call_stack = 6;        // Honored ONLY from mTLS PEER_ROLE_BRIDGE; stripped & server-derived otherwise
  uint32 reaction_depth = 7;             // Brain-derived causal depth; checked against max_reaction_depth (default 3)
  uint32 hop_count = 8;                  // Cross-host bridge hops (max 1; honored only from PEER_ROLE_BRIDGE)
  string origin_client_id = 9;           // Propagated to events/deltas for self-echo suppression
  uint64 expected_catalog_revision = 10; // Optional: Brain rejects stale catalog before dispatch
  string parent_operation_id = 11;       // Server-verified in-flight parent op linking Service-to-Service call_stack
  string triggered_by_event_id = 12;     // Cooperative trigger link; Brain stamps causal_chain & increments reaction_depth
  uint32 max_reaction_depth = 13;        // Optional caller cap; Brain enforces min(policy_max, default 3)
  repeated string causal_chain = 14;     // Brain-stamped causal ancestor IDs for cycle detection
  repeated string required_features = 15;// Must-understand modifiers; fails closed with ERROR_CODE_UNSUPPORTED_FEATURE
  bool dry_run = 16;                     // MUST include "dry_run" in required_features for MINOR_AHEAD safety

  reserved 90 to 99;
  reserved "bypass_policy", "inline_admin_password";
}

enum StreamTransportKind {
  STREAM_TRANSPORT_KIND_UNSPECIFIED = 0;
  STREAM_TRANSPORT_KIND_UDS_FD_SOCKET = 1;  // Local SCM_RIGHTS socketpair handoff
  STREAM_TRANSPORT_KIND_UDS_FD_SHM = 2;     // Local 0600 seqlock shared-memory ring FD
  STREAM_TRANSPORT_KIND_UDS_FD_BLOB = 3;    // Local sealed/immutable file descriptor
  STREAM_TRANSPORT_KIND_MTLS_QUIC = 4;      // Remote peer-to-peer mTLS QUIC channel
  STREAM_TRANSPORT_KIND_MTLS_GRPC_DATA = 5; // Remote direct mTLS gRPC data channel
  STREAM_TRANSPORT_WSS_TICKET = 6;          // Browser-safe WebSocket over TLS with single-use ticket
  STREAM_TRANSPORT_PRESIGNED_HTTPS = 7;     // Browser/NAT-safe pre-signed HTTPS bulk upload/download
}
```

**Transport bounds and scoped introspection:** Every control message stays at or below `256 KiB` (`ERROR_CODE_PAYLOAD_TOO_LARGE` redirects large payloads to `OpenStream`), peers stay bounded at `MAX_INFLIGHT_PER_PEER = 32`, every unary call carries an explicit deadline with downstream cancellation, and protocol reflection (such as `grpc.reflection.v1.ServerReflection` `[16]`) binds strictly to local UDS or internal authenticated networks, never public endpoints.

### 6.3 High-Availability Brain, Static Stability Separation, and Circuit Breakers

Because the Brain must never become a fragile bottleneck, teams must be honest about what state lives inside a running Brain process. Pretending the Brain is completely stateless behind arbitrary round-robin load-balanced replicas fails in practice: persistent `ControlSession` streams pin to one Brain process, active heartbeat timers and in-flight dispatch tables live in memory, and per-service circuit breakers split into inconsistent fractions across uncoordinated replicas.

Solve Brain high availability cleanly at the architectural pattern level for a 1-5 engineer team:

- **Durable control store + Active-Standby leader failover:** Persist all durable control state (`brain_control`: live configuration, registered manifests, leases, policies, operations, and `brain_epoch`) inside the unified ACID database family (Section 7). Run a single elected **Active Brain Leader** fenced by a durable leader lease alongside one or more warm **Hot Standby** instances. On leader crash or graceful drain, a standby acquires the lease sub-second, increments `brain_epoch` to fence any lingering stale writer, reloads authoritative manifests and leases from `brain_control`, and accepts reconnecting Services. On a single host, one supervised Brain achieves zero-drop restarts via supervisor socket activation (`systemd` / `launchd` listening FD handoff) plus `BrainDraining`. Teams that eventually outgrow single-leader throughput can introduce a session-aware router backed by a dedicated pub/sub layer rather than pretending live bidirectional streams are stateless.
- **Isolate command dispatch from heartbeats:** Separate high-volume `InvokeDispatch` traffic from `Heartbeat` and `ConfigPush` frames (using dedicated logical streams or prioritized queues) so a slow downstream command never stalls liveness checks or triggers false failover alarms.
- **Static Stability separation (Weiss & Furr, AWS Builders' Library `[16]`):** AWS's *Static Stability* and *Avoiding Fallback* principles dictate that a brief control-plane restart must never cascade into a data-plane outage, while rarely tested client fallbacks fail during real incidents. Maintain a crisp split:
  - **Control-plane actions** (config pushes, discovery updates, administrative mutations, policy changes, and new stream authorizations) route strictly through the Brain and pause fail-closed during a failover.
  - **Steady-state data-plane traffic** keeps running uninterrupted across a brief Brain failover: Services hold cached Last-Known-Good (LKG) configuration on disk (`0600`), already-open `OpenStream` binary channels stay connected directly between peers, and hot data-plane Services holding cached short-lived policy or peer leases continue serving steady-state workloads until the Brain leader returns and reconciles.
- **Honest latency accounting:** Local cached policy evaluation inside the Brain executes in `< 1 ms`. Routing Service-to-Service control calls through the Brain adds one controlled network hop in exchange for uniform identity, policy, tracing, and loop protection; reserve direct out-of-band `OpenStream` channels for high-frequency or low-latency binary data planes.

**Functional state ownership, leases, and circuit breakers:**

- **`PublishState` and `WatchState`:** Each Service is the exclusive writer for its own state keys; cross-owner writes fail closed with `PERMISSION_DENIED` (`ERROR_CODE_FORBIDDEN_STATE_OWNER`). Other Services and Surfaces mutate domain state solely through audited `Invoke` calls. `WatchState` streams `StateDelta` frames fenced by `(brain_epoch, since_seq)` from a bounded replay ring, emitting `resnapshot_required = true` after an epoch jump or ring overflow.
- **`ManageLease`:** Exclusive resources (such as an audio capture device or singleton scheduler) coordinate through `ManageLease` (`ACQUIRE`, `RENEW`, `RELEASE`), receiving a strictly monotonic `fencing_token` checked via `expected_fencing_token` and auto-released deterministically on process exit or TTL expiry.
- **Per-service circuit breakers:** Inside the active Brain leader, a per-service breaker isolates wedged Services without splitting failure counts across replicas:
  - **`CLOSED -> OPEN`:** Trips after `5` consecutive transport or 5xx faults within `10 s`.
  - **`OPEN`:** Fails fast for `30 s` with `UNAVAILABLE` (`ERROR_CODE_CIRCUIT_OPEN` plus `CircuitOpenDetail { service_id, retry_after_ms, consecutive_failures, opened_at }` attached to `ControlErrorDetail`).
  - **`HALF_OPEN`:** Admits `1` probe RPC after cooldown; closes on success or re-opens on fault.

### 6.4 Controlled Service-to-Service Routing and Bounded Loop Prevention

Every Service-to-Service control call transits the Brain so identity, authorization, tracing, circuit breakers, and loop protection enforce uniformly. Every `Invoke` executes in a fixed 6-step order (aligned with Section 9.4's idempotency-before-consumption rule):

1. Authenticate `PrincipalContext` (`sub`, `act`, `actor_kind`, `audience`, `tenant_id`, server-bound `environment`) and enforce payload (`<= 256 KiB`), `required_features`, and inflight bounds.
2. Derive authoritative `call_stack`, `causal_chain`, and `reaction_depth` server-side and enforce loop guardrails.
3. Verify `expected_catalog_revision` (if supplied) so stale plans fail closed (`ERROR_CODE_STALE_CATALOG_REVISION`).
4. Evaluate central `command_policies` via the deterministic policy engine (OPA or Cedar) before serving replays so a revoked principal can never replay cached receipts.
5. Evaluate caller-scoped idempotency `(environment, tenant_id, service_id, principal_sub, principal_act, idempotency_key)` + RFC 8785 JCS `canonical_input_digest` **before** consuming any single-use `approval_token` (exact replay returns the stored receipt; altered args return `ERROR_CODE_IDEMPOTENCY_MISMATCH`).
6. Atomically consume any valid single-use step-up approval alongside writing the durable operation record, validate `payload_json` against `input_schema`, append the audit event, and dispatch over `ControlSession` via `InvokeDispatch`.

**Brain-stamped causal tracking:** Under concurrent calls inside Service A, the Brain cannot tell from a socket alone which inbound dispatch triggered an outbound call. The Brain therefore strips client-supplied `call_stack`, `hop_count`, and `causal_chain` unless the peer is an authenticated `PEER_ROLE_BRIDGE`. Services supply `parent_operation_id` (verified against the Brain's live in-flight dispatch table), and reactive watchers supply `triggered_by_event_id`. The Brain stamps every downstream frame with an authoritative `causal_chain` token list and increments `reaction_depth` server-side.

Eight guardrails - four synchronous and four reactive - prevent deadlocks and autonomous cascades:

**4 Synchronous Call-Graph Guardrails:**

1. **Self-call block:** `caller_service_id == target_service_id` fails closed (`ERROR_CODE_SELF_CALL`).
2. **Cycle block:** If `target_service_id` already appears in the server-derived `call_stack` (`A -> B -> A`), fail closed (`ERROR_CODE_CYCLE_DETECTED`).
3. **Call depth cap:** `len(call_stack) >= 8` fails closed (`ERROR_CODE_MAX_DEPTH_EXCEEDED`).
4. **Bridge hop cap:** `hop_count > 1` on `PEER_ROLE_BRIDGE` fails closed (`ERROR_CODE_HOP_LIMIT_EXCEEDED`).

**4 Reactive Loop Guardrails:**

5. **Observation vs. control split:** `WatchState` and `EventEmit` are strictly read-only observations; mutations execute solely through audited `Invoke` or `ConfigSet` calls.
6. **Origin self-echo suppression:** Every `StateDelta` carries immutable `(origin_client_id, origin_operation_id)` so reactive subscribers ignore deltas caused by their own `instance_id`.
7. **Unmatched wildcard returns `nil`:** Route matchers resolving to zero targets return `nil` and increment a counter - never wildcard broadcasts or retry storms.
8. **Bounded `max_reaction_depth` and `causal_chain` cycle detection:** Blocking all reactive events at depth zero breaks normal multi-hop choreography (such as `PaymentReceived -> ProvisionLicense -> SendReceipt`) and forces unrelated teams into one giant coupled orchestrator. Instead, the Brain enforces a policy-configurable **`max_reaction_depth` (default `3`, overridable down to `0` for strict passive observers)** paired with **Brain-stamped `causal_chain` cycle detection**. Valid short event chains succeed cleanly; any cycle (an event re-entering a `(service_id, event_or_method)` already in `causal_chain`) or any chain exceeding `max_reaction_depth` fails closed with `ERROR_CODE_REACTION_CASCADE_BLOCKED`. Because `triggered_by_event_id` is cooperative if a buggy watcher omits it, pair bounded reaction depth with per-service rate and token-bucket budget breakers inside the Brain as a non-bypassable backstop.

```mermaid
flowchart TD
    subgraph Surfaces["Surfaces (PEER_ROLE_CLIENT)"]
        WEB["Web UI (Browser)"]
        EDGE["Browser Edge Adapter (Zero Domain Logic)"]
        CLI["CLI"]
        MCP["MCP Server (AI Agents)"]
        AUTO["Automation and Hardware"]
    end

    subgraph BrainBox["The Brain (Versioned Active-Standby Control Plane)"]
        LEAD["Active Brain Leader (4 Core Primitives + Optional OpenStream)"]
        STBY["Hot Standby Brain (Lease-Fenced Sub-Second Failover)"]
        CTRLDB[("brain_control Store (ACID + Lease + Policy + Config)")]
        TELDB[("brain_telemetry Store (OTLP + Audit + Metrics)")]
        SUP["Supervisor (systemd / launchd / OCI Runtime)"]
    end

    subgraph Services["Services (PEER_ROLE_SERVICE)"]
        SVC_A["Service A (Deep Microsystem + LKG Cache)"]
        SVC_B["Service B (Deep Microsystem + LKG Cache)"]
        DB_A[("svc_a Isolated Store")]
        DB_B[("svc_b Isolated Store")]
    end

    WEB -->|"Same-Origin HTTPS / WS"| EDGE
    EDGE -->|"Nerves RPC (<= 256 KiB)"| LEAD
    CLI -->|"Nerves RPC (<= 256 KiB)"| LEAD
    MCP -->|"Nerves RPC (<= 256 KiB)"| LEAD
    AUTO -->|"Nerves RPC (<= 256 KiB)"| LEAD
    LEAD --> CTRLDB
    STBY -.->|"Leader Lease Watch"| CTRLDB
    LEAD --> TELDB
    LEAD -->|"Lifecycle"| SUP
    SUP -.->|"Start / Stop / Update"| SVC_A
    SUP -.->|"Start / Stop / Update"| SVC_B
    LEAD <-->|"ControlSession (Heartbeats, ConfigPush, Invoke, StreamAllocate)"| SVC_A
    LEAD <-->|"ControlSession (Heartbeats, ConfigPush, Invoke, StreamAllocate)"| SVC_B
    SVC_A --> DB_A
    SVC_B --> DB_B
    WEB <-->|"Optional OpenStream (WSS_TICKET / PRESIGNED_HTTPS, 0% Brain Bytes)"| SVC_A
    MCP <-->|"Optional OpenStream (Local FD or Direct mTLS, TTL <= 30s)"| SVC_B
```

*Diagram 6: Brain and Nerves Dual-Plane Topology - Active-Standby Control Plane, Browser Edge Adapter, Isolated Service Stores, and Optional Out-of-Band Bulk Streaming.*

### 6.5 Top Failure Modes and Section 6 Adoption Checklist

| Failure Mode | What Breaks Under Load or Agents | Mechanical Guardrail |
| :--- | :--- | :--- |
| **1. God-Brain logic creep** | Domain workflows enter the Brain, raising deploy churn and turning local bugs into fleet outages. | Versioned 4-primitive core (+ optional `OpenStream`), 3-Gate Admission Test, fail-closed `UNIMPLEMENTED` on unknown verbs. |
| **2. Brain in the data plane** | Bulk files or media frames through the Brain cause head-of-line blocking and starve heartbeats. | `256 KiB` control frame cap (`ERROR_CODE_PAYLOAD_TOO_LARGE`) + `OpenStream` (`StreamAllocate`, `TTL <= 30 s`, `0%` Brain bytes). |
| **3. Sync and reactive cascades** | `A -> B -> A` exhausts pools, or reactive agents echo events into runaway loops (while depth `0` breaks valid workflows). | Server-derived `call_stack` (depth `< 8`, `hop_count <= 1`), `max_reaction_depth` (default `3`) + `causal_chain` cycle checks + rate breakers. |
| **4. Stateless HA mirage** | Round-robin Brain replicas split circuit breakers, drop pinned sessions, and lose in-flight state on failover. | Active-Standby leader lease over `brain_control` + `brain_epoch` fencing + LKG Static Stability for steady-state Services. |

**Section 6 Adoption Checklist:**

- [ ] Every Surface connects through one Brain rendezvous point (web browsers via a zero-domain-logic Edge Adapter); unknown control verbs fail closed with `UNIMPLEMENTED`.
- [ ] `ControlSession` separates command dispatch from heartbeats, carries W3C `traceparent` on `PeerFrame` and `BrainFrame`, and bounds frames at `<= 256 KiB`.
- [ ] Optional `OpenStream` load tests (`>= 100 MB/s` or `60 Hz`) keep Brain CPU `< 1%`, verify `StreamAllocate` + `TTL <= 30 s` tickets (including `WSS_TICKET` / `PRESIGNED_HTTPS` where browser-facing), and survive Brain restarts.
- [ ] Integration tests verify `ERROR_CODE_SELF_CALL`, `ERROR_CODE_CYCLE_DETECTED`, `ERROR_CODE_MAX_DEPTH_EXCEEDED`, `ERROR_CODE_HOP_LIMIT_EXCEEDED`, circuit opening (`5` faults in `10 s` -> `30 s` `OPEN`), and bounded `max_reaction_depth` + `causal_chain` cycle blocking.
- [ ] Failover chaos tests kill the active Brain leader and prove sub-second standby lease takeover, incremented `brain_epoch`, `resnapshot_required = true` on `WatchState`, and uninterrupted LKG steady-state traffic on Services.

---

## 7. Unified Database Family for State and Live Configuration

Standardize on one consistent database family across the ecosystem, isolate storage per Service, and grant the Brain exclusive write dominion over shared control and live configuration state. Persisting desired configuration to disk never guarantees that live Services applied it; the Brain converges desired state to runtime state through post-commit pushes, two-phase `ACK`/`NACK` handshakes, and monotonic fencing tokens.

### 7.1 Product-Agnostic Unified Database Family and Write Dominion

Shared databases silently couple independent Services into a distributed monolith, while mixing three or four competing database engines across a 1-5 engineer team multiplies backup, migration, query, and agent-debugging overhead. Combine Chris Richardson's *Database per Service* `[16]` with **one coherent database family** for transactional state so migrations, permissions, and failure modes stay uniform across the entire ecosystem.

Keep the core design strictly **product-agnostic**: choose any ACID-capable database engine family that fits the deployment footprint - for example, an embedded write-ahead-logged SQL engine on a single workstation or a networked relational database across machines - without locking the architecture to one vendor product. When append-only logs, traces, metrics, and audit volume eventually outgrow transactional storage, move telemetry behind the identical OTLP boundary into a dedicated append-only or analytical store without touching any Service or control-plane contract.

Enforce three logical and privilege boundaries across runtime storage:

- **`brain_control` (Config, Registry, Leases, Policies, Approvals, Operations):** Owned exclusively by the Brain (`brain_rw` credential/role). Surfaces (`PEER_ROLE_CLIENT` - UI, CLI, MCP, Automation, and Edge Adapter) hold zero database credentials and import zero database drivers, enforced by both database roles and CI static import checks.
- **`svc_<name>` (Per-Service Domain State):** Each stateful Service owns an isolated database or logical schema under a least-privilege `svc_<name>_rw` credential. Cross-service reads travel strictly through `PublishState` or audited `Invoke` RPCs - never cross-unit SQL joins.
- **`brain_telemetry` (Logs, Traces, Metrics, Immutable Audit):** Physically isolated from `brain_control` so high-volume append-only ingest, indexing, or retention pruning never stalls transactional config, lease, or approval commits.

**Offline Schema Rollback Hygiene:** Pair each database's single chronological `migrations/` folder (Section 5.4) with an explicit `schema_version` recorded inside the database header and a sidecar `db-versions.json` manifest written alongside backups. On binary downgrade, startup preflight compares the binary's supported schema version against `db-versions.json` and the DB header before opening tables, failing closed on newer incompatible schemas rather than corrupting live rows.

### 7.2 Required Data-Plane Capabilities and Guarantees

Rather than hardcoding one database vendor's table DDL into the architecture, require any conforming `brain_control` implementation to uphold **five non-negotiable data-plane capabilities**. Teams wanting a concrete starting point can adopt the optional, non-normative starter SQL schema provided in [spec/adoption-templates.md](spec/adoption-templates.md) (covering core config, revisions, operations, events, deliveries, observations, leases, manifests, epochs, policies, and approvals).

1. **Multi-Document Live Configuration (`document`-Scoped State):** A Service may maintain one or several logical configuration documents (defaulting to `"default"`). Every storage record and wire frame - current settings pointers, immutable revision history, instance observations (`AppliedDocumentRevision` / `ConfigObservation`), `Heartbeat` applied-revision maps, per-instance delivery records (`ConfigDelivery`), and operation records (`OperationRecord`) - MUST scope by `(environment, service_id, document)`. Scoping every table and heartbeat by `document` ensures updating one configuration document never overwrites or hides convergence status for another. The Brain derives `environment` strictly from server configuration; clients never supply it.
2. **Monotonic Revisions and Converged-LKG Rollback Guards:** Every accepted config write increments `revision` monotonically (`R -> R + 1`), serving as a Kleppmann fencing token `[16]`. Persist an explicit **`last_known_good_rev`** per `(environment, service_id, document)` that advances **only** after every required instance in the operation's snapshotted delivery set reports fresh `APPLIED` convergence - never merely on `SAVED`. Never trigger instant automatic rollbacks on the first `OUTCOME_NACK` from one unhealthy replica, which creates fleet-wide flap storms across healthy peers. Instead, evaluate refusal thresholds across bounded canary or quorum windows and, when `rollback_on_refusal` trips, commit `last_known_good_rev` strictly once at `current_rev + 1`.
3. **Conflict-Safe Undo and Bounded Payloads:** `ConfigUndo` (by `target_revision`, `batch_id`, or `actor_act`) never decrements `revision`; it commits the restored snapshot at `current_rev + 1` so Service fencing accepts it. Require `optional expected_rev` compare-and-swap on undo, and restrict `batch_id` and `actor_act` inversions to contiguous head commits - failing closed with **`ERROR_CODE_UNDO_CONFLICT`** whenever concurrent edits interleaved rather than silently clobbering newer operator changes. Enforce a pre-commit serialized snapshot ceiling (for example, `<= 192 KiB` leaving envelope headroom under the `256 KiB` control frame limit) even across repeated `merge_patch` merges, and serve per-instance status through paginated `ConfigConvergence` queries rather than embedding unbounded `InstanceConvergence[]` arrays inside `ConfigGet`, `ConfigSet`, or `ConfigUndo` replies.
4. **Caller-Scoped Idempotent Operations and Append-Only Audit:** Key mutating operations uniquely on `(environment, tenant_id, service_id, document, principal_sub, principal_act, idempotency_key)` (handling absent or `NULL` keys cleanly on read-only logs so non-mutating queries never collide). Check idempotency **before** `expected_rev` CAS checks and before approval consumption: exact replays with matching `canonical_input_digest` return the original receipt (`idempotent_replay = true`), while reused keys with mutated arguments fail closed (`ERROR_CODE_IDEMPOTENCY_MISMATCH`). Snapshot each operation's required `ConfigDelivery` recipient set atomically at commit time so rolling restarts never skew convergence denominators, and append every mutation and refusal to an immutable audit trail.
5. **Versioned Secret References and Encrypted Offline LKG Resilience:** Validate payloads against `settings_schema` and reject plaintext secrets (`format: "secret-ref"` violations or patterns such as `sk-`, `ghp_`, `AKIA`, `xoxb-`, `-----BEGIN`, `Bearer `) fail closed with `ERROR_CODE_SECRET_REJECTED`. Store only **versioned secret references** (such as `secret://payments/gateway#v3`, `vault://path#v3`, `kms://key#v2`, or `keychain://item#v4`) so rotating a credential changes the reference string, creates an explicit new `ConfigSet` revision instead of a silent `no_op`, and leaves a complete audit trail. Services resolve secrets strictly in memory and pair their `0600` (or encrypted) offline LKG configuration cache with a local secret cache and independent TTL refresh so a transient Brain or secret-store blip never crash-loops cold boots.

| Capability | What Breaks Without It | Required Contract Invariant |
| :--- | :--- | :--- |
| **1. Multi-document scoping** | Updating doc B overwrites doc A's `applied_rev` in observations and heartbeats. | Key settings, revisions, `ConfigObservation`, `Heartbeat`, `ConfigDelivery`, and `OperationRecord` by `(environment, service_id, document)`. |
| **2. Converged-LKG rollback guard** | One unhealthy replica NACKing triggers fleet-wide rollback flap storms. | Advance `last_known_good_rev` only on verified fleet `APPLIED`; roll back strictly once to `last_known_good_rev` at `R + 1`. |
| **3. Conflict-safe undo & bounds** | `ConfigUndo` silently erases concurrent edits; large fleets or merges breach `256 KiB`. | Require `optional expected_rev` -> `ERROR_CODE_UNDO_CONFLICT`; enforce `<= 192 KiB` pre-commit ceiling + paginated `ConfigConvergence`. |
| **4. Caller-scoped idempotency & audit** | Lost replies trigger false CAS conflicts or duplicate writes; rolling deploys drift targets. | Check `(env, tenant_id, service_id, document, sub, act, key)` before CAS; snapshot required `ConfigDelivery` recipients atomically at commit. |
| **5. Versioned secret refs & offline LKG** | Plaintext secrets leak into DB/logs; secret rotation skips as `no_op`; cold boots crash offline. | Reject plaintext secrets (`ERROR_CODE_SECRET_REJECTED`); require versioned `secret://path#vN`; encrypted/local LKG + secret TTL cache. |

### 7.3 Live Configuration Push and Convergence Flow

Drawing on Kubernetes (`generation` vs. `observedGeneration`), Consul (`ModifyIndex`), Envoy xDS (`ACK`/`NACK` on LKG), and Kleppmann's monotonic fencing tokens `[16]`, every `ConfigSet` executes a strict 6-step pipeline:

1. **AuthN and Policy:** Verify `PrincipalContext` and evaluate central `command_policies` via OPA or Cedar (Section 9).
2. **Idempotency-Before-CAS:** Check `(environment, tenant_id, service_id, document, principal_sub, principal_act, idempotency_key)` and RFC 8785 JCS `canonical_input_digest` before checking `expected_rev` or consuming step-up approvals. Exact replays return `idempotent_replay = true`; altered arguments return `ERROR_CODE_IDEMPOTENCY_MISMATCH`.
3. **Schema, Bounds, and Secret Validation:** Validate the resulting merged document against `settings_schema`, enforce the pre-commit serialized snapshot ceiling (`<= 192 KiB`), and reject plaintext secrets (`ERROR_CODE_SECRET_REJECTED`).
4. **Optimistic CAS (`optional expected_rev`):** Match `expected_rev` against the document's current `revision` (`ERROR_CODE_CAS_CONFLICT` on mismatch). Running CAS before no-op detection stops a stale writer with a fresh key from masking concurrent changes.
5. **Normalized No-Op Check:** Apply `merge_patch` (`true` preserves omitted keys; `false` replaces the full document) and `unset_keys`, respecting `required_features`. An identical normalized document returns `no_op = true` with zero new revision and zero push traffic.
6. **Single ACID Commit + Post-Commit Push:** Commit settings head, immutable revision snapshot, operation ledger, commit-ordered event, and snapshotted `document`-scoped `deliveries` inside one ACID transaction. Emit State-of-the-World `ConfigPush` frames over `ControlSession` strictly **after** commit succeeds.

The reference Protobuf excerpt below ([spec/control_plane.proto](spec/control_plane.proto)) captures the multi-document `ConfigSetRequest` and two-phase `ConfigAck` contract across all six `ConvergenceStatus` states (`SAVED`, `APPLYING`, `APPLIED`, `REFUSED`, `UNKNOWN`, `SUPERSEDED`):

```protobuf
message ConfigSetRequest {
  string service_id = 1;
  string document = 2;                 // Logical config document name (default: "default")
  map<string, bytes> entries_json = 3; // Schema-valid, secret-free JSON (<= 192 KiB pre-commit cap)
  optional uint64 expected_rev = 4;    // Explicit presence distinguishes rev 0 init from omitted CAS token
  optional string batch_id = 5;        // Optional correlation ID grouping contiguous edits for ConfigUndo
  bool rollback_on_refusal = 6;        // Bounded canary/quorum rollback strictly once to last_known_good_rev
  string idempotency_key = 7;          // Evaluated BEFORE expected_rev CAS check and approval consumption
  string origin_client_id = 8;         // Echo suppression identifier on post-commit events
  string approval_token = 9;           // Optional single-use step-up token on sensitive config keys
  bool merge_patch = 10;               // Requires "merge_patch" in required_features for MINOR_AHEAD safety
  repeated string unset_keys = 11;     // Explicit key deletions applied when merge_patch == true
  repeated string required_features = 12;
  bool dry_run = 13;                   // Requires "dry_run" in required_features
}

message ConfigAck {
  enum Outcome {
    OUTCOME_UNSPECIFIED = 0;
    OUTCOME_ACK = 1;           // Staged, validated, atomically swapped, LKG persisted
    OUTCOME_NACK = 2;          // Validation/apply failed; Service remains on applied_revision (LKG)
    OUTCOME_IGNORED_STALE = 3; // Kleppmann fence: pushed_revision <= applied_revision
  }

  string service_id = 1;
  string document = 2;
  string operation_id = 3;
  string instance_id = 4;
  uint64 instance_epoch = 5;
  uint64 pushed_revision = 6;
  string nonce = 7;
  uint64 applied_revision = 8;         // Equals pushed_revision on ACK; equals LKG rev on NACK
  string applied_sha256 = 9;
  Outcome outcome = 10;
  string error_code = 11;
  string error_message = 12;
}
```

Services process each `ConfigPush` using two-phase validation and Kleppmann fencing:

- **Fencing and Two-Phase Swap:** Drop stale pushes where `pushed_revision <= applied_revision` for that `document` (`OUTCOME_IGNORED_STALE`). Stage and validate the incoming snapshot first; if valid, atomically swap the in-memory config pointer, persist the restricted (`0600` or encrypted) LKG snapshot to disk, and reply `OUTCOME_ACK` (`APPLIED`). Once all required instances report `APPLIED`, the Brain advances `last_known_good_rev` to `R + 1`. If validation fails, leave LKG untouched and reply `OUTCOME_NACK` (`REFUSED`).
- **Offline LKG Boot and Brain-Wins Reconciliation:** If the Brain is unreachable at startup, Services boot read-only from their local LKG cache (Static Stability) and never accept local config mutations. On reconnect, the Brain wins deterministically, compares `Heartbeat` `AppliedDocumentRevision` maps against `settings`, and pushes any newer revision.

```mermaid
sequenceDiagram
  participant S as Surface or Agent
  participant B as Brain (ControlPlane)
  participant D as brain_control Store
  participant V as Service Instance

  S->>B: ConfigSet(document, expected_rev=R, idempotency_key, required_features)
  Note over B: 1. AuthN/Policy 2. Idempotency 3. Schema/Size/Secrets 4. CAS 5. No-Op
  B->>D: 6. ACID Commit (settings R+1, revisions, ops, events, deliveries)
  D-->>B: Commit OK (SAVED)
  B-->>S: ConfigSetResponse(saved_rev=R+1, status=SAVED)
  B->>V: Post-Commit ConfigPush(document, revision=R+1, nonce, full_snapshot_json)
  Note over V: Kleppmann Fence - pushed_revision > applied_revision for document?
  alt Valid staged snapshot
    V->>V: Atomic pointer swap + persist LKG cache
    V-->>B: ConfigAck(OUTCOME_ACK, applied_revision=R+1)
    B->>D: Mark delivery APPLIED and advance last_known_good_rev=R+1 when all converged
  else Validation fails
    V-->>B: ConfigAck(OUTCOME_NACK, applied_revision=last_known_good_rev)
    B->>D: Mark delivery REFUSED (LKG kept)
    opt Bounded rollback threshold or ConfigUndo (expected_rev checked, else ERROR_CODE_UNDO_CONFLICT)
      B->>D: Commit last_known_good_rev at monotonic revision=R+2
      B->>V: ConfigPush(document, revision=R+2, last_known_good_rev snapshot)
      V-->>B: ConfigAck(OUTCOME_ACK, applied_revision=R+2)
    end
  end
```

*Diagram 7: Multi-Document Live Config Convergence (Idempotency-Before-CAS, Two-Phase ACK/NACK, Converged `last_known_good_rev`, and Monotonic `R + 1` Undo).*

### 7.4 Top Failure Modes and Section 7 Adoption Checklist

| Failure Mode | What Breaks Under Load or Agents | Mechanical Guardrail |
| :--- | :--- | :--- |
| **1. Direct-DB bypass** | Surface or peer Service writes config tables directly, bypassing schema, secrets, policy, audit, and live pushes. | Exclusive `brain_rw` ownership, per-service isolated stores, zero DB credentials or drivers on Surfaces (CI static import ban). |
| **2. Cross-doc clobber & flap storms** | Multiple docs overwrite one `applied_rev`; single-replica NACK triggers oscillating fleet rollbacks. | `(environment, service_id, document)` scoping everywhere + converged `last_known_good_rev` guard. |
| **3. Undo clobber & frame overflow** | `ConfigUndo` overwrites concurrent edits; repeated `merge_patch` or huge replica lists breach `256 KiB`. | `optional expected_rev` CAS -> `ERROR_CODE_UNDO_CONFLICT`; pre-commit `<= 192 KiB` ceiling + paginated `ConfigConvergence`. |
| **4. "Saved = Applied" & stale secret refs** | UI claims "Live" after a NACK; rotating an unversioned secret reference skips as `no_op`. | 6-state `ConvergenceStatus`, two-phase `ConfigAck`, monotonic `R + 1` undo, and versioned `secret://path#vN` references. |

**Section 7 Adoption Checklist:**

- [ ] One unified database family backs transactional state; every Service owns an isolated database or schema with least-privilege credentials, and Surfaces import zero database drivers.
- [ ] All config state, heartbeats (`AppliedDocumentRevision`), deliveries (`ConfigDelivery`), and operations (`OperationRecord`) scope explicitly by `(environment, service_id, document)`.
- [ ] Lost-reply `ConfigSet` hits Idempotency-Before-CAS (`idempotent_replay = true`); reused keys with mutated args return `ERROR_CODE_IDEMPOTENCY_MISMATCH`; stale `expected_rev` returns `ERROR_CODE_CAS_CONFLICT`.
- [ ] Plaintext secrets fail closed (`ERROR_CODE_SECRET_REJECTED`); versioned secret refs trigger audited revisions; pre-commit snapshots cap at `<= 192 KiB` with paginated `ConfigConvergence`.
- [ ] Bad pushes return `OUTCOME_NACK` (`REFUSED`, LKG untouched), `last_known_good_rev` advances only on full convergence, and interleaved `ConfigUndo` calls fail safely with `ERROR_CODE_UNDO_CONFLICT`.
- [ ] Binary downgrade preflight checks `schema_version` and `db-versions.json` and fails closed on newer incompatible schemas.

---

## 8. Multimodal Parity and Single Entry Point (UI, CLI, MCP, Automation)

Everything goes through the Brain. Anything the system can do, the Brain can do - and every graphical UI, CLI, MCP server, and hardware or automation trigger operates strictly as a thin, stateless `PEER_ROLE_CLIENT` wrapper with zero privileged bypasses. Surfaces adapt presentation to their modality while validation, policy, idempotency, and audit execute once inside the Brain and prove parity in CI.

### 8.1 Everything Goes Through the Brain (and Browser Edge Adapter)

Mature control planes eliminate behavioral drift by stripping business logic completely out of client surfaces `[16]`. Linux Cockpit renders a stateless web interface over the exact D-Bus and Polkit contract driven by `systemctl`. Kubernetes projects `kubectl`, web dashboards, and GitOps controllers through one API Server. Even a desktop GUI bundled alongside local Services opens a regular `PEER_ROLE_CLIENT` connection over local IPC and never invokes Service mutations in-process.

Browser-based UIs preserve this exact invariant through the thin, same-origin **Edge Adapter** (Section 6.1): session cookies, CSRF tokens, and WebAuthn checks convert cleanly into `PrincipalContext` at the edge, while every mutation and query passes unmodified through the Brain.

The Model Context Protocol (MCP) specification (`2025-03-26` through `2026-07-28` `[17]`) standardizes `tools/list`, `notifications/tools/list_changed`, `server/discover` (protocol metadata), Draft 2020-12 `inputSchema` / `outputSchema`, `tools/call`, and Tool Annotations (`readOnlyHint`, `destructiveHint`, `idempotentHint`, `openWorldHint`). Follow the MCP boundary strictly: treat Tool Annotations as untrusted UX hints only, never as authorization.

| Layer | Canonical Contract ([spec/capability_manifest.schema.json](spec/capability_manifest.schema.json)) | UI Projection (Native or Edge Adapter) | CLI Projection | MCP Projection (Agents) | Automation / Hardware |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Discovery** | `Discover` + `GetManifest` (Draft 2020-12) | Panels via `surface_hints.ui.section` | `ctl <svc> <subcmd> --help` | Progressive meta-tools or sharded `/mcp/<bundle>` + `list_changed` | Map triggers to `(service_id, method)` |
| **Execution** | `Invoke(service_id, method, payload_json, key)` | Button / form calls `Invoke` | `ctl ... --json` calls `Invoke` | `tools/call` calls `Invoke` | Trigger calls `Invoke` (bounded `max_reaction_depth`) |
| **Output** | Typed `output_schema` + `WatchState` | Reactive `WatchState` view | JSON `stdout`, logs `stderr`, exit codes | `content` + `structuredContent` | LED, haptic, or webhook output |
| **Safety** | `risk_tier`, `reversibility`, `approval_mode` | Native / WebAuthn confirm modal | TTY or `--approval-token-stdin` | Untrusted UX hints + Out-of-Band URL Elicitation | Blocked if `effective_approval_mode != NONE` |

### 8.2 Progressive Tool Discovery Under `< 35%` Context and MCP Prefix Headroom

Execution semantics stay singular inside the Brain while `surface_hints` (`ui`, `cli`, `mcp`) tailor ergonomics per Surface. As ecosystems grow beyond a few dozen commands, naive MCP projections become a primary cause of Context Rot (Section 2.1).

**Progressive tool discovery under the `< 35%` context cap:** Note an important protocol fact: MCP's `server/discover` advertises server/protocol metadata rather than lazy per-tool schema loading `[17]`. Dumping hundreds of full JSON tool schemas raw into `tools/list` consumes hundreds of thousands of tokens before the agent reads a single user prompt, blowing past the `< 35%` active context ceiling immediately. Cap `description` at `<= 256` characters and `mcp.tool_summary` at `<= 160` characters, and scale past `~40-50` capabilities with two proven patterns:

1. **Progressive Search / Inspect / Invoke meta-tools:** Expose three lightweight meta-tools (`search_capabilities`, `inspect_capability`, `invoke_capability`) backed directly by `Discover(include_schemas = false)`, `GetManifest`, and `Invoke`. An agent searches namespaces in a few hundred tokens, loads exact Draft 2020-12 schemas only for the 1 to 3 capabilities required for the active step, and executes through the Brain while staying well under `35%` context utilization.
2. **Role- or domain-sharded MCP bundles (`/mcp/<bundle>`):** Where an MCP client needs static typed tool definitions and per-tool UX annotations, expose permission-filtered domain bundles capped at `<= 40` tools per endpoint and emit `notifications/tools/list_changed` whenever `catalog_revision` advances.

**Bijective LLM-API-safe MCP naming with host-prefix headroom:** Frontier LLM APIs enforce `^[a-zA-Z0-9_-]{1,64}$` and reject dots (`.`). In addition, MCP host applications routinely prepend their own server namespace prefix (such as `mcp__srv__`, consuming up to 10 characters) onto every projected tool name. [spec/capability_manifest.schema.json](spec/capability_manifest.schema.json) therefore forbids the `_` character in `service_id` (`maxLength: 24`) and forbids `__` in `method` (`maxLength: 28`). Projecting each command as `<service_id '.' -> '_'>__<method>` (for example, `acme_billing__create_credit_note`) guarantees a collision-free raw tool name of at most `54` characters (`24 + 2 + 28 = 54`), leaving `10` characters of namespace-prefix headroom inside the 64-character LLM ceiling.

**Macros and CLI hygiene:** Implement multi-service workflows as Orchestrator Services registered behind the Brain so UI, CLI, MCP, and automation share identical validation and auditing. Never pass secrets or approval tokens on CLI `argv` (which exposes them to `ps` and shell history); require `--approval-token-stdin`, environment variables, or interactive TTY prompts.

Excerpted command declaration from [spec/example_service_manifest.json](spec/example_service_manifest.json) (omitting `input_schema` and `output_schema` for brevity):

```json
{
  "method": "purge_tenant_ledger",
  "description": "Irreversibly erase a closed tenant's billing ledger and archive tombstones after compliance hold expiry.",
  "idempotent": true,
  "supports_dry_run": true,
  "required_features": ["dry_run"],
  "since_version": "2.4.0",
  "deprecated": false,
  "governance": {
    "risk_tier": "DESTRUCTIVE_ADMIN",
    "reversibility": "IRREVERSIBLE",
    "required_scopes": ["billing:tenants:purge"],
    "approval_mode": "STEP_UP_HUMAN",
    "data_classification": "RESTRICTED"
  },
  "surface_hints": {
    "ui": {
      "section": "Compliance",
      "label": "Purge Tenant Ledger",
      "widget": "danger-confirm-modal",
      "advanced": true,
      "confirm_copy": "This permanently erases the tenant's billing ledger and cannot be undone."
    },
    "cli": {
      "subcommand": "purge-tenant",
      "examples": [
        "ctl acme.billing purge-tenant --tenant-id tnt_42 --compliance-ticket-ref COMP-812 --confirm-tenant-id tnt_42 --dry-run --json",
        "ctl acme.billing purge-tenant --tenant-id tnt_42 --compliance-ticket-ref COMP-812 --confirm-tenant-id tnt_42 --approval-token-stdin"
      ]
    },
    "mcp": {
      "tool_summary": "Irreversibly purge a closed tenant ledger (requires out-of-band human step-up approval; supports dry_run).",
      "category": "billing-admin",
      "read_only_hint": false,
      "destructive_hint": true,
      "idempotent_hint": true,
      "open_world_hint": false,
      "elicitation_mode": "URL_OUT_OF_BAND"
    }
  }
}
```

### 8.3 Zero Local Bypass and the Strict Fail-Closed Rule

If a connected `Invoke` or `ConfigSet` fails or times out, the Surface must never replay that mutation locally. A post-send timeout is inherently ambiguous because the Brain may already have committed. Local fallback violates AWS Builders' Library (*Avoiding Fallback* `[16]`), bypasses policy and audit, and produces duplicate mutations.

This strict fail-closed rule governs **online operational control mutations** (Section 1.4 explicitly places offline-first local CRDT apps outside this control-plane pattern; applications that support offline drafting must keep unsynced user drafts strictly in a labeled client draft outbox that submits through Brain `Invoke` + CAS on reconnect, never mutating authoritative Service state locally). Exactly three narrow exceptions execute without a live Brain:

1. **CLI Bootstrap and Recovery:** Host plumbing (`start`, `stop`, `status`, `doctor`, `auth/login`, `version/upgrade`, and DB-driver-free `rollback`).
2. **Service Offline LKG Boot:** Read-only boot from a restricted/encrypted LKG disk cache (Static Stability), followed by deterministic Brain-wins reconciliation on reconnect.
3. **Stateless Hardware Fail-Safes:** Declared input fallback - such as a USB keypad reverting to standard OS HID `F13-F15` keys after `1,500 ms` of host-link loss - never replaying stateful mutations.

On any ambiguous timeout, Surfaces transition into `RECONCILING` and query `GetOperation` or `WatchState`:

```mermaid
stateDiagram-v2
  state "AWAITING_APPROVAL (Modal, CLI stdin, MCP URL Elicitation)" as AWAITING_APPROVAL
  state "RECONCILING (GetOperation or WatchState - ZERO local fallback)" as RECONCILING

  [*] --> IDLE
  IDLE --> IN_FLIGHT : UUIDv7 idempotency_key sent to Brain Invoke
  IN_FLIGHT --> CONFIRMED : OK or idempotent_replay
  IN_FLIGHT --> REJECTED : INVALID_ARGUMENT or POLICY_DENIED
  IN_FLIGHT --> AWAITING_APPROVAL : ERROR_CODE_APPROVAL_REQUIRED
  IN_FLIGHT --> RECONCILING : DEADLINE_EXCEEDED or drop

  AWAITING_APPROVAL --> IN_FLIGHT : Retry after out-of-band human approval
  AWAITING_APPROVAL --> REJECTED : Denied or 300s TTL expired

  RECONCILING --> CONFIRMED : Operation SUCCEEDED
  RECONCILING --> REJECTED : Operation FAILED or REFUSED
  RECONCILING --> AWAITING_APPROVAL : Operation AWAITING_APPROVAL (resume challenge)
  RECONCILING --> IN_FLIGHT : Absent and idempotent true using SAME key
  RECONCILING --> HALTED_STALE : Non-idempotent or Brain down

  CONFIRMED --> [*]
  REJECTED --> [*]
  HALTED_STALE --> [*]
```

*Diagram 8: Surface Ambiguous-Timeout State Machine (Zero Local Fallback).*

### 8.4 Stage 5 Control Parity Verification in CI

Add **Stage 5 Control Parity** alongside Stages 1 through 4 (Section 2.4) so Surface parity never drifts silently. CI inventories every UI action, CLI subcommand, MCP tool, and Brain command into five evidence states:

- **`verified`:** Replay through UI, CLI, and MCP proves identical `(service_id, method)`, post-state hash, policy decision, exact effect count (`1` on success, `0` on read/denial/replay), and `AuditRecord`.
- **`declared-only`:** Listed in metadata without replay proof (CI fails on any new entry).
- **`missing`:** Exists on one Surface without a Brain RPC or peer mapping (CI hard-fails).
- **`blocked`:** Verified platform limitation carrying an issue link, owner, and a **hard CI expiry date** that automatically fails builds once past due so exemptions never rot into permanent holes.
- **`non-action`:** Ephemeral local presentation (window resize, `--color`), verified by zero-write spies confirming zero control-plane or storage side effects.

**Brownfield Debt Ratchet:** Baseline legacy parity gaps inside a SHA-256 checksummed `parity-debt.lock` file; CI permits the debt count only to shrink.

**Fast PR vs. Scheduled Browser E2E Split:** Running heavy headless browser GUI chaos suites on every pull request stalls a 1-5 engineer team and invites flake fatigue. Run Stage 5 on two synchronized cadences:

- **Every PR (Fast Path):** Execute API, CLI, and MCP replay parity across scenarios 1 through 6 plus step-up approval flows, enforce `parity-debt.lock` and `blocked` expiry dates, and run the anti-false-green meta-check in seconds.
- **Merge Queue / Nightly / Pre-Release (Full Sweep):** Execute headless browser/GUI E2E replay across all 14 scenarios (including failover, circuit-open, `brain_epoch` reset, and live manifest updates).

| # | Scenario | Required Assertion Across UI, CLI & MCP |
| :---: | :--- | :--- |
| **1** | Happy-path mutation | Identical receipt, post-state hash, and `AuditRecord`. |
| **2** | Normalized no-op repeat | `no_op = true`, `0` new revisions, `0` pushes. |
| **3** | Unauthorized principal | `ERROR_CODE_POLICY_DENIED`, `0` mutations, denial audited. |
| **4** | Concurrent CAS conflict | Stale `expected_rev` returns `ERROR_CODE_CAS_CONFLICT`. |
| **5** | Lost commit reply retry | Same `idempotency_key` hits Idempotency-Before-CAS/Approval; `0` duplicates. |
| **6** | Reused key, changed args | `ERROR_CODE_IDEMPOTENCY_MISMATCH`; `0` mutations. |
| **7** | Ambiguous non-idempotent toggle | `RECONCILING` via `GetOperation`; zero blind replay or local fallback. |
| **8** | Service refusal (`OUTCOME_NACK`) | Marks `REFUSED`, keeps LKG, never shows "Applied". |
| **9** | Monotonic `ConfigUndo` | Commits restored snapshot at `current_rev + 1` (or `ERROR_CODE_UNDO_CONFLICT` on interleave). |
| **10** | Staggered peers / stale heartbeat | Marks `UNKNOWN` (`all_required_converged = false`), never `APPLIED`. |
| **11** | Brain outage (connected Surface) | Fail-closed stop, stale banner, zero local fallback. |
| **12** | Single-Service outage | Failing Service opens breaker (`ERROR_CODE_CIRCUIT_OPEN`); peers stay healthy. |
| **13** | `brain_epoch` reset | `WatchState` emits `resnapshot_required = true`; clean rebuild. |
| **14** | Live manifest update | `catalog_revision` advances, MCP emits `list_changed`, stale catalog rejected. |

**Mandatory Anti-False-Green Meta-Check:** Weak comparators create false green builds. Stage 5 CI must run a negative meta-test injecting 1 synthetic duplicate effect and assert that the parity comparator fails red.

### 8.5 Top Failure Modes and Section 8 Adoption Checklist

| Failure Mode | What Breaks Under Load or Agents | Mechanical Guardrail |
| :--- | :--- | :--- |
| **1. "Offline convenience" fallback** | UI catches a timeout and mutates locally, causing double effects and policy bypass. | Zero domain mutation code in Surfaces; `PEER_ROLE_CLIENT` + Edge Adapter only; `RECONCILING` flow. |
| **2. Catalog bloat & prefix collisions** | Dumping 200+ tool schemas into `tools/list` breaks the `< 35%` context cap; host prefixes breach 64 chars. | Progressive search/inspect/invoke meta-tools or `<= 40`-tool `/mcp/<bundle>` shards; `service_id <= 24`, `method <= 28`. |
| **3. Annotations used as authz** | Trusting MCP `readOnlyHint` or `destructiveHint` lets mislabeled tools run destructive actions. | Treat annotations strictly as UX hints; enforce deterministic Brain DB policy on every `Invoke`. |

**Section 8 Adoption Checklist:**

- [ ] UI (native or via zero-domain Edge Adapter), CLI, MCP, and Automation connect strictly as `PEER_ROLE_CLIENT` with zero DB driver imports.
- [ ] MCP catalogs enforce `<= 160`-char summaries, progressive discovery meta-tools or `<= 40`-tool shards above ~50 tools, and `service_id <= 24` / `method <= 28` naming headroom inside 64 chars; CLI bans secrets on `argv`.
- [ ] Chaos test injects `DEADLINE_EXCEEDED` post-commit and confirms `GetOperation`/`WatchState` reconciliation with zero local fallback.
- [ ] Stage 5 CI runs fast API/CLI/MCP parity on every PR, full 14-scenario browser/GUI E2E nightly/pre-release, hard-fails expired `blocked` entries and `parity-debt.lock` regressions, and passes the duplicate-effect meta-check.

---

## 9. Permissioned Agentic Governance - Development vs. Production

Prompts cannot enforce authorization because untrusted data routinely hijacks model instructions. Separate **development velocity** cleanly from **production cryptographic enforcement**: give developers and coding agents broad freedom inside isolated local workspaces, and lock production operations behind verifiable cryptography, deterministic policy evaluation strictly outside the LLM loop, and out-of-band human escalation.

### 9.1 Development Velocity vs. Production Cryptographic Enforcement

Security fails in two opposite ways: choking developers with production-grade approval popups during local coding, or relying on Markdown instructions and prompt rules to govern autonomous agents touching live production data. Split the two operational regimes cleanly:

| Operational Regime | Who Operates | Access Model | Real Security Boundary |
| :--- | :--- | :--- | :--- |
| **Developing the Software** (Dev & Local Worktrees) | Developers and coding Workers | Broad read/write access across source trees, local test stores, and simmed I/O seams so iteration stays fast. | Isolated Git worktrees, zero production credentials or prod network routes, explicit egress allowlists, and Stage 1-5 deterministic verification. |
| **Operating the Software** (Production Runtime) | Production humans, autonomous agents, and Services | First-class least-privilege permissions and tiered escalation levels on every action. | **Real cryptography** - signed short-lived OIDC/OAuth 2.1 tokens (e.g., Okta Workforce / Cross App Access), verifiable actor claims, deterministic Brain policy outside the LLM loop, and cryptographic step-up approvals. |

**Threat model in production:** OWASP LLM Top 10 (`LLM06:2025` / `LLM03:2026` - *Excessive Agency*) traces real breaches to excessive functionality, permissions, and autonomy `[18]`. OWASP Agentic Top 10 adds `ASI02` (Tool Misuse), `ASI03` (Identity and Privilege Abuse / confused deputy), and `ASI08` (Cascading Failures). Rooted in Capability-Based Security (Dennis & Van Horn, 1966) and NIST SP 800-162 ABAC `[18]`, the Brain places a non-bypassable cryptographic policy monitor on the execution boundary. Never rely on system prompts, `AGENTS.md` prose, or agent self-restraint in production: even a completely prompt-injected agent hits a hard cryptographic deny inside the Brain before any Service runs.

### 9.2 Dual-Principal Identity with Explicit `ActorKind`

Every production RPC resolves a verified `PrincipalContext` before routing. Never represent actor identity with an optional boolean agent flag, where an omitted field silently defaults to a human caller! Use an explicit `ActorKind` enum where `ACTOR_KIND_UNSPECIFIED` always fails closed ([spec/control_plane.proto](spec/control_plane.proto)):

```protobuf
enum ActorKind {
  ACTOR_KIND_UNSPECIFIED = 0;
  ACTOR_KIND_HUMAN = 1;   // Direct authenticated human action via UI or interactive CLI
  ACTOR_KIND_AGENT = 2;   // Autonomous or delegated LLM/automation agent acting for a human
  ACTOR_KIND_SERVICE = 3; // Registered domain Service acting via mTLS workload identity
}

message PrincipalContext {
  string sub = 1;                 // Delegating human principal (OIDC `sub` or local owner ID)
  string act = 2;                 // Acting agent/workload identity (RFC 8693 `act`, SPIFFE ID, or key ID)
  repeated string sub_roles = 3;  // Human IdP roles/groups (e.g., "finance.admin")
  repeated string act_scopes = 4; // Scopes granted to the acting agent/surface itself
  string audience = 5;            // RFC 8707 verified `aud` bound to this Brain/target service
  string auth_method = 6;         // "OIDC_XAA" | "RFC8693_EXCHANGE" | "SCOPED_API_KEY" | "LOCAL_PEERCRED"
  string tenant_id = 7;           // Multi-tenant isolation boundary ("local" in single-host mode)
  ActorKind actor_kind = 8;       // Explicit Brain-derived actor kind; UNSPECIFIED fails closed
  string environment = 9;         // Server-bound Brain environment (e.g., "dev", "prod"), never client-supplied

  // Non-halting wire evolution demonstration: retired fields remain reserved forever.
  reserved 90 to 99;
  reserved "legacy_shared_secret", "raw_bearer_token";
}
```

Populate `PrincipalContext` using standards-based cryptographic bindings matched to the workload `[18]`:

- **Production Interactive & Delegated Agent Access (Preferred):** Combine OIDC Core 1.0, OAuth 2.1, RFC 8707 (`aud` resource binding; cross-audience tokens fail closed), RFC 9728 (MCP Protected Resource Metadata), and RFC 8693 (`act` delegation claims). Enterprise operators commonly pair this with **Okta Cross App Access (XAA) / ID-JAG** (`draft-ietf-oauth-identity-assertion-authz-grant`) or any standards-compliant OIDC identity provider. Short-lived delegated JWTs (`<= 15 min`) eliminate static bearer keys and enable instant central revocation.
- **Headless Service & Automation Workloads:** Authenticate via workload mTLS / SPIFFE (`ACTOR_KIND_SERVICE`) or hashed scoped API keys stored in `brain_control` (Argon2id/SHA-256 hash, `owner_sub`, `agent_act`, explicit `allowed_services`, `allowed_commands`, `max_risk_tier`, `rate_limit_rpm`, `expires_at`, `revoked_at`; wildcard `*` allowlists forbidden by default).
- **Single-Host Local Workstations:** Kernel peer credentials (`SO_PEERCRED` on Linux, `LOCAL_PEERTOKEN` / Mach `audit_token_t` on macOS) populate the identical `PrincipalContext` shape (`auth_method = "LOCAL_PEERCRED"`, `tenant_id = "local"`), keeping wire and policy hooks uniform without enterprise IdP overhead on a personal laptop.

### 9.3 Policy Ratchet Floors, Privilege Intersection, and Complete Reference Rego Policy

Every registered command declares five baseline `governance` attributes: `risk_tier`, `reversibility`, `required_scopes`, `approval_mode`, and `data_classification`. Manifest validation itself forbids pairing `DESTRUCTIVE_ADMIN` with `approval_mode: NONE`.

Inside `brain_control`, central `command_policies` scoped by `(environment, tenant_id, service_id, method)` store **both** risk floors (`declared_risk_tier` vs. `effective_risk_tier`) and approval floors (`declared_approval_mode` vs. `effective_approval_mode`). Storage constraints (detailed in the starter DDL in [spec/adoption-templates.md](spec/adoption-templates.md)) enforce `effective_risk_tier >= declared_risk_tier` and `effective_approval_mode >= declared_approval_mode` inside the database itself, alongside `approver_sub <> requester_sub` and `second_approver_sub <> approver_sub` on `approval_requests`. Operators can ratchet production rules stricter centrally without redeploying Services, and no policy edit can ever weaken a Service's declared safety floor.

**Privilege Intersection Invariant:** Embedded OPA (Rego) or AWS Cedar `[18]` evaluates cached policies in `< 1 ms` strictly outside the LLM loop, enforcing:

$$\text{EffectivePermissions} = \text{Permissions}(\text{sub}) \cap \text{Permissions}(\text{act}) \cap \text{DBPolicy}(\text{env}, \text{tenant}, \text{service\_id}, \text{method})$$

An agent can never exceed its delegating human's roles, and an admin human can never accidentally grant an agent unilateral `DESTRUCTIVE_ADMIN` execution.

The Brain maps verified `PrincipalContext.actor_kind` (`ACTOR_KIND_HUMAN` -> `"HUMAN"`, `ACTOR_KIND_AGENT` -> `"AGENT"`, `ACTOR_KIND_SERVICE` -> `"SERVICE"`, failing closed on `ACTOR_KIND_UNSPECIFIED`) into the complete, self-contained reference OPA Rego policy below (matching [spec/adoption-templates.md](spec/adoption-templates.md) verbatim). It enforces explicit `ActorKind`, server-bound `principal.environment` and `tenant_id` binding, explicit `allow_public_read` handling for empty roles/scopes on `READ_ONLY` commands, defense-in-depth `declared_approval_mode` floor enforcement, Brain-verified approval claims (`input.verified_approval`, so raw `approval_token` strings never leak into OPA decision logs), anti-self-approval, dual-approver distinctness, and the complete `approved_step_up` allow path:

```rego
package controlplane.authz

import rego.v1

default decision := {
  "allow": false,
  "require_approval": false,
  "reason": "default_deny",
}

# Explicit ActorKind required; missing or UNSPECIFIED actor_kind fails closed.
valid_actor_kind if {
  input.principal.actor_kind in {"HUMAN", "AGENT", "SERVICE"}
}

# Setting agent_allowed = false blocks AGENT/SERVICE principals while permitting direct HUMAN calls.
actor_allowed if {
  input.principal.actor_kind == "HUMAN"
}

actor_allowed if {
  input.principal.actor_kind in {"AGENT", "SERVICE"}
  input.policy.agent_allowed == true
}

# Environment and tenant must match server-bound context exactly.
context_matches if {
  input.principal.environment != ""
  input.principal.environment == input.policy.environment
  input.principal.tenant_id != ""
  input.principal.tenant_id == input.policy.tenant_id
}

# Explicit empty-role handling: only allow_public_read READ_ONLY commands may omit required_roles.
roles_satisfied if {
  input.policy.allow_public_read == true
  input.policy.effective_risk_tier == "READ_ONLY"
  count(input.policy.required_roles) == 0
}

roles_satisfied if {
  count(input.policy.required_roles) > 0
  some r in input.policy.required_roles
  r in input.principal.sub_roles
}

# Explicit empty-scope handling: mutations always require >= 1 scope in act_scopes.
scopes_satisfied if {
  input.policy.allow_public_read == true
  input.policy.effective_risk_tier == "READ_ONLY"
  count(input.command.required_scopes) == 0
}

scopes_satisfied if {
  count(input.command.required_scopes) > 0
  every s in input.command.required_scopes {
    s in input.principal.act_scopes
  }
}

approval_rank := {
  "NONE": 0,
  "STEP_UP_HUMAN": 1,
  "DUAL_APPROVAL": 2,
}

# Central overrides may ratchet stricter, never downgrade below declared_approval_mode or allow DESTRUCTIVE_ADMIN + NONE.
approval_floor_valid if {
  approval_rank[input.policy.effective_approval_mode] >= approval_rank[input.policy.declared_approval_mode]
  not destructive_without_approval
}

destructive_without_approval if {
  input.policy.effective_risk_tier == "DESTRUCTIVE_ADMIN"
  input.policy.effective_approval_mode == "NONE"
}

needs_step_up if {
  input.policy.effective_risk_tier in {"HIGH_MUTATION", "DESTRUCTIVE_ADMIN"}
}

needs_step_up if {
  input.policy.effective_approval_mode in {"STEP_UP_HUMAN", "DUAL_APPROVAL"}
}

# Brain verifies approval_requests in DB and passes pre-verified claims (never raw approval_token secrets).
valid_verified_approval if {
  a := input.verified_approval
  a.status == "APPROVED"
  a.environment == input.principal.environment
  a.tenant_id == input.principal.tenant_id
  a.service_id == input.command.service_id
  a.method == input.command.method
  a.requester_sub == input.principal.sub
  a.requester_act == input.principal.act
  a.canonical_args_sha256 == input.canonical_args_sha256
  a.not_expired == true
  a.approver_sub != ""
  a.approver_sub != input.principal.sub
  approver_quorum_met(a, input.policy.effective_approval_mode)
}

approver_quorum_met(a, "STEP_UP_HUMAN") if {
  a.approver_count >= 1
}

approver_quorum_met(a, "DUAL_APPROVAL") if {
  a.approver_count >= 2
  a.second_approver_sub != ""
  a.second_approver_sub != input.principal.sub
  a.second_approver_sub != a.approver_sub
}

base_authorized if {
  valid_actor_kind
  context_matches
  actor_allowed
  approval_floor_valid
  roles_satisfied
  scopes_satisfied
}

decision := {
  "allow": true,
  "require_approval": false,
  "reason": "policy_allow",
} if {
  base_authorized
  not needs_step_up
  input.policy.effective_risk_tier in {"READ_ONLY", "LOW_MUTATION"}
  input.policy.effective_approval_mode == "NONE"
}

decision := {
  "allow": false,
  "require_approval": true,
  "reason": "step_up_required",
} if {
  base_authorized
  needs_step_up
  not valid_verified_approval
}

decision := {
  "allow": true,
  "require_approval": false,
  "reason": "approved_step_up",
} if {
  base_authorized
  needs_step_up
  valid_verified_approval
}
```

### 9.4 Step-Up HITL Approvals, Idempotency-Before-Consumption, and RFC 8785 JCS

When deterministic policy returns `step_up_required`, the Brain persists an `approval_requests` row (`300 s` TTL, capped per principal/tenant to block approval-fatigue spam) bound strictly to `(environment, tenant_id, service_id, method, requester_sub, requester_act, idempotency_key, canonical_args_sha256)` and returns `FAILED_PRECONDITION` (`ERROR_CODE_APPROVAL_REQUIRED`) carrying `ApprovalChallengeDetail` (also attached on `GetOperationResponse` when `status == AWAITING_APPROVAL`):

```protobuf
message ApprovalChallengeDetail {
  string approval_id = 1;
  string approval_url = 2;            // Out-of-band IdP/Brain confirmation endpoint
  ElicitationMode elicitation_mode = 3;
  google.protobuf.Timestamp expires_at = 4;
  string diff_preview = 5;            // Service-provided redacted preview of proposed effect
  string canonical_args_sha256 = 6;   // RFC 8785 JCS SHA-256 hex digest binding approval to exact args
  RiskTier effective_risk_tier = 7;
  uint32 required_approvers = 8;      // 1 for STEP_UP_HUMAN, 2 for DUAL_APPROVAL
}
```

Four mechanical controls make human-in-the-loop (HITL) step-ups tamper-proof and retry-safe:

1. **RFC 8785 JCS canonicalization with duplicate-key rejection:** Before hashing `payload_json` into `canonical_args_sha256`, the Brain rejects duplicate JSON object keys fail-closed and serializes the payload using **RFC 8785 JSON Canonicalization Scheme (JCS)** `[18]`. Without deterministic JCS + duplicate-key rejection, a parser differential lets an attacker show one key value to the approval verifier while the target Service parses a second duplicate key (TOCTOU bypass).
2. **Service-provided dry-run `diff_preview` (`dry_run: true`):** The Brain never fabricates domain-specific diff previews. When generating `ApprovalChallengeDetail`, the Brain calls the owning Service with `dry_run: true` (when declared in `required_features`) to render an authoritative redacted preview of the exact proposed effect, or falls back to displaying strictly redacted canonical inputs when dry-run is unavailable.
3. **Out-of-band confirmation (token never enters LLM context):** UIs present a native confirmation modal (WebAuthn for `DESTRUCTIVE_ADMIN`). CLIs print `approval_url` or prompt a TTY, accepting tokens solely via `--approval-token-stdin` (never `argv`). MCP servers enforce **`ELICITATION_MODE_URL_OUT_OF_BAND`** so humans confirm directly on the trusted Brain/IdP page - neither credentials nor single-use approval tokens ever pass through LLM context or chat transcripts. On retry with the same `idempotency_key`, the Brain validates server-tracked approval state directly.
4. **Idempotency-Before-Approval-Consumption ordering:** Consuming a single-use `approval_token` before checking the idempotency ledger causes a fatal retry deadlock whenever a reply drops after commit: the client retries with the same key and gets `ERROR_CODE_APPROVAL_INVALID` even though the operation already succeeded! Fix this ordering strictly: **Step 5 checks the caller-scoped idempotency ledger BEFORE Step 6 consumes the approval.** When executing a fresh approved request, mark `approval_requests` `CONSUMED` and insert the `operations` row inside **one atomic ACID transaction** before dispatch. Exact retries after a timeout then return `idempotent_replay = true` cleanly without re-consuming the token.

### 9.5 Immutable Dual-Principal Audit Trail and Untrusted Plugin Hygiene

Every `ALLOW`, `DENY`, `APPROVAL_REQUIRED`, and `APPROVED_STEP_UP` decision appends an immutable `AuditRecord` to write-once, read-many (WORM) `brain_telemetry.audit_events`. Each record captures four structured field groups:

- **Correlation:** `event_id`, `timestamp`, `trace_id`, and `brain_epoch` tying the authorization event to distributed traces and state epochs.
- **Principals and Surface:** `sub`, `act`, `actor_kind`, `auth_method`, and `surface_kind` proving who delegated and who acted inside the Brain's tenant boundary.
- **Target and Payload Proof:** `service_id`, `method`, `effective_risk_tier`, `args_sha256` (RFC 8785 JCS), and `args_redacted_json`.
- **Policy and Approval Outcome:** `policy_version`, `decision`, `deny_reason`, `approval_id`, `approver_sub`, `second_approver_sub`, `grpc_status_code`, and `latency_ms`.

**Untrusted Plugin Hygiene:** Third-party plugins and external MCP connectors default to disabled. Activation requires an explicit admin allowlist plus an immutable pinned digest. Before projecting external tool descriptions or outputs into an agent's context, the Brain strips invisible Unicode bidi/tag characters and ANSI escape sequences and labels external payloads strictly as untrusted data.

```mermaid
flowchart TD
  REQ["Production RPC (UI / Edge Adapter, CLI, MCP, Automation)"] --> AUTHN["1. Brain AuthN: Verify PrincipalContext (sub, act, actor_kind, aud, env) + RFC 8785 JCS"]
  AUTHN -->|"Invalid token, wrong aud, or UNSPECIFIED actor"| DENY["Fail Closed: ERROR_CODE_POLICY_DENIED"]
  AUTHN -->|"Verified identity"| FLOOR["2. Load command_policies (env, tenant, effective >= declared floors)"]
  FLOOR --> POLICY["3. Deterministic OPA or Cedar Engine (Outside LLM Loop)"]
  POLICY -->|"Privilege Intersection: sub AND act AND DBPolicy"| DEC{"Policy Decision"}
  DEC -->|"DENY"| DENY
  DEC -->|"ALLOW (policy_allow or approved_step_up)"| IDEMP["5. Check Idempotency Ledger BEFORE Approval Consumption"]
  DEC -->|"APPROVAL_REQUIRED"| CHAL["4. Service dry_run Preview + Create approval_requests (300s TTL, JCS sha256)"]
  CHAL --> HITL["Out-of-Band HITL (UI Modal / WebAuthn, CLI stdin, MCP URL - Never in LLM Context)"]
  HITL -->|"1 or 2 distinct non-self approvers sign and client retries with same idempotency_key"| IDEMP
  HITL -->|"Denied or expired"| INVALID["Fail Closed: ERROR_CODE_APPROVAL_INVALID"]
  IDEMP -->|"Exact replay match"| REPLAY["Return Stored Receipt (idempotent_replay = true)"]
  IDEMP -->|"Fresh operation"| TX["6. Atomic ACID Tx: Consume Approval + Write Operation + Dispatch Service"]
  TX -->|"Args mismatch or already consumed"| INVALID
  TX --> AUDIT["7. Append Immutable AuditRecord to WORM brain_telemetry.audit_events"]
  CHAL --> AUDIT
  DENY --> AUDIT
  INVALID --> AUDIT
```

*Diagram 9: Production Cryptographic Governance Pipeline (Explicit `ActorKind`, RFC 8785 JCS, Out-of-Band HITL, and Idempotency-Before-Approval-Consumption).*

### 9.6 Top Failure Modes and Section 9 Adoption Checklist

| Failure Mode | What Breaks Under Load or Agents | Mechanical Guardrail |
| :--- | :--- | :--- |
| **1. Prompt rules + ambient keys (`LLM06`/`ASI03`)** | Prompt injection ignores Markdown rules and executes destructive verbs with static credentials. | Real OIDC/Okta crypto + OPA/Cedar outside LLM loop + `sub` intersect `act` intersect `DBPolicy` + `<= 15 min` RFC 8707 JWTs. |
| **2. Fail-open actor flag & JCS TOCTOU** | Omitted boolean agent flag defaults to human; duplicate JSON keys fool approval hashes. | Explicit `ActorKind` (UNSPECIFIED fails closed) + duplicate-key rejection + RFC 8785 JCS `canonical_args_sha256`. |
| **3. Approval-before-idempotency deadlock** | Network drop after commit makes client retry fail with `APPROVAL_INVALID` instead of replaying receipt. | Check caller-scoped idempotency ledger BEFORE consuming single-use approval inside one atomic ACID tx. |
| **4. Secrets or tokens in LLM context** | Form-mode elicitation or client-held approval tokens leak MFA codes/tokens into transcripts. | Mandatory `ELICITATION_MODE_URL_OUT_OF_BAND` + server-tracked approvals + CLI `--approval-token-stdin`. |

**Section 9 Adoption Checklist:**

- [ ] Development workspaces stay isolated with zero production credentials, while production enforces signed OIDC/OAuth 2.1 tokens (e.g., Okta XAA / RFC 8693 / RFC 8707) and explicit `ActorKind`.
- [ ] Manifest CI rejects `DESTRUCTIVE_ADMIN` paired with `approval_mode: NONE`, and storage constraints block downgrading `effective_risk_tier` or `effective_approval_mode` below declared floors.
- [ ] Policy tests verify `ACTOR_KIND_UNSPECIFIED` fails closed, empty `required_roles` permits `allow_public_read` `READ_ONLY` commands only, mutations require explicit roles and scopes, and anti-self-approval + dual-approver distinctness hold.
- [ ] Approval tests verify duplicate JSON keys fail closed, RFC 8785 JCS digests bind args, service `dry_run` previews render safely, and lost-reply retries hit idempotency before approval consumption.
- [ ] 100% of decisions append dual-principal `AuditRecord` entries to WORM `brain_telemetry.audit_events`; external plugins default to disabled with Unicode bidi/tag and ANSI stripping tested in CI.

---

## 10. Non-Halting Versioning, Unified Telemetry, and Built-In Performance Metrics

Independent services stall if minor version drift halts the fleet, if logs fragment across surfaces, or if performance remains invisible. The Brain keeps mixed-minor fleets online through six independent clocks, versioned and change-logged additive wire rules with `required_features` negotiation, and zero-drop upgrades. It pairs that uptime with unified OTLP telemetry carrying W3C `traceparent` on streaming frames, fail-closed input privacy, byte-capped queries, and built-in performance metrics whose detailed probes compile out to zero cost in default release builds.

### 10.1 Six Independent Clocks, Non-Halting SemVer, and `required_features` Safety

Never reuse one version number for two unrelated jobs. Conflating protocol versions, config revisions, and stream offsets corrupts state during rolling upgrades. Every Brain and Service tracks six independent clocks:

| Clock | Format / Type | What It Orders | Mismatch Rule |
| :--- | :--- | :--- | :--- |
| **`protocol_version`** | SemVer 2.0.0 (`1.3.0`) | Nerves wire compatibility between peer and Brain. | Same major stays online at `min(peer, brain)`; major mismatch fails closed. |
| **`catalog_revision`** | `uint64` (per Brain) | Live registry snapshots across registered manifests. | Advances on manifest updates; stale `expected_catalog_revision` fails before dispatch (`ERROR_CODE_STALE_CATALOG_REVISION`). |
| **`schema_version`** | SemVer / DB header version | Manifest schema or storage table layout. | Guarded by `db-versions.json`; downgrading a binary against a newer schema fails closed. |
| **`config_rev`** | `uint64` (per env, service, doc) | Kleppmann fencing token for live config snapshots. | Strictly monotonic; `ConfigUndo` writes `R + 1`; Services ignore `pushed_revision <= applied_revision`. |
| **`(brain_epoch, seq)`** | `uint64` pair | Commit order for `WatchState` and event rings. | Advances on Brain restart or leader failover; gaps or lag set `resnapshot_required = true`. |
| **`instance_epoch`** | `uint64` (per `instance_id`) | Restarts of one running Service process. | Advances on every boot; fences stale heartbeats and out-of-order observations. |

Following Kubernetes' version skew policy `[16]`, minor version drift is normal during rolling updates. Demanding identical `X.Y.Z` binaries everywhere collapses an independent microsystem back into a lockstep monolith. Every `ControlSession` begins with a SemVer 2.0.0 handshake `[19]` ([spec/control_plane.proto](spec/control_plane.proto)):

```protobuf
enum SkewStatus {
  SKEW_STATUS_UNSPECIFIED = 0;
  SKEW_STATUS_EXACT = 1;
  SKEW_STATUS_MINOR_BEHIND = 2;   // Peer < Brain (same major) -> STAY ONLINE at peer minor
  SKEW_STATUS_MINOR_AHEAD = 3;    // Peer > Brain (same major) -> STAY ONLINE at brain minor
  SKEW_STATUS_MAJOR_MISMATCH = 4; // Peer.major != Brain.major -> FAIL CLOSED
}

message VersionSkewDetail {
  string peer_protocol_version = 1;
  string brain_protocol_version = 2;
  string negotiated_protocol_version = 3; // min(peer, brain) when major matches; empty on mismatch
  SkewStatus skew_status = 4;
  repeated string active_features = 5;    // Intersection(peer.features, brain.features)
  string advisory_message = 6;
}
```

The handshake resolves skew cleanly:

- **Exact match (`SKEW_STATUS_EXACT`):** Peer and Brain share identical major and minor versions and activate all shared features.
- **Minor skew (`SKEW_STATUS_MINOR_BEHIND` or `SKEW_STATUS_MINOR_AHEAD`):** The peer stays online at `min(peer, brain)` using `peer.features ∩ brain.features`. The Brain surfaces `skew_status`, `active_features`, and `skew_advisory` in `Discover` and `GetManifest` (plus `advisory_message` in `HandshakeResponse.version_skew`), keeping health checks `SERVING` without halting traffic.
- **Major mismatch (`SKEW_STATUS_MAJOR_MISMATCH`):** The Brain fails closed with `FAILED_PRECONDITION` (`ERROR_CODE_INCOMPATIBLE_MAJOR_VERSION`) and returns `VersionSkewDetail` naming the required upgrade.

**Preventing silent modifier drops under `MINOR_AHEAD` (`required_features`):** Standard Proto3 and JSON forward compatibility silently ignore unknown fields. Under `MINOR_AHEAD`, that behavior creates a dangerous failure mode: a newer client sends a safety-critical modifier such as `dry_run: true` or `merge_patch: true` to an older Brain, which silently discards the unknown field and executes a live write or full document overwrite! Eliminate this hazard mechanically with **`required_features`** on `CapabilityCommand`, `InvokeRequest`, `ConfigSetRequest`, and `ConfigUndoRequest`:

- Both `HandshakeResponse` and `DiscoverResponse` advertise the Brain's supported `active_features`.
- Any mutating call relying on a safety-critical optional modifier lists that feature name inside `required_features` (for example, `["dry_run"]` or `["merge_patch"]`).
- If the Brain or target Service does not support every token in `required_features`, the Brain fails closed with `ERROR_CODE_UNSUPPORTED_FEATURE` before dispatch instead of dropping the modifier silently.

**Forward-compatible manifest schema:** [spec/capability_manifest.schema.json](spec/capability_manifest.schema.json) omits blocking root-level `additionalProperties: false` so additive minor manifest fields introduced in `1.x` interoperate cleanly across mixed-minor Brains while retaining strict validation on all defined structures.

### 10.2 Versioned Additive Wire Evolution and Zero-Drop Brain Upgrades

Non-halting skew works only when older and newer peers parse each other's frames safely across versioned, change-logged releases. CI runs schema-compatibility checks (`buf breaking` for Protobuf bindings `[19]`, JSON Schema diffs for manifests) enforcing four additive rules:

1. **Retire numeric tags permanently:** Never renumber or reuse a wire field tag within a major version. Lock retired tags and names with `reserved` (for example, tags `90 to 99` on `PrincipalContext` and `InvokeRequest`) and record every addition or retirement in the protocol changelog.
2. **Keep enums open:** Reserve `0` for `*_UNSPECIFIED` in every enum; decoders preserve unrecognized numeric values cleanly instead of panicking.
3. **Preserve unknown extensions:** Relays keep unknown wire fields intact; JSON decoders retain `^x-` keys in an `extra` map and decode unrecognized string discriminators into `Unknown(string)`.
4. **Version breaking payloads explicitly:** New optional fields carry safe defaults (or `required_features` when safety-critical). Narrowing or removing a required field creates a new method (`list_invoices_v2`) while deprecating the old one with a structured `deprecationNotice`.

Brain upgrades and failovers keep running Services and open data streams online through four steps modeled on `systemd` `Manager.Reexecute()` and Envoy graceful draining `[16]`:

1. **Broadcast drain:** The Brain flips its health check to `NOT_SERVING` and sends `BrainDraining { brain_epoch, drain_deadline_ms, reconnect_jitter_ms, reason }` over every active `ControlSession`.
2. **Finish accepted RPCs:** The Brain rejects new mutating `Invoke` and `ConfigSet` calls with `UNAVAILABLE` (`ERROR_CODE_BRAIN_DRAINING`) plus `retry_after_ms`, while letting already-accepted RPCs complete up to `drain_deadline_ms`.
3. **Hand off traffic cleanly:** On a single host, supervisor socket activation (`systemd` / `launchd`) holds the listening `AF_UNIX` FD open across the replacement Brain `exec`, dropping zero queued connections. In Active-Standby HA clusters (Section 6.3), the departing leader releases its lease cleanly to the warm standby.
4. **Reconnect under Static Stability:** Running Services stay on cached LKG config, active `OpenStream` channels never drop, peers reconnect with randomized jitter, and the incremented `brain_epoch` triggers `resnapshot_required = true` on `WatchState`.

### 10.3 Unified Telemetry, Streaming `traceparent`, Privacy, and Sealed Replay

Agents cannot debug systems whose telemetry they cannot query, and humans cannot audit agents whose prompts stay detached from backend mutations. Unify logging, tracing, and replay through five controls `[19]`:

- **OTLP ingestion:** Services and Surfaces emit standard OTLP (`opentelemetry.proto.collector.{trace,metrics,logs}.v1.*`) over gRPC `:4317` or local UDS using the OTel Structured Logs Data Model. Ingestion writes strictly to isolated `brain_telemetry` and returns OTLP Partial Success (`rejected_spans`, `rejected_log_records`) so one malformed record never drops a valid batch.
- **W3C `traceparent` on unary RPCs AND streaming frames:** Attaching `traceparent` solely to unary request headers breaks distributed tracing across long-lived bidirectional streams. Every `BrainFrame` and `PeerFrame` on `ControlSession` (and `StateDelta` frames on `WatchState`) therefore carries explicit `traceparent` (`00-<trace_id>-<span_id>-01`) and `tracestate` fields on the frame envelope itself. Agent Surfaces attach OTel GenAI Semantic Conventions (`gen_ai.system`, `gen_ai.request.model`, `gen_ai.operation.name`, `gen_ai.tool.name`, `gen_ai.usage.input_tokens`, `gen_ai.usage.output_tokens`), linking every LLM tool choice directly through Brain policy checks to Service spans and `audit_events`.
- **Byte-capped Brain queries (`QueryLogs`, `QueryAudit`, `QueryMetrics`):** All three observability queries run behind Section 9 policy and clamp replies to `<= 200` records or metric series and `<= 32,768` bytes (`32 KiB`), returning `truncated` / `truncated_by_byte_budget = true` with a pagination cursor so diagnostic agents stay cleanly below the `< 35%` context cap.
- **Fail-closed input privacy and two-stage scrubbing:** Raw keystrokes, passwords, terminal PTY `stdin`, clipboard contents, and raw audio never enter telemetry (`ERROR_CODE_PROHIBITED_LOG_CLASS`). Emitting SDKs scrub ANSI escapes, PII, and secret prefixes (`sk-`, `ghp_`, `AKIA`, `xoxb-`, `-----BEGIN`, `Bearer `) at the edge; the Brain scrubs again before storage and before serving queries.
- **Separating redacted audit transcripts from sealed replay fixtures (`ReplayStep`):** Redacting fields inside a wire frame breaks `input_schema` validation and `expected_response_sha256` hashes during deterministic replay. Keep the two artifacts cleanly separated:
  - **Redacted audit and log records (`QueryAudit` / `QueryLogs`):** Always scrubbed and safe for routine operator and debugging-agent queries.
  - **Sealed replay bundles (`ReplayStep` via `ExportReplayBundle`):** Capture pure Brain state-event logs or format-preserving pseudonymized fixtures (synthetic test principals, schema-valid inputs, zero secrets) behind elevated replay-export authorization so engineers and coding Workers replay failing production sequences inside **Stage 3** deterministic simulations without corrupting schemas or leaking PII.

### 10.4 Built-In Standardized Performance Metrics (Always-On Key Metrics vs. Compile-Out Probes)

Standardized performance measurement belongs built in beside unified logging from Day 1, not bolted on after latency degrades in production. Mirroring structured log levels, keep low-overhead key operational metrics always active in release builds while compiling detailed stage and hot-loop probes out to zero-sized no-ops in default release artifacts.

**Why built-in performance metrics matter for both agents and designers:**

- **Agents need hard before/after proof:** A Worker replacing or tuning a Service (Section 5.4) cannot prove latency or error improvements without standardized before/after baselines queryable directly through the Brain.
- **Designers and operators need behavioral facts over anecdotes:** Hard telemetry exposes sluggish user flows, `RECONCILING` stalls, and high-friction approval tiers, feeding directly into continuous audits (Section 2.3) and vertical-slice tickets (Section 3.1).
- **Zero release tax stops teams from skipping hot paths:** When detailed profiling sits behind runtime branches inside tight loops, engineers avoid instrumenting parsers, audio engines, and renderers. Compile-out probes eliminate that penalty completely in default release builds.

#### Compile-Time Performance Metric Tiers

Separate performance instrumentation into three explicit **Metric Tiers** (distinct from Testing Stages 1-5):

| Metric Tier | Build Behavior | What It Measures | Overhead & Operational Purpose |
| :--- | :--- | :--- | :--- |
| **Metric Tier 0: Key Operational Metrics (`METRIC_TIER_KEY_ALWAYS_ON`)** | Always active in release and dev builds. | RPC latency histograms, error/NACK/timeout rates, circuit-breaker trips, config convergence lag, `dropped_samples` (`*.lagged`) counts, memory/DB caps. | Low bounded cardinality; always on in production so agents, designers, canary checks, and alerts see live health. |
| **Metric Tier 1: Detailed Stage Probes (`METRIC_TIER_DETAIL_COMPILE_OUT`)** | Zero-sized no-op in default release; enabled via build flag. | Per-stage timing breakdown (parse, policy eval, DB query, serialization), lock contention, and cache hit ratios. | Zero release cost in AOT builds; enabled in dev, CI benchmarks, and opt-in canary profiling builds. |
| **Metric Tier 2: Hot-Loop Rollups (`METRIC_TIER_TRACE_COMPILE_OUT`)** | Zero-sized no-op in default release; enabled via trace/perf build flag. | High-frequency (60-120 Hz) render, audio, or parser inner-loop microsecond spans aggregated into lock-free ring rollups (`MetricRollup`). | Zero release cost; zero heap allocations and zero idle-reactor wakeups even when compiled in. |

#### Single-Language Consolidation and Honest Compile-Out Idioms

Consolidating an ecosystem onto **one primary language** (Section 4) pays an immediate dividend here: every Service shares one probe library, one build switch, and one CI verification rule. Language runtimes fall into two distinct compilation models:

- **AOT-compiled and bundled languages (true compile-time elision):**
  - **Rust:** `#[cfg(any(debug_assertions, feature = "perf-metrics"))]` with zero-sized `MetricSpan` / `MetricRollup` (`const _: () = assert!(size_of::<MetricSpan>() == 0);`) and `#[inline(always)]` no-ops, gated in release CI.
  - **Go:** `//go:build perfmetrics` vs. `//go:build !perfmetrics` with empty structs (`type MetricSpan struct{}`) whose methods inline away; verified via `go tool nm`.
  - **C / C++:** `#if PERF_LEVEL >= 1` or `if constexpr` with empty `[[no_unique_address]]` RAII guards; verified via `nm` on `-DPERF_LEVEL=0` release builds.
  - **Bundled TypeScript / JS:** Build-time bundler `define` (`__PERF_METRICS__: false`) folding away guarded `if (__PERF_METRICS__)` blocks via dead-code elimination; verified by a bundle grep gate on `dist/`.
- **Dynamic or JIT-compiled runtimes (guarded probes, never Python `-O`):** Runtimes such as Python or the JVM lack true AOT dead-code elision for arbitrary library calls. **Never run Python with `-O` to strip performance probes:** `-O` disables every `assert` statement across the entire codebase, silently deleting critical runtime invariant checks! On dynamic or JIT stacks, keep Metric Tier 0 always on, gate Metric Tier 1 behind a module-load constant or JIT-inlined boolean flag, and rely on out-of-process eBPF or sampling profilers for Metric Tier 2 hot-loop tracing.

#### Hardened `ControlPlane.QueryMetrics` Contract and Cardinality Guardrails

The reference `QueryMetrics` contract ([spec/control_plane.proto](spec/control_plane.proto)) fixes four common telemetry defects: it filters with **`max_tier`** (the highest detail tier to include, rather than an inverted minimum-tier filter), returns **mergeable `HistogramBucket` histograms** with `sample_count` and `sample_sum` (never unmergeable precomputed per-replica percentiles, which cannot be averaged across instances), exposes explicit **`dropped_samples`** counts to eliminate survivorship bias when bounded rings overflow, and tags series and points with **`instance_id`** and bounded **`release_track`** (such as `"stable"` or `"canary-v2"`) so Section 5.4 clean-room replacements compare v1 against v2 cleanly:

```protobuf
enum MetricTier {
  METRIC_TIER_UNSPECIFIED = 0;
  METRIC_TIER_KEY_ALWAYS_ON = 1;      // Metric Tier 0: RPC latency, errors, breakers, lag, caps (always on)
  METRIC_TIER_DETAIL_COMPILE_OUT = 2; // Metric Tier 1: per-stage timing, lock wait, cache hit ratio (build flag)
  METRIC_TIER_TRACE_COMPILE_OUT = 3;  // Metric Tier 2: 60-120 Hz inner-loop ring rollups (trace build flag)
}

enum MetricKind {
  METRIC_KIND_UNSPECIFIED = 0;
  METRIC_KIND_COUNTER = 1;
  METRIC_KIND_GAUGE = 2;
  METRIC_KIND_HISTOGRAM = 3;
}

message HistogramBucket {
  double upper_bound = 1;         // Inclusive upper bound (+Inf for final overflow bucket)
  uint64 count = 2;               // Sample count falling in this bucket
}

message MetricPoint {
  google.protobuf.Timestamp window_start = 1;
  google.protobuf.Timestamp window_end = 2;
  double value = 3;                       // Counter total/delta or latest gauge reading
  repeated HistogramBucket buckets = 4;   // Populated when kind == METRIC_KIND_HISTOGRAM
  uint64 sample_count = 5;
  double sample_sum = 6;
  uint64 dropped_samples = 7;             // Explicit drop count preventing survivorship bias
  string instance_id = 8;                 // Source instance when unaggregated
  string release_track = 9;               // Bounded canary track label (e.g., "stable", "canary-v2")

  reserved 90 to 99;
}

message MetricSeries {
  string metric_name = 1;
  string service_id = 2;
  MetricTier tier = 3;
  MetricKind kind = 4;
  string unit = 5;                        // e.g., "ms", "us", "count", "bytes", "ratio"
  map<string, string> labels = 6;         // Bounded-cardinality allowlisted keys only
  double value = 7;                       // Counter total or latest gauge reading
  repeated HistogramBucket buckets = 8;   // Mergeable histogram buckets when kind == METRIC_KIND_HISTOGRAM
  double sample_sum = 9;                  // Total observed sum across sample_count
  uint64 dropped_samples = 10;            // Dropped/ring-evicted samples over window
  uint64 sample_count = 11;
  google.protobuf.Timestamp window_start = 12;
  google.protobuf.Timestamp window_end = 13;
  repeated MetricPoint points = 14;       // Optional sub-window buckets for trend analysis
  string instance_id = 15;                // Empty when merged across instances
  string release_track = 16;              // Bounded canary comparison track (e.g., "stable", "v2-canary")

  reserved 90 to 99;
  reserved "raw_user_id", "raw_request_id", "raw_file_path";
}

message QueryMetricsRequest {
  string service_id = 1;                  // Empty queries all authorized services
  string metric_prefix = 2;               // Optional dotted prefix (e.g., "rpc.invoke.")
  MetricTier max_tier = 3;                // Highest tier included; UNSPECIFIED = METRIC_TIER_KEY_ALWAYS_ON
  google.protobuf.Timestamp window_start = 4;
  google.protobuf.Timestamp window_end = 5;
  uint32 limit = 6;                       // Server-clamped cap (<= 200 series)
  string page_token = 7;
  uint64 bucket_interval_ms = 8;          // Optional time-bucket rollup interval
  string release_track = 9;               // Optional canary track filter (e.g., "v2-canary")
  uint32 max_bytes = 10;                  // Server-clamped byte budget (default <= 32,768)

  reserved 90 to 99;
  reserved "unbounded_dump", "raw_label_regex";
}

message QueryMetricsResponse {
  repeated MetricSeries series = 1;
  string next_page_token = 2;
  bool truncated = 3;                     // True when series limit or byte budget clipped results
  uint64 brain_epoch = 4;
  uint32 max_response_bytes = 5;          // Effective server-clamped byte budget (<= 32,768)

  reserved 90 to 99;
}
```

Four mechanical guardrails keep built-in performance metrics fast, accurate, and context-safe:

- **OTLP `MetricsService` ingestion (`:4317` or UDS):** Services export Metric Tier 0 (and compiled-in Metric Tier 1/2) histograms and counters via OTLP into isolated `brain_telemetry`, where the server merges `HistogramBucket` arrays before deriving fleet quantiles.
- **Static bounded-cardinality label allowlist:** Permit only fixed low-cardinality keys (`service_id`, `method`, `surface`, `outcome`, `risk_tier`, `stage`, `release_track`). Reject raw user IDs, request IDs, and file paths fail-closed (`INVALID_ARGUMENT`).
- **Non-blocking bounded channels with honest `dropped_samples`:** Emit samples through bounded non-blocking rings or lock-free rollups with zero idle wakeups, surfacing every dropped sample in `dropped_samples` (`*.lagged`) so overloaded hosts never appear artificially fast.
- **Smart-Zone server-clamped replies:** `QueryMetrics` executes behind Section 9 policy and clamps replies to `limit <= 200` series and `max_response_bytes <= 32,768` (`32 KiB`), setting `truncated = true` with `next_page_token`.

### 10.5 Top Failure Modes and Section 10 Adoption Checklist

| Failure Mode | What Breaks Under Load or Agents | Mechanical Guardrail |
| :--- | :--- | :--- |
| **1. Lockstep versions & silent `MINOR_AHEAD` drops** | Exact `X.Y.Z` rules force flag-day deploys; older Brain silently drops `dry_run` or `merge_patch`. | Online `MINOR_BEHIND`/`MINOR_AHEAD` negotiation + `required_features` fail-closed guard + CI schema-compat checks. |
| **2. Missing stream `traceparent` & broken replay** | Bidirectional streams lose trace correlation; redacting replay frames corrupts schema and digests. | Explicit `traceparent`/`tracestate` on `BrainFrame`/`PeerFrame` + separate redacted `QueryAudit` vs. sealed `ExportReplayBundle`. |
| **3. Unmergeable percentiles & survivorship bias** | Averaging replica p99s gives wrong numbers; dropped ring samples hide tail spikes on overloaded nodes. | Mergeable `HistogramBucket` + `sample_count`/`sample_sum` + explicit `dropped_samples` + `max_tier` + `release_track`. |
| **4. High-cardinality labels & unsafe probe stripping** | Raw user IDs blow up metric memory; Python `-O` deletes production `assert` invariants. | Static label allowlist (fail closed) + AOT zero-sized compile-out (or runtime/eBPF on dynamic stacks, banning `-O`). |

**Section 10 Adoption Checklist:**

- [ ] Tests prove `MINOR_BEHIND` and `MINOR_AHEAD` stay online, `MAJOR_MISMATCH` fails closed, and unsupported `required_features` (such as `dry_run` or `merge_patch`) fail closed (`ERROR_CODE_UNSUPPORTED_FEATURE`) instead of dropping silently.
- [ ] CI enforces additive-only evolution (`reserved` retired tags, open enums, forward-compatible manifest root schema, and `^x-` / `extra` preservation).
- [ ] Upgrade tests broadcast `BrainDraining`, drain accepted RPCs, preserve open `OpenStream` channels, and increment `brain_epoch`.
- [ ] Trace tests propagate W3C `traceparent` across `gen_ai.*` spans, streaming `BrainFrame`/`PeerFrame` envelopes, Service spans, and `QueryAudit`; `raw_input` fails closed with `ERROR_CODE_PROHIBITED_LOG_CLASS`.
- [ ] Sealed `ReplayStep` bundles replay deterministically in Stage 3 simulations with valid schemas and matching post-state hashes, cleanly separated from redacted audit logs.
- [ ] `QueryMetrics` enforces `max_tier`, returns mergeable `HistogramBucket` + `sample_count`/`sample_sum` + `dropped_samples` + `instance_id`/`release_track`, rejects high-cardinality labels, and clamps replies to `<= 200` series and `<= 32 KiB`.
- [ ] Release CI verifies Metric Tier 1 and Metric Tier 2 probes compile out to zero-sized no-ops on AOT stacks (never using Python `-O`) while Metric Tier 0 key metrics remain active and non-blocking.

---

## 11. Concrete Worked Case Study - The OwO v2 Ecosystem and Harness

The OwO Line v2 and `OwO Harness` on Apple Silicon (`aarch64-apple-darwin`) `[20]` provide a real, shipped workstation instantiation of this paper's engineering harness, single-socket control plane, local storage isolation, and multimodal parity architecture. Just as importantly, OwO v2 is a **local single-host ecosystem**, not a multi-region cloud cluster. Multi-machine extensions in this paper - networked gRPC over mTLS, Active-Standby HA Brain failover, live production Okta/OIDC enforcement, OCI container packaging, and always-on release Metric Tier 0 aggregation - come from established industry precedents rather than shipped OwO v2 code. Drawing that boundary explicitly keeps every architectural claim verifiable against real repositories.

### 11.1 What Ships Today in OwO v2 vs. Multi-Machine Reference Extensions

OwO v2's local identifiers (`hub_epoch`, `service.call`, `config.changed`, `Zone B1-B3`) predate the vendor-neutral specification and map cleanly onto the logical concepts in Sections 1 through 10:

| Architectural Pattern (Sections 1-10) | What Ships Today in OwO v2 (Local Apple Silicon Suite) | Reference Extensions for Multi-Machine / Cloud Ecosystems |
| :--- | :--- | :--- |
| **The Brain** (Versioned Control Plane) | `owod` single-host daemon implementing the 4 core control verb families (`service.*`, `config.*`, `state.*`/`events.*`, `log.*`) plus optional `stream.open` handoffs. | Active-Standby HA Brain leader + warm standby fenced by a durable leader lease over shared `brain_control`. |
| **The Nerves** (Bidirectional Control Protocol) | Local `0600` `AF_UNIX` socket (`~/.owo/global/run/owod.sock`), `u32` BE length-framed UTF-8 JSON (`<= 256 KiB`), zero-copy `&RawValue`, and `SCM_RIGHTS` FD handoff (remote bridge confined to Zone B2, `hop_count <= 1`). | `controlplane.v1` Protobuf/gRPC over HTTP/2 + mTLS (`dns:///brain.internal:7443`), plus same-origin Browser Edge Adapter and `WSS_TICKET` / `PRESIGNED_HTTPS` streams. |
| **Unified Database Family** (`brain_control` / `brain_telemetry` / `svc_<name>`) | Local SQLite WAL split into `owo.db` (`fullfsync=ON`, single writer `owod`, CI-banned in `owo-cli`), `owo-log.db` (FTS5, `64 MiB` cap), and isolated per-service DBs (`ptyd.db`, `authd.db`, `buddy.db`). | Networked ACID relational DB (`brain_control`, per-service DB/`ROLE`) paired with isolated `brain_telemetry` or analytical store behind OTLP. |
| **Multimodal Surfaces** (`PEER_ROLE_CLIENT`) | `OwO Mux` (native Metal UI), `owo` (thin dynamic CLI), `owo mcp` (stdio MCP projecting `owo_<service>_<action>`), and `OwO Pad` / `owo hw sim` simulator. | Web UI through same-origin Edge Adapter, progressive search/inspect/invoke MCP gateway or sharded `/mcp/<bundle>` endpoints (`service_id <= 24`, `method <= 28`). |
| **Identity & Governance** (`PrincipalContext` + Policy) | Single-owner macOS kernel peer auth (`getpeereid`, `LOCAL_PEERPID`, Mach `audit_token_t`) with wire-reserved governance fields (`risk_tier`, `reversibility`, `requires_approval`, `approval_token`, `PolicyDenied`). | Production OIDC/OAuth 2.1 (e.g., Okta XAA / ID-JAG, RFC 8693 `act`, RFC 8707 `aud`), embedded OPA/Cedar with explicit `ActorKind`, RFC 8785 JCS, and out-of-band `STEP_UP_HUMAN` / `DUAL_APPROVAL`. |
| **Performance Metrics** (Always-On + Compile-Out) | `owo-ctl/src/metrics.rs`: `MetricSpan` RAII, `MetricSample`, and `MetricRollup` compile to zero-sized no-ops (`size_of == 0`) in default release builds; debug / `--features debug-metrics` mirrors via a bounded 256-item non-blocking channel (`try_send`) into `owo-log.db`. | Always-on release Metric Tier 0 via OTLP `MetricsService` + `QueryMetrics` (`max_tier`, mergeable `HistogramBucket`, `dropped_samples`, `release_track`). |
| **Agentic Harness** (Driver, Workers, Audits, Ratchet) | `OwO Harness` (`RULE-001` through `RULE-055`): `rules/AGENTS.md` (`<= 4,200 B` concrete repo example), `SubagentStart` strip (`>= 800 B`), `ticket.sh` + `refs/owo/claims/<N>`, 13-step runbook, Stage 1-5 testing (`#[cfg(test)]` through Stage 5 `control_parity`), 4 daily audits, and 4-rung ratchet. | Tracker-backed or lease-store coordination above ~10 concurrent workers, hosted merge queues, and multi-repo audit dashboards. |
| **Stack & Supply Chain** (Single Language + Pinning) | Single consolidated Rust workspace; exact `"=x.y.z"` pins (`owo-core`: 11 crates, `owo-ctl`: 3 crates, `owo-macros-v2`: 0 crates); native Apple Silicon binaries; Zone B1 zero-network CI gate. | `@sha256:`-pinned non-root read-only OCI containers, Testcontainers CDC, SLSA/Sigstore provenance, and egress-broker Services. |

### 11.2 Six-Layer End-to-End Trace: Live Dictation and `display.mode` Convergence

Trace one shipped local multimodal workflow from build-time ticket to live execution on Apple Silicon. It delivers live voice dictation (`hw -> macros -> speak`) with fail-closed hard-mute and `rms.f32x32.v1` shared-memory metering, alongside live `display.mode` convergence (minimal `boring` to themed `fun` UI mode, rev `41 -> 42`) across `OwO Mux` and `owo-ptyd`.

**Layer 1 - Agentic Engineering Harness (Build-Time Delivery):**

One thin Driver session delivers the feature across dependency-ordered waves while Workers own all code edits:

- **Parallel worktree execution:** Workers claim vertical slices via Git Ref CAS (`refs/owo/claims/<N>`) inside disjoint worktrees, refilled by continuous DAG dispatch.
- **Five-stage verification and honest parity-debt ratchet:** Workers run Stage 1 unit tests (`#[cfg(test)] mod tests`), Stage 2 integration and sim-drift tests, Stage 3 deterministic sim tests, Stage 4 agent fuzzing on audit rotation, and Stage 5 control-plane parity (`cargo test --locked -p owo-mux --test control_parity`), producing executable Proof Artifacts while enforcing a downward-only SHA-256 checksummed legacy parity-debt baseline (`parity-debt.lock`). Legacy gaps are always tracked as a shrinking fraction of the full inventoried `control_parity` action catalog in CI rather than quoting an uncontextualized raw numerator.
- **Automated audits and quality brake:** Ticket close harvests `ratchet-candidate:` entries into `audits/<project>.md` while rotating daily audits graduate recurring fixes into code and lints.

**Layer 2 - Supply Chain and Stack Consolidation:**

Consolidating the workspace onto Rust with strict exact pinning keeps the external dependency surface tiny:

- **Minimal pinned crates:** `owo-core` pins 11 Rust crates with exact `"=x.y.z"` versions under one `--locked` `Cargo.lock`; `owo-ctl` uses 3 crates and `owo-macros-v2` uses 0.
- **Deliberate hand-rolled native subsystems:** Core native modules stay owned in-repo rather than pulling heavy third-party frameworks, including `MetalSceneRenderer` (avoiding external GPU UI frameworks such as `gpui`) and a ~180 LOC CoreAudio `AudioQueue` engine.
- **Three-Zone CI gate:** One CI script blocks network crates (`reqwest`, `hyper`, `ureq`) inside Zone B1 core binaries, verifies Zone B2/B3 staging, and enforces unit-graph isolation.

**Layer 3 - Modular Microsystems and Single-Socket Topology:**

Seven decoupled components collaborate over one `0600` Unix socket so optional capabilities plug in without modifying core binaries:

- **Zero-bloat packaging:** Base installs ship minimal `boring` mode with zero `fun` assets on disk, and optional `owo-buddyd` exits to `0 MB` RAM when disabled.
- **Strict socket and DB isolation:** Every daemon dials outbound-only to `~/.owo/global/run/owod.sock` with zero side sockets, and CI bans `rusqlite` in `owo-cli`.
- **Prompt-free visual testing:** Surfaces share one pure layout engine across live display, `--headless` PNG snapshots, and `owo hw sim`, avoiding macOS privacy permission prompts (TCC).

**Layer 4 - Control Plane Runtime Execution:**

Four local runtime paths stay within Apple Silicon latency budgets (`< 50 us` p50 / `< 150 us` p99 control RPC, `< 20 us` p99 `log.emit`, `< 300 us` p99 `stream.open`, and `0.0%` idle `owod` CPU):

1. **Live discovery:** `OwO Mux`, `owo --discover`, and `owo mcp` query `service.discover` with monotonic `catalog_revision`. Manifest updates emit `registry.changed` and MCP `notifications/tools/list_changed`, rejecting stale-catalog invocations fail-closed.
2. **Out-of-band PTY handoff:** Attaching a terminal pane runs `stream.open` and passes one `SCM_RIGHTS` socket FD directly from `owo-ptyd` to `OwO Mux`. `owod` closes its copy (`0%` data-plane bytes), and supervisor upgrades (`hub.draining`, `launchd` `from_launchd_fd()`, `{hub_epoch, since_seq}`) keep live PTYs connected.
3. **Live `display.mode` convergence (`41 -> 42`):** Clicking the `OwO Mux` badge (or calling CLI or MCP) submits `display.mode = "fun"` with `expected_rev: 41`. `owod` commits rev `42` atomically in `owo.db` and emits `config.changed` tagged with `origin_client_id`. Stored config reads `42 / fun` while `Mux` and `Speak` still report `41 / boring`; both converge independently, identical repeats return a no-op, and undo writes rev `43`.
4. **Live dictation and bounded loop guardrails:** Double-tapping `k1` (`<= 280 ms`) on `OwO Pad` or `owo hw sim` routes `hw.input.key` through `owod` to `macros`. `macros` invokes `service.call("speak", "dictation_start")` with server-tracked `call_stack` and deadline. `speak` checks microphone permission fail-closed and passes a `4 KiB` shared-memory FD (`rms.f32x32.v1`) for 60 Hz metering. Publishing `Listening` triggers fail-closed audio hard-mute across `Mux` and `Hardware`, while passive `log.emit("macro.fired")` notifies `buddy` as a strict passive observer (configured with zero reactive follow-up hops so cheering can never trigger a feedback loop).

```mermaid
sequenceDiagram
    participant Pad as OwO Pad / hw sim
    participant Mux as OwO Mux UI
    participant Brain as owod Brain
    participant Pty as owo-ptyd
    participant Macros as owo-macros
    participant Speak as owo-speak
    participant Buddy as owo-buddyd

    Note over Mux,Pty: 1. Out-of-Band PTY Stream (0% Data-Plane Bytes, survives hub.draining)
    Mux->>Brain: stream.open(ptyd, pty)
    Brain->>Pty: authorize + allocate socketpair
    Pty-->>Mux: 1-FD SCM_RIGHTS socket (direct VT100 bytes)

    Note over Mux,Speak: 2. Live Config Convergence (display.mode boring to fun, rev 41 to 42)
    Mux->>Brain: config.set(display.mode=fun, expected_rev=41, origin_client_id)
    Brain-->>Mux: saved_rev=42 (applied still 41)
    Brain->>Mux: config.changed(rev=42, origin_client_id)
    Brain->>Speak: config.changed(rev=42)
    Mux-->>Brain: observation(applied_rev=42, fun)
    Speak-->>Brain: observation(applied_rev=42, fun)

    Note over Pad,Buddy: 3. Live Dictation + Fail-Closed Hard-Mute + Loop Guardrails
    Pad->>Brain: hw.input.key(k1 double-tap <= 280ms)
    Brain->>Macros: route hw.input.key
    Macros->>Brain: service.call(speak, dictation_start, call_stack)
    Brain->>Speak: dispatch dictation_start
    Speak-->>Mux: rms.f32x32.v1 4 KiB shared memory FD (60 Hz meter)
    Speak->>Brain: state.publish(Listening)
    Brain->>Mux: state.delta(Listening triggers audio hard-mute)
    Macros->>Brain: log.emit(macro.fired, passive observation)
    Brain->>Buddy: log.subscribe(passive cheer only - reactive follow-ups blocked)
```

*Diagram 10: End-to-End OwO v2 Local Runtime Trace - out-of-band `stream.open` PTY and `rms.f32x32.v1` shared-memory data planes, independent `display.mode` convergence (`41 -> 42`), and `hw -> macros -> speak` dictation with passive `buddy` observation.*

**Layer 5 - Multimodal Parity (`UI = CLI = MCP`):**

`OwO Mux`, `owo` CLI, and `owo mcp` (`owo_discover`, `owo_state`, `owo_<service>_<action>`) connect strictly as thin clients proved equivalent in Stage 5 CI:

- **Isolated 14-case replay:** CI runs all 14 parity scenarios against fresh `owod` fixtures with a fixed simulated `Clock` and an independent effect recorder.
- **Strict effect bounds:** Every surface proves identical typed results, `1` owner mutation on success, `0` on read or denial, and `0` duplicates on lost-reply timeouts (blocking blind `dictation_toggle` retries).
- **Failure and anti-false-green checks:** The suite verifies `16 s` heartbeat staleness, staggered convergence, fail-closed `owod` outages, and red CI failure when injecting one synthetic duplicate effect.

**Layer 6 - Offline Rollback Safety, Host Security, Unified Telemetry, and Compile-Out Metrics:**

- **Offline-safe migrations:** Before migrating, each DB owner runs atomic `VACUUM INTO <db>.pre-v<N>.bak` and updates `db-versions.json`; `rusqlite`-free `owo rollback` inspects raw SQLite `user_version` header bytes `[60..64]`.
- **Host security boundaries:** Permissions lock `~/.owo/` (`0700`) and `owod.sock` (`0600`), leases stamp `(owner_pid, pidversion)`, secrets stay in macOS Keychain, and egress scrubs `<host>:<workspace>[/<rel>]`.
- **Private deterministic replay:** Isolated `owo-log.db` (WAL + FTS5, `64 MiB` cap, `50 ms` flush) rejects `LogKind::PtyIn` fail-closed and scrubs ANSI and secrets, powering `< 1 ms` `owo replay` and the `Cmd+M x2` Wire Inspector.
- **Compile-out performance metrics (`owo-ctl/src/metrics.rs`):** Shipped Rust instrumentation provides `MetricSpan` (RAII microsecond spans), `MetricSample` (`TimingUs`, `Counter`, `Gauge` aligned with `OwoLogger` JSONL and `log.emit` as `metric.<name>`), and `MetricRollup` (periodic rollups for 60-120 Hz loops). In default release builds without `debug-metrics`, `MetricSpan` and `MetricRollup` compile to zero-sized no-ops (`assert!(size_of::<MetricSpan>() == 0)`). Under debug builds or `--features debug-metrics`, `owod` mirrors samples into `owo-log.db` through a bounded 256-item non-blocking channel (`try_send`) and self-pipe wakeup without re-entering the hub lock or polling idle reactors.

### 11.3 What OwO v2 Deliberately Omits and Verification Boundaries

Honest case studies distinguish shipped scope from multi-machine reference patterns. Five intentional omissions fit OwO v2's local Apple Silicon footprint:

- **Length-framed JSON over `AF_UNIX` instead of networked gRPC:** Skipping `tonic` and `hyper` keeps `owo-ctl` at 3 Rust crates and yields `< 50 us` p50 local RPC on one workstation. Multi-host teams should start on a networked RPC binding like `controlplane.v1` gRPC from Day 1.
- **No OCI container daemon or HA cluster failover:** Native Apple Silicon binaries and Homebrew casks avoid Linux VM tax on macOS; isolation comes from OS processes, one `0600` socket, Zone B1 zero-network checks, and CI unit-graph rules, while `launchd` socket handoff replaces multi-node Active-Standby lease failover.
- **Local SQLite WAL + FTS5 without an external analytical cluster:** One `64 MiB` isolated `owo-log.db` file handles single-host logs and `< 1 ms` wire replay at `0.0%` idle CPU.
- **No live Okta/OIDC or always-on release Metric Tier 0 export in v2.0:** Single-owner macOS auth uses kernel `audit_token_t` today (while reserving governance fields on the wire), and `owo-ctl/src/metrics.rs` currently activates under debug builds or `--features debug-metrics` rather than always-on release OTLP Metric Tier 0 aggregation.
- **Paused physical `OwO Hardware`:** Physical `OwO Pad` (`RP2040`, `VID 0x1209`) and `OwO Terminal` (`ESP32-S3`, `VID 0x303A`) manufacturing is paused post-MVP; `owo-hw-broker` and the virtual simulator (`owo hw sim` and `--virtual-pad --virtual-terminal`) keep the full hardware contract verified in CI.

**Verification boundary:** Section 11 shipped-code claims trace strictly to verified charters, specs, `OwO Harness` (`cc6d97f`), and `control_parity` baselines (`566e33d` and `ed089b7`) `[20]`. Physical USB hardware timing, macOS window hit-testing, and executable startup remain outside the automated Stage 5 parity suite.

---

## References and Primary Sources

1. Liu, N. F., Lin, K., Hewitt, J., Paranjape, A., Bevilacqua, M., Petroni, F., & Liang, P. (2024). *Lost in the Middle: How Language Models Use Long Contexts*. Transactions of the Association for Computational Linguistics (TACL). https://aclanthology.org/2024.tacl-1.9/ (arXiv:2307.03172).
2. Chroma Research (July 14, 2025). *Context Rot*. https://research.trychroma.com/context-rot.
3. Horthy, D. / HumanLayer (August 2025). *Advanced Context Engineering for Coding Agents* (https://humanlayer.dev/blog/advanced-context-engineering-for-coding-agents) and *12-Factor Agents* (https://github.com/humanlayer/12-factor-agents).
4. Anthropic Engineering (December 19, 2024; June 13, 2025; September 29, 2025). *Building effective agents*; *How we built our multi-agent research system*; *Effective context engineering for AI agents*.
5. Pocock, M. *Agentic Engineering Skills* (adversarial alignment, vertical-slice ticketing, red-green-refactor TDD). https://github.com/mattpocock/skills and https://aihero.dev/skills.
6. Huntley, G. (Mid-2025). *Ralph Loop*. https://ghuntley.com/ralph/.
7. Git Project & incident.io (June 27, 2025). *git-worktree Documentation* (https://git-scm.com/docs/git-worktree) and parallel coding-agent worktree isolation practices.
8. Lopopolo, R. / OpenAI Engineering (February 11, 2026). *Harness Engineering*. https://openai.com/index/harness-engineering.
9. Zimmermann, M., Staicu, C.-A., Tenny, C., & Pradel, M. (2019). *Small World with High Risks: A Study of Security Threats in the npm Ecosystem*. USENIX Security 2019.
10. Software Supply-Chain Incident Records: `left-pad` (npm, March 2016); `event-stream` / `flatmap-stream` (npm, November 2018); `xz-utils` CVE-2024-3094 (Andres Freund, March 29, 2024, CVSS 10.0); `polyfill.io` (Sansec, February-June 2024); `tj-actions/changed-files` CVE-2025-30066 (StepSecurity / CISA KEV, March 14-15, 2025).
11. Sonatype (2024 & 2025/2026). *State of the Software Supply Chain* (512,847 malicious packages in 2024 report; 454,648 in 2025; >1.233M cumulative since 2019).
12. Spracklen et al. (USENIX Security 2025, arXiv:2406.10279). Empirical LLM package hallucination study (16 LLMs, 576,000 samples, 19.7% hallucination rate); Bar Lanyado `huggingface-cli` demonstration; Seth Larson (April 2025), coining "slopsquatting".
13. OpenSSF Scorecard (`Pinned-Dependencies`) and Pike, R. (2015), *Go Proverbs* ("A little copying is better than a little dependency").
14. Software Architecture Foundations: Parnas, D. L. (1972), information hiding; Ousterhout, J. (2018/2021), *A Philosophy of Software Design* (Deep Modules); Fowler, M., *Strangler Fig* (2004/2024), *Sacrificial Architecture* (2014), *MonolithFirst* (2015); Newman, S. (2015/2021), *Building Microservices*; Robinson, I. (2006), *Consumer-Driven Contracts* (Pact).
15. Distributed Systems and Consolidation Evidence: Deutsch, P., *Eight Fallacies of Distributed Computing*; Dean, J. & Barroso, L. A. (CACM 2013), *The Tail at Scale*; Amazon Prime Video Engineering (March 2023), audio-video pipeline consolidation (>90% cost reduction); Segment Engineering (2018), destination microservice consolidation.
16. Control Planes, Static Stability, and Storage Isolation: Weiss & Furr / AWS Builders' Library (*Static Stability* and *Avoiding Fallback*); Kubernetes (API Server, `resourceVersion`, version skew policy); Envoy Proxy (xDS SotW/Delta ACK/NACK); HashiCorp Consul (`ModifyIndex`); `systemd` and D-Bus (`Introspect`, `Manager.Reexecute()`) with Linux Cockpit; Richardson, C. (*Database per Service*); Kleppmann, M. (monotonic fencing tokens); gRPC (`RFC-3986` Name Resolution, `grpc.health.v1`, `grpc.reflection.v1`).
17. Model Context Protocol (MCP) Specification (`2025-03-26` through `2026-07-28`). https://modelcontextprotocol.io/specification.
18. Agentic Security, Identity, and Policy Standards: OWASP LLM Top 10 (`LLM06:2025` / `LLM03:2026`, Excessive Agency) and OWASP Agentic Top 10 (`ASI02`, `ASI03`, `ASI08`); OIDC Core 1.0; OAuth 2.1; IETF RFC 8693 (*OAuth 2.0 Token Exchange*, `act` claim); IETF RFC 8707 (*Resource Indicators*); IETF RFC 8785 (*JSON Canonicalization Scheme (JCS)*); IETF RFC 9728 (*Protected Resource Metadata*); Okta Cross App Access (XAA) / ID-JAG (`draft-ietf-oauth-identity-assertion-authz-grant`); NIST SP 800-162 (attribute-based access control); Dennis & Van Horn (1966, Capability-Based Security); Open Policy Agent (OPA/Rego) and AWS Cedar.
19. Versioning and Unified Telemetry Standards: Semantic Versioning 2.0.0; Protocol Buffers (`proto3` additive compatibility and `buf breaking`); W3C Trace Context (`traceparent`/`tracestate`); OpenTelemetry Protocol (OTLP over gRPC `:4317`), OTel Structured Logs Data Model, and OpenTelemetry GenAI Semantic Conventions (`gen_ai.*`).
20. OwO v2 Case Study Specifications (Section 11): `OwO-Workshop/owo-core` (`CHARTER.md`, `crates/owo-ctl/src/metrics.rs`, `crates/owod/src/main.rs`, `spec/control-parity/README.md`, parity baselines `566e33d` and `ed089b7`), `OwO-Workshop/owo-speak` (`README.md`), `OwO-Workshop/owo-macros`, `OwO-Workshop/owo-harness` (`cc6d97f`), and `control-plane-first/implementation.md`.
21. Tan, L. (`@poteto`). *All Code Is Slop (Except Mine)*. AI Engineer Code Summit. https://www.youtube.com/watch?v=O_zcc6Xl12g.
