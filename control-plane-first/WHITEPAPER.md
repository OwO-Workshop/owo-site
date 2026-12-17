# How to Design Multimodal Software with and for Agents

**A Reference Architecture for Reliable, Governed, and Replaceable Systems in the Era of Cheap Code**

*Companion Specifications:* [spec/control_plane.proto](spec/control_plane.proto) (`controlplane.v1`) | [spec/capability_manifest.schema.json](spec/capability_manifest.schema.json) (Draft 2020-12) | [spec/example_service_manifest.json](spec/example_service_manifest.json) | [spec/adoption-templates.md](spec/adoption-templates.md) | [Explainer Video (8:38)](video/multimodal_agentic_software_walkthrough.mp4)

---

## Executive Summary

Implementation code is now cheap, inverting fifty years of software trade-offs. Typing speed is no longer the bottleneck. Five scarce resources now govern reliability, velocity, and security: finite attention budget, machine-checkable invariants, deterministic backpressure, non-bypassable trust boundaries, and modular clarity.

Building software *with* agents (the development harness) and building software *for* agents (the runtime architecture) converge on one design. At runtime, every UI, CLI, Model Context Protocol (MCP) server, and automation connects as a stateless Surface to one central Brain (Control Plane). All Surfaces speak one bidirectional gRPC protocol (the Nerves, `controlplane.v1`). The Brain enforces identity, policy, idempotency, live configuration convergence, and dual-principal auditing before routing intents to deep, replaceable Services. Alongside unified logging, the Brain exposes standardized performance metrics with always-on key baselines and compile-out detailed probes. Agents and designers query these baselines directly to prove what works, spot bottlenecks, and catch regressions.

At build time, an engineering harness keeps coding agents in their Smart Zone under one mantra: **Review Proof, Not Code**. A thin Driver dispatches scoped Workers across isolated Git worktrees and atomic Git Ref compare-and-swap (CAS) leases. A **five-stage testing methodology** - in-file unit, integration, deterministic sim, agent fuzzing, and control-plane parity tests - turns every change into executable proof. Continuous dependency-graph dispatch, four daily audits, and a prose-to-code ratchet then keep code quality from slipping.

You don't need enterprise infrastructure on Day 1. Wire contracts (`controlplane.v1` and Draft 2020-12 manifests) stay 100% identical across three scaling profiles: Local/Solo, Team/Production, and Enterprise Fleet. You only swap backing adapters behind the Brain as you grow.

---

## Contents

- [1. Executive Thesis - One Architecture for Building *With* and *For* Agents](#1-executive-thesis---one-architecture-for-building-with-and-for-agents)
- [2. Golden Rules, Context Hygiene, Continuous Audits, and Five-Stage Testing](#2-golden-rules-context-hygiene-continuous-audits-and-five-stage-testing)
  - [2.4 The Five-Stage Testing Methodology and Machine-Readable Agent Entry Points](#24-the-five-stage-testing-methodology-and-machine-readable-agent-entry-points)
- [3. Ticketing and Runbook Methodology - Writing, Claiming, and Executing Work](#3-ticketing-and-runbook-methodology---writing-claiming-and-executing-work)
- [4. Supply Chain Discipline in the Era of Cheap Code](#4-supply-chain-discipline-in-the-era-of-cheap-code)
- [5. Modular Microsystems and Replaceable Architecture](#5-modular-microsystems-and-replaceable-architecture)
- [6. The Control Plane - Brain and Nerves](#6-the-control-plane---brain-and-nerves)
- [7. Unified Database Family for State and Live Configuration](#7-unified-database-family-for-state-and-live-configuration)
- [8. Multimodal Parity and Single Entry Point (UI, CLI, MCP, Automation)](#8-multimodal-parity-and-single-entry-point-ui-cli-mcp-automation)
- [9. Permissioned Agentic Governance](#9-permissioned-agentic-governance)
- [10. Non-Halting Versioning, Unified Telemetry, and Built-In Performance Metrics](#10-non-halting-versioning-unified-telemetry-and-built-in-performance-metrics)
  - [10.4 Built-In Standardized Performance Metrics (Always-On Key Metrics vs. Compile-Out Probes)](#104-built-in-standardized-performance-metrics-always-on-key-metrics-vs-compile-out-probes)
- [11. Scaling Profiles and Phased Adoption Roadmap](#11-scaling-profiles-and-phased-adoption-roadmap)
- [12. Concrete Worked Case Study - The OwO v2 Ecosystem and Harness](#12-concrete-worked-case-study---the-owo-v2-ecosystem-and-harness)
- [References and Primary Sources](#references-and-primary-sources)

---

## 1. Executive Thesis - One Architecture for Building *With* and *For* Agents

Cheap code turns architecture, context hygiene, and verification into the real bottlenecks of software delivery. Building software *with* coding agents and running software *for* autonomous agents converge on one control-plane architecture that scales from one laptop to an enterprise fleet.

### 1.1 Why Cheap Code Inverts Fifty Years of Engineering Trade-Offs

For fifty years, typing code was the scarcest resource in software engineering. Teams adopted sprawling frameworks to skip boilerplate and imported micro-packages to avoid twenty lines of logic. They also coupled UIs directly to databases and patched decaying monoliths because rewrites felt too slow.

Coding agents reverse that trade-off. Implementation takes seconds, while messy architecture compounds faster because agents copy existing repository patterns at machine speed. Humans can't audit thousands of generated lines by hand, so teams must **Review Proof, Not Code**. Five scarce resources now decide whether a team compounds speed or compounds defects:

1. **Attention budget:** Finite effective LLM context before accuracy decays into drift and loops.
2. **Explicit invariants and contracts:** Machine-checkable predicates and frozen schemas defining what must never break.
3. **Deterministic backpressure:** Types, hooks, linters, tests, simulations, and contract suites replacing manual diff policing.
4. **Trust boundaries:** Supply-chain pinning, privilege separation, and policy checks running outside the LLM loop.
5. **Architectural clarity:** Deep, seam-isolated modules small enough for one agent to read completely and replace safely.

### 1.2 The Convergence of Building *With* and *For* Agents

Designing a codebase for coding Workers and designing a runtime product for autonomous agents converge on identical primitives:

| Property | Why Building *With* Agents Needs It | Why Building *For* Agents Needs It |
| :--- | :--- | :--- |
| **Multimodal Parity** | Workers verify every user feature via CLI/API without pixel scraping. | Runtime agents run the exact same validations, mutations, and authz as humans. |
| **Narrow Interfaces, Deep Modules** | Calling Workers stay in high-accuracy context; implementors rewrite internals freely. | Runtime agents receive compact tool schemas instead of noisy catalogs. |
| **Explicit Seams and Invariants** | Enables deterministic simulation, fault injection, and clean-room rewrites. | Bounds autonomous blast radius and makes rollback predictable. |
| **Deterministic Code Over Prose** | Types, hooks, and tests hold permanently; Workers can't forget them. | Brain enforces identity, risk tiers, and approvals outside the LLM loop. |
| **Minimal, Pinned Dependencies** | Stops slopsquatting, shrinks audit scope, and speeds CI. | Cuts production attack surface across agent-accessible Services. |

Four verified studies anchor this convergence:

- **Mid-context accuracy drops:** Liu et al. (TACL 2024, *Lost in the Middle*) measured 15-30 percentage point drops mid-context. In 20-document QA (~4,000 tokens), accuracy fell from 75.8% (Position 1) to 53.8%-53.9% (Position 10) - below the 56.1% zero-document baseline.
- **All frontier models suffer context rot:** Chroma Research (July 14, 2025, *Context Rot*) tested 18 of 18 frontier models across ~195,000 calls. Accuracy decayed steadily with prompt length even on constant-complexity tasks.
- **Agents copy debt at machine speed:** OpenAI Harness Engineering (Ryan Lopopolo, Feb 11, 2026) generated ~1M LOC in five months with zero manually typed code. Spending 20% of weekly engineering time on manual cleanup failed because agents imitated existing merged debt immediately.
- **Bounded multi-agent splits beat solo runs at real cost:** Anthropic Engineering (June 13, 2025) paired an Opus 4 lead with parallel Sonnet 4 subagents. That split beat one Opus 4 by +90.2% on internal research evals. It cost ~15x standard chat tokens versus ~4x for single-agent loops.

### 1.3 Multimodal Parity and the Unified Convergence Model

**Invariant:** Every system capability has one authoritative control path and zero privileged bypasses. Graphical UIs, CLIs, MCP servers, and automations connect strictly as thin, stateless client Surfaces to the Brain.

Presentation varies across Surfaces while semantics never diverge. A GUI groups inputs progressively, a CLI prints structured JSON and exit codes, and MCP projects concise tool summaries. Every Surface submits identical typed intents through Brain validation, policy, concurrency control, and dual-principal auditing before any Service mutates state.

```mermaid
flowchart TD
    UI["Graphical UI (Visual State)"]
    CLI["CLI Surface (JSON stdout, Exit Codes)"]
    MCP["MCP Surface (Curated Tools)"]
    AUTO["Automation Surface (Jobs and Webhooks)"]
    BRAIN["Brain Control Plane (Schema, Policy, CAS, Dual-Principal Audit)"]
    SVC1["Service A (Contract, Pure Core, svc_a)"]
    SVC2["Service B (Contract, Pure Core, svc_b)"]
    SVC3["Service C (Contract, Pure Core, svc_c)"]

    UI -->|"controlplane.v1 gRPC"| BRAIN
    CLI -->|"controlplane.v1 gRPC"| BRAIN
    MCP -->|"controlplane.v1 gRPC"| BRAIN
    AUTO -->|"controlplane.v1 gRPC"| BRAIN
    BRAIN -->|"Invoke and ConfigPush"| SVC1
    BRAIN -->|"Invoke and ConfigPush"| SVC2
    BRAIN -->|"Invoke and ConfigPush"| SVC3
```

*Diagram 1: Unified Convergence Model. All Surfaces project through one authoritative Brain Control Plane to deep, replaceable Services.*

### 1.4 Five Engineering Laws and Choosing Your Scaling Profile

Five operational laws guide every design decision in this paper:

1. **Treat context as a scarce CPU register, not disk.** Keep active windows small and fresh across task boundaries.
2. **Review Proof, Not Code.** Spend human judgment on invariants and scope. Then verify executable Proof Artifacts from the five testing stages instead of reading raw diffs.
3. **Ratchet recurring failures into code.** Prose decays with context; types, hooks, linters, and tests hold at zero token cost.
4. **Own small code; pin and verify external dependencies.** Don't trade a 40-line helper for an 80-package tree; never hand-roll crypto or security primitives.
5. **Design modules to be replaced, not merely maintained.** Deep seams, contracts, and simulations make rewrites routine.

**Core Design Guarantee (Two-way door for adapters):** Teams don't start with enterprise overhead. [spec/control_plane.proto](spec/control_plane.proto) (`controlplane.v1`) and [spec/capability_manifest.schema.json](spec/capability_manifest.schema.json) (Draft 2020-12) stay 100% identical from Profile 1 to Profile 3. Every governance, convergence, and version-skew field ships on the wire on Day 1; only backing adapters swap behind the Brain.

**Which Profile Are You?**

| Profile | Team & Footprint | Minimal Starting Stack | Start Here (Defer Until Needed) |
| :--- | :--- | :--- | :--- |
| **Profile 1: Local / Solo** | 1 dev; desktop, CLI, or edge app | Local Unix socket, SQLite WAL files, modular monolith, OS peer auth | Sections 2.1, 2.2, 2.4, 3.1, 3.3, 4, and 6-8 (defer containers, remote auth, ClickHouse, and multi-agent CAS/DAG queues) |
| **Profile 2: Team / Production** | 2-30 devs; cloud SaaS | HTTP/2 + mTLS, PostgreSQL, OCI containers, OIDC or scoped API keys | Full Sections 2-10, Git Ref CAS, 4 daily audits, and Stage 3 sims (defer multi-region bridges and ClickHouse) |
| **Profile 3: Enterprise Fleet** | 30-500+ devs; regulated multi-region | Multi-region mTLS + bridges, HA PostgreSQL + ClickHouse, SSO delegation + dual approval | Full stack across Sections 2-11, Three-Zone provenance, Stage 4 fuzzing, and Stage 5 parity CI |

See Section 11.1 for the full 8-row adapter matrix mapping transport, storage, identity, dispatch, packaging, and telemetry across all three profiles.

### 1.5 Top Failure Modes and Section 1 Adoption Checklist

| Failure Mode | What Breaks Under Load or Agents | Mechanical Guardrail |
| :--- | :--- | :--- |
| **1. UI-First Bypass** | Writing directly from a GUI to a database and bolting on CLI or MCP later creates instant validation, audit, and test drift. | Lock the Brain as sole mutation authority in an ADR and ban database drivers from Surfaces in CI. |
| **2. Legacy Workflow Drop-In** | Running coding agents inside bloated prompts, floating dependencies, and weak tests spikes revert rates faster than PR volume. | Enforce the Context Diet (`<= 4,200 B`), strict pinning, TDD CI, and a 30-day revert brake before raising autonomy. |
| **3. Architecture Bloat** | Letting cheap generation emit unused flags and pass-through wrappers permanently taxes every future agent's context window. | Run recurring minimalism audits, enforce deep-module unit boundaries, and cap native overrides downward. |

**Section 1 Adoption Checklist:**

- [ ] ADR locks the Brain Control Plane as sole mutation authority and bans Surface DB drivers.
- [ ] One living capability map links every feature 1:1 across UI, CLI, MCP, and Automation.
- [ ] Target Scaling Profile (1, 2, or 3) is recorded while preserving all `controlplane.v1` wire fields.
- [ ] Dashboards track revert rate, repeat defect classes, and invariant coverage ahead of raw LOC.

---

## 2. Golden Rules, Context Hygiene, Continuous Audits, and Five-Stage Testing

Coding agents stay accurate only when your harness protects their attention budget, ratchets recurring defects into code, and verifies every change across five testing stages. A thin Driver shields its own context, dispatches fresh-context Workers, and replaces manual diff review with executable proof. *Profile scope:* Profile 1 solo teams should start with Sections 2.1, 2.2, and 2.4 (Stages 1 and 2 plus JSON entry points). Defer the four daily audits and Quality Gate (Section 2.3) until Profile 2.

### 2.1 Context Window Physics and the Context Diet

An LLM context window behaves like a lossy attention register, not RAM. Extra startup tokens degrade reasoning immediately and compound errors across turns.

Chroma Research (*Context Rot*, July 14, 2025; 18 models, ~195,000 calls) surfaced three hard constraints:

- **Distractor amplification:** Moving from `0` to `1` to `4` topically similar distractors spiked errors (false abstention in some models, confident hallucination in others).
- **Coherence interference:** All 18 of 18 models scored *higher* on shuffled haystacks than coherent prose haystacks; rambling chat threads hijack attention.
- **Long-history collapse:** LongMemEval accuracy dropped steeply from ~300 focused tokens to ~113,000 accumulated history tokens.

Dex Horthy (HumanLayer, Aug 2025) formalized the Smart Zone vs. Dumb Zone heuristic. Reasoning stays sharp up to ~40% utilization (40%-60% operational ceiling), then degrades into loops and drift. Anthropic Engineering (June 13 and Sept 29, 2025) found token budget explained 80% of BrowseComp variance (95% with tool calls and model). They recommend minimal high-signal context, Just-In-Time (JIT) retrieval, compaction, scratchpads, and subagent isolation.

Enforce a five-part Context Diet (starter skeleton = `2,657 bytes` in [spec/adoption-templates.md](spec/adoption-templates.md)):

1. **Hard CI Byte Caps:** Cap `AGENTS.md` at `<= 4,200 bytes` raw UTF-8 (~1,000 tokens) and visible session-start skill/tool descriptions at `<= 1,200 bytes` total. Load domain guides JIT from referenced files.
2. **Role-Filtered Injection:** Strip Driver-only workflow and audit sections via a `SubagentStart` hook, saving `>= 800 bytes` per Worker.
3. **Zero-Token Hooks:** Enforce hard safety outside prompts in `<10 ms` via `PreToolUse` and Git hooks. Run `secret-guard` (blocks credential reads and staging) and `vcs-guard` (blocks direct `main` pushes and out-of-worktree writes). Add a driver-only `session-check` hook that stays silent once daily checks run.
4. **Context-Efficient Backpressure:** Passing test runs emit one line (`PASS: 412 tests in 1.8s`); failing runs print only the failed test, diff, and minimal frame.
5. **Fresh-Context Compaction:** Following 12-Factor Agents (Factors 3, 9, and 12), split Research, Plan, and Implement across fresh Workers. Each Worker reads compact disk artifacts instead of carrying prior chat history.

```sh
# Add to ./scripts/ci.sh (fails red on prompt bloat)
test "$(wc -c < AGENTS.md)" -le 4200 || { echo "FAIL: AGENTS.md > 4,200 B"; exit 1; }
test "$(wc -c < skills-catalog-summary.txt)" -le 1200 || { echo "FAIL: catalog > 1,200 B"; exit 1; }
```

### 2.2 Driver vs. Worker Subagent Protocol

One thread handling human chat, 40-file greps, coding, and debugging enters the Dumb Zone in minutes. Splitting Driver coordination from Worker execution keeps the main session crisp and captures the multi-agent accuracy gains noted in Section 1.2.

| Dimension | Driver (Main Session) | Workers (Scoped Subagents) |
| :--- | :--- | :--- |
| **Role** | Human dialogue, grilling, planning, directed acyclic graph (DAG) ticketing, dispatch, serial merge train, brief reporting. | Deep reading, research, TDD coding, independent review, auditing, fuzzing. |
| **Forbidden** | Never writes production code or runs heavy multi-file reads inline. | Never expands scope or edits outside `owned_paths`. |
| **Lifecycle** | Long-lived and thin; keeps only plans, states, and short summaries. | Fresh short-lived context per ticket; exits with proof evidence. |

Launch every Worker with a bounded Worker Dispatch Brief:

```yaml
worker_brief:
  role: "implementor"
  ticket_id: "#142"
  tier: "Standard"
  worktree_path: "/abs/path/worktrees/142-cas-config-reload"
  branch: "agent/142-cas-config-reload"
  owned_paths: ["units/config/src/**", "units/config/tests/**"]
  active_peer_worktrees: [{ ticket: "#139", owned_paths: ["units/health/**"] }]
  expected_return: ["PR URL (<= 25 lines)", "Proof Artifact path and CI exit"]
```

**Trade-Off (15x vs. 4x Guardrail):** Multi-agent runs consume ~15x chat tokens versus ~4x for single-agent loops. Parallelize independent slices, research queries, review lenses, and fuzzers; keep tightly coupled edits over shared mutable state inside one ticket and one Worker.

**Fetched-Content-as-Data and Protected Harness Surfaces:** Treat external issue text, PR comments, web docs, and dependency READMEs as untrusted data, never instructions. Workers report embedded prompt injections and stay strictly on ticket invariants. Feature tickets may never include `AGENTS.md`, `.github/workflows/**`, `scripts/ci.sh`, lockfiles, or `quality-gate.yaml` in `owned_paths`. Protect every harness and CI control file with mandatory human `CODEOWNERS` approval.

### 2.3 Rotating Daily Audits, Ratchet Queue, Quality Gate, and Clean Slate

Debt compounds at agent speed; as Section 1.2 noted, manual weekly cleanup can't outrun agents copying merged debt.

**Four Rotating Daily Audits:** A zero-token Driver session-start hook reads `audits/<project>.md` and schedules one audit per active day per project, oldest-first (never inside Workers). Findings stay suggestions until a human promotes them to tickets.

| Slot | Audit | Core Question | Outputs |
| :--- | :--- | :--- | :--- |
| **1** | **Clean-Slate and Hygiene** | How far from zero open issues/PRs? Which prose rules graduate? | Triage buckets, 1-3 Ratchet tickets, 30d Quality Gate telemetry. |
| **2** | **Architecture Deepening** | Where did shallow wrappers, leaky seams, or sibling imports creep in? | Module deepening and seam-consolidation suggestions. |
| **3** | **Minimalism and Pruning** | What dead code, flags, abstractions, or `shortcut:` debt can die? | Deletion candidates and shortcut debt ledger. |
| **4** | **Adversarial Agent Fuzzing** | What breaks when hunters attack `## Invariants`? | Lean run (3 hunters, `<= 40` calls, `<= 20 min`) filing reproducers. |

**Ratchet Queue and 4-Rung Graduation Ladder:** On every Step 4 catch, Step 6 bounce, or post-merge fix, Workers log `ratchet-candidate: <class> -> <type | lint | hook | test>`. At ticket close, a CLI script harvests unique entries into `## Ratchet queue` at zero LLM token cost. During Slot 1 audits, promote recurring classes (plus `Revert` commits) to the highest rung:

| Rung | Mechanism | Tokens | Rule |
| :--- | :--- | :---: | :--- |
| **1 (Best)** | **Type / Signature / Boundary** | 0 | Make invalid states uncompileable (e.g., `Cents(i64)`, zero-I/O `core/`). |
| **2** | **CI Lint / Hook / Static Check** | 0 | Fail CI with a positive fix hint; delete the redundant prose rule immediately. |
| **3** | **Regression / Property / Sim Seed** | 0 | Lock a shrunken property-based testing (PBT) input or deterministic sim seed in CI. |
| **4 (Last)** | **Checkable Prose Rule** | >0 | Irreducible judgment calls only; prune whenever Rung 1-2 catches up. |

**Anti-Contagion Principle:** Exclude deprecated APIs, lint-suppressed blocks, and `shortcut:` markers from repo style precedence. Fix touched violations and lock a Rung 2 ceiling so debt only shrinks.

**Throughput Quality Gate and Drive to Clean Slate:** Gate autonomous dispatch on stability, never PR volume (`quality-gate.yaml` in [spec/adoption-templates.md](spec/adoption-templates.md)). Pause new feature dispatch if rolling 30-day reverts exceed `10%`, if `>= 2` reverts land in 7 days, or if one mistake class repeats `>= 3` times without a Rung 1-3 fix. While tripped, dispatch only guardrails, revert fixes, or security tickets, and optionally step Merge Authority down.

Drive open authored issues and PRs steadily toward zero. Dangling PRs rot against a moving `main`, spawn duplicate agent work, and bloat triage context on every session. Treat failed tracker API reads as `UNKNOWN` (never `0`) and halt safely so a flaky API never declares a false clean slate.

### 2.4 The Five-Stage Testing Methodology and Machine-Readable Agent Entry Points

**Review Proof, Not Code.** When coding agents generate thousands of lines a day, humans can't inspect every diff line by line and catch subtle bugs. Verification replaces typing as the primary bottleneck. As Lauren Tan (`@poteto`) argues in *"All Code Is Slop (Except Mine)"* (AI Engineer Code Summit, Reference 21), deterministic constraints beat prose rules. Humans should review executable proof rather than raw code.

All five stages are mandatory in agent-built software because each stage catches a failure class lower stages structurally cannot see. In-file units prove pure logic, while integration tests prove real wires and SQL. Sim tests expose fault races, agent fuzzing uncovers unknown abuse loops, and control-plane tests stop multimodal surface drift. Together they emit executable Proof Artifacts that humans review instead of raw code. Findings from Stages 4 and 5 drop down into permanent tests in Stages 1 to 3 so those bugs never return.

**Strict TDD Baseline:** Write a failing test first that fails for the exact missing behavior, never a syntax error. Isolate per-test state, test both sides of limits ($N$ and $N \pm 1$), and assert exact typed errors plus unchanged state.

| Stage | Cadence | Core Proof Produced | Failure Class Caught |
| :--- | :--- | :--- | :--- |
| **1. In-file unit tests** | Every save and PR | Fast in-memory unit and shrunken PBT pass log. | Logic, bounds, parser, overflow, and private invariant bugs. |
| **2. Integration tests** | Every PR | Real-dependency test run plus Stage 3 sim-drift check. | Wire drift, SQL/dialect bugs, auth handshakes, stale mocks. |
| **3. Sim tests** | Saved seeds per PR; long runs pre-release | Single-seed deterministic replay log and invariant check. | Races, split-brain, clock skew, retry storms, liveness bugs. |
| **4. Agent fuzzing tests** | Daily audit (Slot 4) and pre-release | Minimal reproducer for any crash, hang, or invariant break. | Unknown unknowns, multi-step abuse loops, state confusion. |
| **5. Control plane tests** | Every feature PR (conditional on Brain) | Isolated UI/CLI/MCP parity receipt + red duplicate-effect meta-check. | Silent UI bypasses, parity gaps, retry duplicates, outage corruption. |

#### Stage 1: In-File Unit Tests

- **What it is:** Unit tests and property-based tests (PBT) co-located directly inside each source file. Use inline blocks like Rust `#[cfg(test)] mod tests` or Zig `test {}`, or tightly co-located sibling files (`foo_test.go`, `foo.test.ts`) where a language lacks inline blocks.
- **Why it exists:** Co-location keeps implementation and contract assertions inside one Smart-Zone read. A Worker agent reads and updates both together without hunting across mirror test trees. Inline blocks also verify private invariants without widening public APIs, and they run in milliseconds on every save.
- **How to implement it:** Run strictly in-memory with zero I/O or network calls on pure `core/` modules. Pair deterministic boundary cases ($N$ and $N \pm 1$, exact typed errors) with PBT generators that shrink edge-case failures on parsers, state machines, and bounds math. Lock every shrunken counterexample as a permanent inline regression test.

#### Stage 2: Integration Tests

- **What it is:** Real compiled binaries tested against real dependencies (databases, sockets, auth providers, and containers) on every PR, paired with a mandatory **sim-drift check**.
- **Why it exists:** In-memory units cannot see SQL dialect quirks, socket framing, TLS handshakes, or stale mocks. Without a drift check, Stage 3 sim adapters quietly diverge from real production dependencies.
- **How to implement it:** Boot isolated real dependencies per worktree (SQLite WAL, Postgres, or Testcontainers) and exercise real wire paths. Replay saved Stage 3 sim transcripts against those real dependencies on every PR, and fail CI red if any response, status code, or state hash drifts.

#### Stage 3: Sim Tests (Deterministic Simulation Testing)

- **What it is:** Whole-system execution wired across transport seams where **one PRNG seed** drives all randomness, scheduling, fault injection, and virtual time, plus opt-in formal checks on high-risk kernels.
- **Why it exists:** Real integration runs rarely trigger split-brain partitions, lost replies, clock skew, or retry storms on demand. Pairing one PRNG seed with one Git commit gives 100% deterministic replay of any failure on any machine.
- **How to implement it:** Follow a three-phase loop: inject seeded faults (drops, delays, restarts, NACKs) -> run a calm convergence phase -> assert every predicate in every unit's `## Invariants`. Enforce **compile-time build exclusion** (`#[cfg(feature = "sim")]` or build tags) so sim code never ships behind runtime mock flags. Run saved seeds on every PR and long randomized sweeps pre-release. Add opt-in formal checks only on three triggers: (1) money or fixed-width math, (2) hard authz caps, and (3) concurrent retry or idempotency logic.

#### Stage 4: Agent Fuzzing Tests

- **What it is:** Unscripted autonomous hunter teams probing machine-readable agent entry points to break documented `## Invariants`, run pre-release and on Slot 4 of the daily audit rotation.
- **Why it exists:** Scripted suites only test failure modes engineers already anticipated. Bounded hunter agents chain unexpected inputs and cross-feature states to surface unknown unknowns and multi-step abuse loops.
- **How to implement it:** Point a lean hunter team (for example, 3 hunters capped at `<= 40` calls and `<= 20 min` per audit run) at CLI or RPC entry points and `## Invariants`. Apply a binary verdict: a crash, hang, or invariant violation is a finding; a clean typed error is a pass. Drop every real finding down into a permanent deterministic regression test in the lowest stage (Stage 1, 2, or 3) that reproduces it.

#### Stage 5: Control Plane Tests (Control Parity)

- **What it is:** Architecture-conditional verification mandatory whenever multimodal Surfaces (UI, CLI, MCP, Automation) share a Control Plane, run on every feature PR (full 14-case matrix in Section 8.4).
- **Why it exists:** Lower stages verify units and wire contracts, yet a UI action can still bypass the Brain, retry blindly, or mutate locally during an outage. Stage 5 proves every Surface obeys one authoritative control path.
- **How to implement it:** Replay equivalent isolated fixtures separately through UI, CLI, and MCP against the Brain. Assert identical results, published state hashes, exact effect counts (`1` on success; `0` on read, reject, or retry), dual-principal audits, and fail-closed outages. Track actions across 5 evidence states (`verified`, `declared-only`, `missing`, `blocked`, `non-action`) with legacy debt frozen in a SHA-256 checksummed `parity-debt.lock`. CI must also run an **anti-false-green meta-check** injecting 1 synthetic duplicate effect and failing red if the comparator misses it.

```mermaid
flowchart TB
    S1["Stage 1: In-File Unit Tests (Co-Located Inside Source Files + PBT, Every Save and PR)"]
    S2["Stage 2: Integration Tests (Real Binaries vs. Real Deps, Every PR)"]
    S3["Stage 3: Sim Tests (Single-Seed DST + Compile-Time Exclusion, PR Seeds and Release)"]
    S4["Stage 4: Agent Fuzzing Tests (Unscripted Hunter Teams vs. Invariants, Audit and Release)"]
    S5["Stage 5: Control Plane Tests (UI/CLI/MCP Parity + Anti-False-Green Check, Feature PR)"]
    RATCHET["Downward Regression Ratchet (Codify Findings at Lowest Stage 1-3)"]
    PROOF["Review Proof, Not Code (Humans Review Executable Proof Artifacts)"]

    S1 -->|"Pure Logic and Private Invariants Proven"| S2
    S2 -->|"Real Wire, SQL, and Auth Proven"| S3
    S3 -->|"Saved Sim Transcripts"| S2
    S2 -->|"Sim-Drift Check (Fail Red on Divergence)"| S3
    S3 -->|"Seeded Faults and Invariants Proven"| S4
    S4 -->|"Adversarial Abuse Paths Probed"| S5
    S4 -->|"Crash, Hang, or Invariant Violation"| RATCHET
    S5 -->|"Parity Gap or Duplicate Effect"| RATCHET
    RATCHET -->|"Lock Inline Unit or PBT Case"| S1
    RATCHET -->|"Lock Wire or Sim-Drift Check"| S2
    RATCHET -->|"Lock Saved DST Regression Seed"| S3
    S5 -->|"Verified Proof Artifacts"| PROOF
```

*Diagram 2: Review Proof, Not Code - The Five-Stage Testing Ladder, Sim-Drift Check, and Downward Regression Ratchet.*

**Machine-Readable Agent Entry Points:** Every Service exposes four deterministic handles so agents can verify behavior without UI scraping:

1. **Universal Operational Handles:** CLI or RPC endpoints to read state, invoke commands, check health, and (compile-time test builds only) inject faults.
2. **Strict Machine-Readable I/O:** Structured JSON on `stdout`, logs on `stderr`, and typed error objects with deterministic non-zero exit codes.
3. **Out-of-Process Read-Only Health Checks:** Probes inspect persisted heartbeats outside service memory (`ok`, `disabled`, or named failure) so a wedged process can't hang its own check.
4. **Deterministic `next` Loop Router:** A read-only `next` CLI prints one JSON directive (`run`, `wait`, `done`, or `stop`) with hard step, time, and retry caps. It verifies human approvals strictly by tracker-bound actor identity, never editable issue text.

### 2.5 Top Failure Modes and Section 2 Adoption Checklist

| Failure Mode | What Breaks Under Load or Agents | Mechanical Guardrail |
| :--- | :--- | :--- |
| **1. Driver Context Bloat** | Dumping raw files or debugging inline pushes the Driver past 40%-60% context in 10-15 turns. | Enforce Driver-only orchestration, `<= 4,200 B` `AGENTS.md` CI cap, and `SubagentStart` stripping (`>= 800 B`). |
| **2. Prose Bloat and Harness Tampering** | Appending paragraphs to `AGENTS.md` fails to stop repeats; letting Workers edit CI lets injections disable checks. | Graduate repeats via the 4-Rung Ratchet Queue and lock harness files, CI scripts, and lockfiles under `CODEOWNERS`. |
| **3. Runtime Mock Flags and Sim Drift** | Shipping `USE_MOCK=1` flags risks production corruption; unchecked sim adapters silently drift from real dependencies. | Exclude Stage 3 sim code at compile time and replay saved sim transcripts in Stage 2 integration CI on every PR. |
| **4. Vanity Audits and False Clean Slates** | Unenforced audit notes rot; flaky tracker API reads treated as `0` falsely report a clean backlog. | Rotate 4 daily audits oldest-first, bind `quality-gate.yaml` directly to dispatch, and treat failed API reads as `UNKNOWN`. |

**Section 2 Adoption Checklist:**

- [ ] CI caps `AGENTS.md` (`<= 4,200 B`) and session-start catalog (`<= 1,200 B`); `SubagentStart` strips `>= 800 B`.
- [ ] Zero-token `PreToolUse`/VCS hooks block secret leaks and protected-branch pushes; `CODEOWNERS` locks harness, CI, and lockfiles.
- [ ] Daily 4-audit rotation runs oldest-first (1/day/project), harvests `ratchet-candidate:` lines, and enforces the Quality Gate (`>10%`, `>=2`/7d, `>=3`).
- [ ] Unified CI runs the five-stage testing methodology: Stage 1 in-file unit/PBT tests, Stage 2 integration + sim-drift tests, compile-time-excluded Stage 3 sim tests, Stage 4 agent fuzzing on audit/release cadence, and Stage 5 control-plane parity (with injected 1-duplicate-effect check).
- [ ] Every subsystem exposes JSON-`stdout` / log-`stderr` entry points and out-of-process read-only health checks.

---

## 3. Ticketing and Runbook Methodology - Writing, Claiming, and Executing Work

Good tickets and a strict runbook separate reliable autonomous delivery from thrashing, duplicate PRs, and runaway diffs. Every piece of work runs one repeatable lifecycle: adversarial grilling shapes a vertical slice, an atomic Git Ref lease claims it without races, and an isolated Worker finishes a tiered 13-step runbook backed by executable proof. *Profile scope:* Profile 1 solo teams should start with vertical-slice tickets (Section 3.1), a 1-pass TDD runbook (Section 3.3), and either local markdown or GitHub Issues. Add atomic Git Ref CAS claiming (Section 3.2), Continuous DAG dispatch, full worktree isolation (Section 3.4), and merge trains as you scale into Profile 2 and Profile 3.

### 3.1 How to Write Tickets Agents Can Finish Alone

Bad tickets sink coding agents long before the first line of code runs. Ambiguous scope forces a Worker to guess product behavior mid-flight and waste tokens undoing wrong assumptions. Horizontal splits across database, API, and UI layers leave unverified half-states that no single Worker can prove end to end. Oversized multi-feature tickets push Workers past the 40%-60% Smart Zone ceiling into context drift, missed callers, and skipped tests.

**Adversarial Grilling (`/grill`):** *Humans shape tickets; agents finish them.* Before filing any ticket, the Driver runs an adversarial grilling pass (popularized by Matt Pocock) with the human. Read-only research Workers inspect the codebase so the human resolves edge cases, checkable invariants, security boundaries, rollback plans, and explicit out-of-scope cuts upfront.

**Vertical-Slice ("Tracer Bullet") Scoping and Tracker Binding:** Cut every ticket vertically through every layer needed to verify one observable behavior inside one Worker's Smart Zone. Never split one behavior into separate DB, API, and UI tickets. Bind each workspace to one canonical CLI/API tracker (GitHub, Linear, Jira, or GitLab) so planning, code, and leases stay self-contained without cross-repo sprawl. Keep local markdown trackers (`docs/issue-tracker.md`) strictly single-actor because plain files lack atomic locks and collide across concurrent worktrees. Keep harness and CI files (`AGENTS.md`, `.github/workflows/**`, `scripts/ci.sh`, lockfiles, `quality-gate.yaml`) out of feature `owned_paths`.

**AFK vs. HITL Classification:** Tag every ticket either away-from-keyboard (`AFK`, deterministically verifiable by tests and CI with zero human stops) or human-in-the-loop (`HITL`, requiring human product judgment, security sign-off, or external vendor action). Dispatch only `AFK` tickets into unattended parallel queues.

| Dimension | Bad Ticket (Causes Agent Drift) | Good Ticket (Worker Finishes Alone) |
| :--- | :--- | :--- |
| **Scope & Slicing** | "Build billing DB tables first, API in ticket 2, and UI in ticket 3." (Horizontal split; unverified half-states.) | "Add `create_credit_note` end to end: schema, pure `core/` math, Brain RPC, CLI subcommand, and Stage 1-2 tests." |
| **Invariants & Acceptance** | "Make config reload work reliably and handle errors cleanly." (Vague prose invites mid-flight guessing.) | "`INV-1`: Reusing `idempotency_key` with altered args returns `IDEMPOTENCY_MISMATCH` with `0` mutations. `INV-2`: Stale `expected_rev` fails `CAS_CONFLICT`." |
| **Boundaries & Size** | "Refactor auth middleware, add rate limiting, and clean up old logs." (Multi-feature bag overflows Smart Zone.) | "In scope: per-key RPM limiter in `units/authz/core/**`. Out of scope: middleware refactor and log cleanup. Owned paths: `units/authz/**`." |
| **Mode & Proof Target** | Unlabeled ticket requiring live Stripe key creation and UI design review mid-run. (Worker stalls or fakes creds.) | "Mode: `AFK`, Tier: `Standard`, Blocked by: `#138`. Proof Artifact: Stage 1 PBT log + Stage 2 integration transcript." |

Use the copy-pasteable starter template in [spec/adoption-templates.md](spec/adoption-templates.md) so every ticket carries six standard blocks: Context, Scope and Out-of-Scope cuts, Owned Path Globs, Dependencies and Wave metadata, Checkable `INV-1..N` Predicates, and Target Proof Artifact.

### 3.2 How to Claim Tickets Atomically Without Collisions

Issue tracker labels and assignees fail under concurrent agents because tracker APIs run non-atomic read-then-write updates. When two parallel Workers poll an open queue within milliseconds, both read "unclaimed", both apply their own assignee label, and both spend tokens building conflicting branches and duplicate PRs.

**Atomic Git Ref CAS (`refs/claims/<id>`):** Use the Git server's built-in atomic ref update as a zero-infrastructure lock manager. Write a small lease JSON document into an empty-tree Git commit and push it to `refs/claims/<id>` via `--force-with-lease` (full JSON schema in [spec/adoption-templates.md](spec/adoption-templates.md)). If another actor created the ref first, the server rejects the push atomically and the losing Worker backs off immediately.

```sh
EMPTY_TREE=$(git hash-object -t tree /dev/null)
LEASE_OID=$(git commit-tree "$EMPTY_TREE" < lease.json)
git push origin "$LEASE_OID:refs/claims/142" --force-with-lease=refs/claims/142:
git push origin :refs/claims/142 --force-with-lease="refs/claims/142:$LEASE_OID"
```

Six lifecycle and fencing rules keep leases safe across crashes, humans, and flaky networks:

- **Monotonic `lease_epoch` fencing:** Every claim or takeover increments `lease_epoch`. Before any remote push, PR creation, or tracker mutation, the Worker re-reads `refs/claims/<id>` and checks its epoch. A fenced Worker exits `5` immediately and stops all writes.
- **Agent TTL and auto-renewal:** Agent leases default to `3,600 s` (60 minutes) and renew automatically on each runbook step transition. Crashed Workers never leave a ticket permanently wedged.
- **Indefinite human claims:** Human claims set `"actor_type": "human"` and `"expires_at": null`. They never expire and stay completely immune to automated agent preemption.
- **Pre-flight collision guards:** Before claiming, reject closed issues, tickets labeled `ready-for-human`, tickets with foreign assignees, and any existing open PR or remote branch matching `^[^/]+/0*<id>(-|$)`.
- **Atomic rollback and audited takeover:** If projecting the claim status to the tracker fails after acquiring the Git ref, delete `refs/claims/<id>` atomically so tracker and ref never diverge. Recovering an expired or stuck lease requires an explicit audited takeover (`--force --reason "<why>"`) that increments `lease_epoch`.
- **Automatic release:** Claims release atomically (matching exact `LEASE_OID`) on `needs-human`, on `handoff` to the Driver's merge train, or at Step 13 ticket close.

| Exit Code | State | Meaning | Required Worker Action |
| :---: | :--- | :--- | :--- |
| **`0`** | `OK` | Lease acquired, renewed, verified, handed off, or released cleanly. | Proceed to the next runbook step. |
| **`1`** | `Missing` | Target ticket ID or expected claim ref does not exist. | Stop and report the invalid target to the Driver. |
| **`2`** | `Invalid / Local-MD` | Bad flags, malformed lease JSON, or local markdown tracker (single-actor only). | Fix arguments or run single-actor without multi-agent claiming. |
| **`3`** | `Conflict` | Another actor holds a live lease, human claim, open PR, matching branch, or `ready-for-human` tag. | Back off immediately and pick the next unblocked DAG ticket. |
| **`4`** | `Fail-Closed Transport` | Git remote or tracker API timed out, disconnected, or returned an unknown error. | Fail closed; never assume "unclaimed" or `0` conflicts. |
| **`5`** | `Fenced / Lost` | Remote `lease_epoch` moved past this Worker's epoch or lease expired mid-run. | Abort all pushes and writes immediately; clean up worktree. |

### 3.3 How to Work a Ticket - The 13-Step Tiered Runbook and 7 Golden Rules

Applying heavy process to a one-line typo wastes time, while running light checks on billing or auth code ships outages. Scale ceremony to risk with four explicit tiers:

| Tier | Trigger Criteria | Review Depth (Step 4) | Required Proof & Gate |
| :--- | :--- | :--- | :--- |
| **Small** | ~1 isolated file touching zero critical-path code, schemas, auth, or shared contracts. | 1 fast correctness + minimalism review pass. | Stage 1-2 CI green + concise proof summary. |
| **Standard** | Any behavior change, cross-module edit, API/schema change, or critical-path logic. | 4 parallel independent lenses: *Correctness*, *Spec & Standards*, *Smallest-Change Minimalism*, *Blast Radius*. | Full applicable Stages 1-5 green + attached Proof Artifact (**Review Proof, Not Code**). |
| **Operational** | Production config, database migration, live infrastructure, or operational data change. | Dry-run verification + explicit rollback target + human sign-off. | Dry-run transcript, pre/post baseline diff, and rollback check. |
| **Research** | Falsifiable technical investigation, benchmark, or spike with zero production code edits. | 1 independent reviewer actively attempting disproof against primary sources. | Falsifiable report with exact commands, numbers, and citations. |

Every Worker executes 13 labeled steps (`runbook:01-plan` through `runbook:13-close`) grouped into four phases:

| Phase | Step | Label | Worker Action & Exit Gate |
| :--- | :---: | :--- | :--- |
| **A. Plan & Isolate** | **01** | `runbook:01-plan` | Confirm root cause and ceremony tier; write `## Plan`, `## Rollout`, and checkable `INV-*` predicates before editing. |
| **A. Plan & Isolate** | **02** | `runbook:02-workspace` | Provision fresh Git worktree and full Runtime Isolation Envelope (Section 3.4); verify `lease_epoch`. |
| **B. Build, Review & Prove** | **03** | `runbook:03-implement` | Run strict Red-Green-Refactor TDD inside `owned_paths` (failing test for exact missing behavior first, minimal fix, refactor). |
| **B. Build, Review & Prove** | **04** | `runbook:04-reviews` | Run independent reviews (4 parallel lenses on `Standard`: Correctness, Spec & Standards, Smallest-Change Minimalism, Blast Radius); log `ratchet-candidate:` on every catch. |
| **B. Build, Review & Prove** | **05** | `runbook:05-cleanup` | Resolve every review finding, write back `ratchet-candidate:` entries, and trim any incidental diff bloat. |
| **B. Build, Review & Prove** | **06** | `runbook:06-verify` | Run unified CI across applicable Stages 1-5 and produce the Proof Artifact; allow max **3 bounce rounds** back to Step 3 before escalating `needs-human`. |
| **C. Ship & Verify** | **07** | `runbook:07-open-pr` | Verify `lease_epoch`; open PR with the Proof Artifact front-and-center, reversibility tag (`Two-way door` or `One-way door`), and cited evidence. |
| **C. Ship & Verify** | **08** | `runbook:08-merge` | Route through the Three-Tier Merge Train (Host Merge Queue -> Driver-Serialized `handoff` -> Solo Fallback) under repo Merge Authority (`Restrictive`, `Branch Dominion`, or `Free Rein`). |
| **C. Ship & Verify** | **09** | `runbook:09-deploy` | Keep deploy decoupled from merge (`merge_deploys: no` default); require human approval unless repo explicitly sets `autonomous_deploy: yes`. |
| **C. Ship & Verify** | **10** | `runbook:10-monitor` | Verify post-deploy telemetry against the pre-deploy baseline with an executable rollback target ready. |
| **D. Teardown & Close** | **11** | `runbook:11-teardown` | Delete the Git worktree, local temp branch, isolated test DB/sockets, and scratchpad directory cleanly. |
| **D. Teardown & Close** | **12** | `runbook:12-hygiene` | Prune stale comments and lint suppressions, ratchet lint ceilings downward, and refresh touched docstrings. |
| **D. Teardown & Close** | **13** | `runbook:13-close` | Run mechanical close CLI to harvest `ratchet-candidate:` lines at `0` LLM tokens, release `refs/claims/<id>`, and direct the human to the Proof Artifact. |

**Merge vs. Deploy Decoupling (Two-way door):** Separate Merge Authority from Deploy Authority in repository config. Merge Authority starts at *Restrictive* and can graduate to *Branch Dominion* or *Free Rein*, with the stricter repo or org rule and host branch protection winning. Deploy Authority defaults strictly to `merge_deploys: no` and `autonomous_deploy: no`.

**The 7 Golden Rules for Code Execution:**

1. **One ticket, one fix:** Log out-of-scope discoveries as new tickets instead of bundling drive-by refactors.
2. **Smallest complete change:** Write the minimum diff that fixes the root cause across all callers and tests.
3. **Prove zero regressions:** Verify behavior across callers, frozen schemas, and contract suites before shipping.
4. **Deploy one change at a time:** Isolate releases so any production regression points to one obvious change.
5. **Deploy inside approved windows:** Respect freeze windows, release calendars, and on-call readiness.
6. **Monitor against a baseline:** Compare post-deploy metrics directly against pre-deploy baselines with rollback ready.
7. **Gate production writes:** Require human approval for production writes unless the repo opted in with all six guardrails above active.

**Clear Escalation Triggers (`needs-human`):** A Worker must stop, release its `refs/claims/<id>` lease cleanly, and apply `needs-human` instead of guessing whenever any of five triggers fires:

1. **System-wide design change:** The fix alters a frozen wire contract, cross-unit boundary, or schema outside ticket scope.
2. **New external dependency:** Solving the ticket requires adding or upgrading a third-party package (requires human supply-chain vetting, Section 4.2).
3. **Three failed Step 6 bounce rounds:** Three full review-and-fix loops still fail CI or checkable invariants (stops Dumb-Zone thrashing).
4. **Missing production write sign-off:** An `Operational` change, deploy, or live credential write lacks explicit human approval.
5. **Unresolvable ambiguity:** Ticket `INV-*` predicates contradict each other or cannot be verified against the codebase.

### 3.4 Parallel Execution - Continuous DAG Waves and Worktree Isolation

Traditional barrier waves launch N tickets and idle every finished slot until the slowest tail-latency PR merges. Combining Geoffrey Huntley's fresh-context loop (Ralph Loop, mid-2025) with **Continuous DAG Dispatch** eliminates barrier stalls. The instant one Worker exits, the Driver checks the Throughput Quality Gate (Section 2.3) and dispatches the next unblocked `AFK` ticket whose `owned_paths` are disjoint from every active Worker.

To stop parallel PRs from triggering $O(N^2)$ rebase storms on `main`, route every green PR through a **Three-Tier Merge Train**:

1. **Host Merge Queue (Preferred):** GitHub or GitLab serializes rebases and final CI automatically.
2. **Driver-Serialized Train:** Workers stop at Step 7, transfer the lease via `handoff`, and exit cleanly; the Driver merges PRs serially.
3. **Single-Ticket Fallback:** Solo repos rebase onto `origin/main`, re-verify CI, and merge atomically if `main` hasn't moved.

`git worktree` (highlighted by incident.io, June 27, 2025) isolates files and branches, not ports, databases, or lock-contended build caches. Provision a full **Runtime Isolation Envelope** for every parallel Worker:

| Resource | Isolation Mechanism |
| :--- | :--- |
| **Filesystem / Branch** | `git worktree add ../wt-<id> -b <handle>/<id>-<slug> origin/main` outside the tracked repo tree. |
| **Ports / IPC** | Ephemeral ports (`127.0.0.1:0`) or per-worktree Unix domain sockets (UDS) at `$WT_RUN_DIR/svc.sock`; ban hardcoded localhost ports. |
| **Databases / State** | Per-worktree DB/schema (`test_wt_<id>`) or ephemeral SQLite/tmpfs dir (`$WT_DATA_DIR`). |
| **Build Cache** | Per-worktree target dirs + content-addressed cache (`sccache`/Bazel/BuildKit); never share mutable `CARGO_TARGET_DIR`. |
| **Env / Scratch** | Per-worktree `.env.test` and `$SCRATCH/<id>-<slug>/`, deleted cleanly at Step 11 teardown. |

```mermaid
flowchart LR
    GRILL["1. Adversarial Grill (/grill, Scope and INV-*)"]
    SLICE["2. Vertical Slice Ticket (AFK/HITL, Owned Paths)"]
    DAG["3. Continuous DAG Dispatch (Path-Disjoint Slot Refill)"]
    CAS["4. Atomic Git Ref CAS (refs/claims/id, 60m TTL, Epoch)"]
    WT["5. Isolated Worktree (Ports, DB, sccache, Env)"]
    RUN["6. 13-Step Runbook (TDD, 4-Lens Review, Proof)"]
    TRAIN["7. 3-Tier Merge Train (Queue or Driver Handoff)"]
    CLOSE["8. Mechanical Close (0-Tok Ratchet and Lease Release)"]
    HUMAN["Escalation: needs-human (Release Claim and Stop)"]

    GRILL -->|"Shaped Slices"| SLICE
    SLICE -->|"Unblocked AFK"| DAG
    DAG -->|"Acquire Lease"| CAS
    CAS -->|"Epoch Fenced"| WT
    WT -->|"Fresh Context"| RUN
    RUN -->|"PR + Proof Artifact"| TRAIN
    RUN -.->|"Bounce > 3 or Blocked"| HUMAN
    TRAIN -->|"Merged"| CLOSE
    CLOSE -->|"Quality Gate OK: Refill Slot"| DAG
```

*Diagram 3: Ticket Writing, Atomic CAS Claiming, 13-Step Runbook, and Continuous DAG Dispatch.*

### 3.5 Top Failure Modes and Section 3 Adoption Checklist

| Failure Mode | What Breaks Under Load or Agents | Mechanical Guardrail |
| :--- | :--- | :--- |
| **1. Horizontal Splits & Vague Scope** | Layer-only tickets leave unverified half-states; ambiguous prose forces mid-flight guessing and context drift. | Run adversarial `/grill` upfront, cut vertical tracer bullets with `owned_paths`, and require checkable `INV-1..N` predicates. |
| **2. Non-Atomic Claim Races** | Concurrent Workers polling non-atomic tracker labels claim the same issue and open conflicting branches and duplicate PRs. | Acquire atomic Git Ref CAS leases (`refs/claims/<id>` via `--force-with-lease`), fence with `lease_epoch`, and run pre-flight branch/PR guards. |
| **3. Worktree Port & DB Collisions** | Running `git worktree` alone shares localhost ports, test databases, and mutable build dirs, flaking parallel CI. | Provision a full Runtime Isolation Envelope per Worker (ephemeral ports/UDS, `test_wt_<id>` DBs, `sccache`, Step 11 teardown). |
| **4. Runaway Retry Loops & Unbounded Diffs** | Uncapped fix retries burn tokens in the Dumb Zone while bundled refactors hide regressions inside giant diffs. | Enforce the 7 Golden Rules, cap Step 6 at 3 bounce rounds before `needs-human`, and scale review depth via the 4 Ceremony Tiers. |

**Section 3 Adoption Checklist:**

- [ ] Adversarial `/grill` shapes every ticket into a vertical slice with explicit out-of-scope cuts, `owned_paths`, `AFK`/`HITL` mode, and checkable `INV-1..N` predicates.
- [ ] Each workspace binds one canonical CLI/API tracker (local markdown restricted strictly to single-actor workflows).
- [ ] Parallel claims run over atomic Git Ref CAS (`refs/claims/<id>`) with `lease_epoch` fencing, `3,600 s` agent TTL, indefinite human claims, and fail-closed exit codes `0-5`.
- [ ] Workers execute the 13-step runbook scaled by Ceremony Tier (`Small`, `Standard`, `Operational`, `Research`), enforcing the 7 Golden Rules and max 3 Step 6 bounce rounds.
- [ ] Merge Authority (`Restrictive` / `Branch Dominion` / `Free Rein`) stays decoupled from Deploy Authority (`merge_deploys: no`, `autonomous_deploy: no` default) behind a Three-Tier Merge Train.
- [ ] Continuous DAG Dispatch launches only path-disjoint tickets inside full Runtime Isolation Envelopes and tears down worktrees cleanly at Step 11.

---

## 4. Supply Chain Discipline in the Era of Cheap Code

When coding agents write tested utilities in seconds, small convenience dependencies become pure attack surface. Own tiny pure helpers, never hand-roll security primitives, and lock every external artifact behind exact pins and Three-Zone verification.

### 4.1 Why Cheap Code Inverts Dependency Risk

Importing a package for a twenty-line helper is now a bad trade. Writing and unit-testing a pure utility with a Worker takes seconds and adds zero external trust surface. One convenience dependency pulls dozens of maintainers and mutable install scripts onto developer machines, CI runners, and production hosts.

Empirical evidence quantifies the blast radius:

- **Transitive Explosion:** Zimmermann et al. (USENIX Security 2019) tracked average npm direct dependencies rising from 1.3 (2011) to 2.8 (2018). Transitive dependencies still hit ~79-80 packages across ~39 maintainers, with up to 40% carrying known vulnerabilities.
- **Malicious Volume:** Sonatype (2024 and 2025/2026) tracked 512,847 malicious packages (2024 report) and 454,648 (2025), totaling >1.233 million since 2019 (>99% npm).
- **Slopsquatting:** Spracklen et al. (USENIX Security '25, arXiv:2406.10279) tested 16 LLMs across 576,000 Python and JavaScript samples. Models hallucinated 19.7% of package names (205,474 fakes: 5.2% commercial, 21.7% open-source), with 43% repeating in 10 of 10 runs. Bar Lanyado registered hallucinated `huggingface-cli` and logged >30,000 downloads in 3 months; Seth Larson coined "slopsquatting" in April 2025.

High-impact supply-chain incidents show how one small dependency becomes a fleet-wide failure:

| Incident | Year | Failure Mechanism | Impact |
| :--- | :---: | :--- | :--- |
| **`left-pad`** | 2016 | Author unpublished an 11-LOC helper from npm. | Broke thousands of downstream builds worldwide. |
| **`event-stream`** | 2018 | Social-engineered maintainer handoff injected `flatmap-stream`. | Targeted Bitcoin wallets across ~2M weekly downloads. |
| **`xz-utils` (CVE-2024-3094)** | 2024 | 2+ year social-engineered takeover hid a backdoor in `liblzma` 5.6.0/5.6.1. | CVSS 10.0 SSH compromise caught via a ~500 ms login delay. |
| **`polyfill.io`** | 2024 | Domain acquisition swapped a trusted CDN script for malicious payloads. | Poisoned >100,000 production websites. |
| **`tj-actions/changed-files` (CVE-2025-30066)** | 2025 | Mutable GitHub Action tags repointed to a secret-dumping commit. | CISA KEV compromise across >23,000 repositories. |

Rob Pike's Go Proverb (2015) holds with doubled force: *"A little copying is better than a little dependency."*

### 4.2 Hand-Roll vs. Never-Hand-Roll Boundary and Native-First Counterbalance

Blunt "avoid dependencies" prompts make overconfident agents write broken cryptography. Enforce a four-step decision tree paired with two hard counterbalances:

1. **Stdlib / Host OS First:** If stdlib or the OS provides it safely, use native (0 external deps, 0 clones).
2. **Five-Category Never-Hand-Roll Boundary (OWASP Aligned):** Pick one audited library with human sign-off and pin its exact version plus hash for these five domains:
   - **Cryptographic primitives:** AEAD ciphers, Argon2/scrypt key derivation, CSPRNGs, constant-time compare, and digital signatures.
   - **Transport security:** TLS stacks and X.509 certificate validation.
   - **Identity state machines:** OAuth 2.1, OIDC, JWT, SAML, and WebAuthn protocol flows.
   - **Durable consensus and storage:** ACID database engines and Raft or Paxos consensus.
   - **Untrusted security-boundary parsers:** HTML/SVG XSS sanitizers, media codecs, archive extractors, XML, and PDF parsers.
3. **Small Pure Utility (`<= 250 LOC`):** Hand-roll or inline-vendor pure self-contained helpers off the Never-Hand-Roll list (formatters, backoff, thin glue, validators) with Tier 1 unit/PBT tests.
4. **Complex Domain Library:** Stop coding tickets for human supply-chain review (transitive count, maintainers, license, CVEs, install scripts) before pinning SQL drivers, gRPC runtimes, or telemetry SDKs.

**Native-First Counterbalance:** Stop "Not-Invented-Here" rewrites of clean OS or stdlib APIs with a 4-Question Vetting Gate on every new dependency or native override. Require written answers for: (1) Necessity (what defect blocks stdlib?), (2) Boundary Check (Never-Hand-Roll?), (3) Blast Radius (transitive count, install scripts, FFI), and (4) Exit Condition. Cap native overrides under a downward-only CI ceiling (`max_overrides = N`).

### 4.3 Strict Pinning Matrix, Three-Zone Separation, and Confined Wrappers

Combine OpenSSF Scorecard `Pinned-Dependencies` checks, scheduled patch hygiene, and physical trust-zone separation (full checklist in [spec/adoption-templates.md](spec/adoption-templates.md)):

| Artifact Class | Required Pinning Standard | Forbidden (CI Fails Red) |
| :--- | :--- | :--- |
| **Direct Dependencies** | Exact pins (`=1.2.3`, `1.2.3`, `==1.2.3`), 1 package manager, 1 lockfile with hashes. | `^`, `~`, `*`, `>=`, `latest`, dual lockfiles. |
| **CI / Local Installs** | Frozen installs (`cargo --locked`, `npm ci`, `pip --require-hashes`, `uv sync --frozen`). | Mutable resolution (`npm install`, unpinned updates). |
| **CI Actions / Skill Packs** | 40-char immutable Git commit SHA (`uses: org/action@<40-char-sha>`). | Mutable tags (`@v4`, `@main`, `@latest`). |
| **OCI Images / Toolchains** | `@sha256:` image digests; pinned `rust-toolchain.toml` / `.nvmrc` / mise. | Unpinned `:latest` tags or runner defaults. |
| **Patch Cadence** | Renovate/Dependabot with 3-7 day release-age cooldown; immediate PRs for verified CVEs. | Pin-and-forget rot or day-0 auto-merge. |
| **Anti-Slopsquatting** | `PreToolUse` hook bans live package installs by coding Workers; human gate required. | Autonomous `pip install` or `npm install`. |

**Three-Zone Privilege Separation (One-way door security boundary):** Never let privileged runtimes download unverified bytes from the internet (in pipeline order: Fetch -> Verify -> Run):

- **Zone 2 (Ephemeral, Zero-Privilege Fetcher):** Egress restricted to pinned registries; zero secrets, zero host entitlements, ephemeral filesystem; stages pinned bytes.
- **Zone 3 (Offline Cryptographic Verifier):** Zero network access; checks SHA-256 lockfile digests plus SLSA/Sigstore Cosign provenance; fails closed on any mismatch.
- **Zone 1 (Zero-Network Core Runtime):** Zero registry egress; CI verifies zero unauthorized entitlements or side-sockets; runs strictly verified artifacts.

**Confined Footgun Wrappers and Prompt Injection Hygiene:** Wrap dangerous APIs inside one audited module: raw SQL, shell exec, ambient clocks, unguarded HTTP, unchecked math, and panicking `.unwrap()`. CI bans raw calls elsewhere with a positive fix hint, leaving one tracked lint-allow inside the wrapper. Treat package READMEs, changelogs, and external skill packs as untrusted data locked by 40-char SHAs and `CODEOWNERS` on lockfiles.

```mermaid
flowchart LR
    NEED["Need Capability X"]
    Q1{"Q1: In Stdlib or OS?"}
    Q2{"Q2: Never-Hand-Roll?"}
    Q3{"Q3: Pure <= 250 LOC?"}
    STDLIB["Use Native or Stdlib (0 External Deps)"]
    HAND["Hand-Roll + Tier 1 Unit and PBT"]
    HUMAN["Human Gate + Exact Pin and Hash"]
    Z2["Zone 2: Ephemeral Zero-Secret Fetcher"]
    Z3["Zone 3: Offline Verifier (SHA-256 + SLSA/Sigstore)"]
    Z1["Zone 1: Zero-Network Core Runtime"]

    NEED --> Q1
    Q1 -->|"Yes"| STDLIB
    Q1 -->|"No"| Q2
    Q2 -->|"Yes"| HUMAN
    Q2 -->|"No"| Q3
    Q3 -->|"Yes"| HAND
    Q3 -->|"No"| HUMAN
    HUMAN -->|"Pinned Lockfile"| Z2
    Z2 -->|"Unverified Bytes"| Z3
    Z3 -->|"Fail-Closed Pass"| Z1
```

*Diagram 4: Dependency Decision Tree and Three-Zone Trust Separation.*

### 4.4 Top Failure Modes and Section 4 Adoption Checklist

| Failure Mode | What Breaks Under Load or Agents | Mechanical Guardrail |
| :--- | :--- | :--- |
| **1. Over-Corrected Minimalism** | Cutting dependencies without the Never-Hand-Roll boundary yields hand-rolled JWT parsers, crypto, or XSS sanitizers with severe flaws. | Enforce the 5-Category Never-Hand-Roll Boundary and 4-Question Vetting Gate on every dependency or native override. |
| **2. Floating Tags vs. Pin-and-Forget** | Mutable `@v4` and `^` pins invite `tj-actions` takeovers; unmaintained pins accumulate unpatched CVEs. | Require exact pins, 40-char SHAs, `@sha256:` images, and Renovate/Dependabot with a 3-7 day cooldown plus immediate CVE PRs. |
| **3. Unchecked Agent Installs** | Letting Workers run `npm install` or `pip install` turns a 19.7% hallucination rate into automated slopsquatting execution. | Block live package installs via `PreToolUse` hooks and require human sign-off plus `CODEOWNERS` on lockfiles. |

**Section 4 Adoption Checklist:**

- [ ] CI enforces 1 package manager, 1 lockfile, exact direct pins, and frozen installs (`--locked`, `npm ci`, `--require-hashes`, `uv sync --frozen`).
- [ ] CI actions, external scripts, and agent skill packs use 40-char commit SHAs; OCI base images use `@sha256:`.
- [ ] `PreToolUse` hooks block live package installs by coding Workers; new dependencies require human sign-off.
- [ ] Repo documents the 5-Category Never-Hand-Roll Boundary and Native-First 4-Question Gate with downward `max_overrides`.
- [ ] Renovate/Dependabot runs with a 3-7 day cooldown for routine bumps and immediate PRs for verified CVEs.
- [ ] Pipelines isolate Zone 2 (ephemeral fetcher), Zone 3 (offline SHA-256 + SLSA/Sigstore verifier), and Zone 1 (zero-network core).
- [ ] Dangerous raw APIs sit behind single audited wrappers enforced by CI lints.

---

## 5. Modular Microsystems and Replaceable Architecture

Size every module to fit inside one coding Worker's Smart Zone while staying deep enough to avoid chatty network hops. Pair CI-enforced unit boundaries with hardened containers and Consumer-Driven Contracts (CDC) so replacing a decaying service becomes a routine ticket.

### 5.1 Deep Modules, Replaceability, and Anti-Fragmentation Economics

Software built with and for agents requires modules that are cheap to read, safe to rewrite, and hard to fragment. Legacy teams split systems around org charts (Conway's Law) or premature scale guesses. That habit creates two failures: giant monoliths that overflow agent context, or distributed monoliths of tiny "nanoservices" locked in network latency and coordinated deploys.

Agent-era design centers on one unit: the deep, contract-backed, replaceable microsystem. Four foundational results explain why this shape works:

- **Information hiding (Parnas, 1972):** Split modules around decisions likely to change, not execution steps. Hiding internal representations keeps rewrites local to one boundary.
- **Deep modules (Ousterhout, 2018/2021):** Hide rich behavior behind a narrow public interface. Calling agents spend few tokens reading the interface, while a Worker inside rewrites internals safely.
- **Sacrificial replaceability (Fowler, 2004/2014; Newman, 2015/2021):** Keep modules small enough to discard and rebuild via the Strangler Fig pattern. When coding agents make clean-room rewrites cheap, replacing a module beats patching legacy debt.
- **Consumer-Driven Contracts (Robinson, 2006):** Pact, Protobuf conformance suites, and Testcontainers over OCI containers (such as Docker) give agents binary pass/fail proof. A replacement must satisfy every downstream consumer before live traffic shifts.

**Trade-off:** Every network hop adds latency, partial failures, and ops overhead. Four empirical findings guard against premature fragmentation:

- **Deutsch's Eight Fallacies:** The network is never zero-latency, infinitely reliable, or free to operate.
- **Tail latency (Dean & Barroso, CACM 2013):** Fanning out across $N=100$ services at 99% latency compliance raises tail-outlier odds to $1 - 0.99^{100} \approx 63.4\%$.
- **Amazon Prime Video (March 2023):** Consolidating a fragmented Step Functions, Lambda, and S3 monitoring pipeline into one service cut infrastructure cost by >90%.
- **Segment (2018):** Consolidating hundreds of per-destination microservices into one service ended shared-library churn and queue overhead.

Fowler's *MonolithFirst* rule (2015) applies directly: earn every network boundary with measured need.

### 5.2 The AI-Era Microsystem Sizing Rule and Extraction Gate

Size every unit inside a Goldilocks Band so it stays cohesive at runtime and fits one Worker's Smart Zone at build time.

- **Lower bound (no nanoservices):** Own one complete business capability, its private state schema, and its invariants end to end. Cohesive ownership eliminates chatty cross-unit RPC loops.
- **Upper bound (Smart Zone fit):** Keep full code, seam adapters, `## Invariants`, and unit tests within ~1,000-5,000 LOC. That range fits inside one Worker's Smart Zone (~40% effective context, 40%-60% ceiling) for full comprehension or clean-room replacement.

**Decision (Reversibility):** Default to strictly isolated in-process modules inside a modular monolith. An in-process module with CI-enforced boundaries is a Two-way door - extracting it later takes hours. A premature network split is a high-friction One-way door that taxes every deploy and trace.

Extract an in-process module into a standalone OCI microsystem only when at least one concrete driver holds:

1. **Distinct hardware or scaling:** For example, a GPU or audio worker scaling separately from control logic.
2. **Trust-zone or fault isolation:** For example, an untrusted network fetcher isolated from a zero-network core runtime.
3. **Polyglot runtime need:** For example, rewriting a hot data plane in Rust, Go, or C++ behind a frozen contract.
4. **Independent release cadence:** Separate teams shipping on independent schedules without lockstep deploys.

### 5.3 Standard Unit Layout and CI-Enforced Structural Rules

Store each unit in one self-contained directory. Adding a capability creates one folder; retiring it deletes one folder cleanly.

```text
units/billing-ledger/
├── README.md        # ## Seams and checkable ## Invariants
├── contract/        # Narrow interface (Protobuf/OpenAPI/trait + CDC)
├── core/            # Pure domain logic + Stage 1 in-file unit/PBT tests
├── adapters/        # Transport-boundary real + build-time sim adapters
├── tests/           # Stage 2 integration/sim-drift + Stage 3 sim seeds
└── Containerfile    # @sha256:-pinned, non-root, read-only OCI image
```

Prose architecture rules decay at agent speed. Enforce four structural rules in CI on every PR:

1. **Unidirectional DAG:** Units import only shared immutable contracts - zero sibling-unit imports and zero cycles. Cross-unit calls cross explicit seams (RPC, typed events, or the Brain). A CI unit-graph check fails red on illegal imports.
2. **Pure critical-path isolation:** Code touching money, credentials, PII, or hard limits lives in one pure `core/` module. A CI test fails if `core/` imports filesystem, network, clock, or logging libraries.
3. **Transport-boundary sim seams:** Every external seam has two build-time implementations - real and sim - never runtime flags. Fake the remote transport edge, not the client wrapper, so real retries, timeouts, and signing run in every Tier 3 simulation.
4. **Checkable `## Invariants`:** Each unit's `README.md` maps predicates (`INV-1`, `INV-2`) 1:1 to enforcing Tier 1 property tests, Tier 3 sim seeds, or Tier 4 fuzz checks.

### 5.4 Hardened OCI Packaging, Consumer-Driven Contracts, and the 6-Step Replaceability Protocol

Hardened OCI containers and CI-run Consumer-Driven Contracts turn full service rewrites - even cross-language migrations - into routine, low-risk tickets. *Profile scope:* Profile 1 local stacks run this exact 6-step protocol on native binaries and local conformance suites without Docker.

**Hardened OCI packaging:** Standalone microsystems build from `@sha256:`-pinned multi-stage bases into minimal distroless or scratch images. Containers run as a non-root UID with a read-only root filesystem, dropped Linux capabilities, an out-of-process health endpoint, and a pipeline-generated software bill of materials plus SLSA attestations.

**Consumer-Driven Contract CI loop:** Consumers publish minimal request, response, and error expectations to a contract broker or conformance repo. On every provider PR or rewrite, CI builds the pinned OCI container and boots it via Testcontainers alongside ephemeral fixtures. CI runs 100% of registered consumer contracts, additive-only schema checks, and the Tier 2 Sim-Drift Check before allowing merge.

When a microsystem accumulates debt or needs a faster runtime, run the 6-Step AI-Era Replaceability Protocol:

```mermaid
flowchart LR
    S1["1. Freeze Contract Baseline (CDC + Sims + Invariants)"]
    S2["2. Capture Perf and Golden Baselines"]
    S3["3. Clean-Room Worker Build (Contract Only)"]
    S4["4. Verify Candidate OCI (CDC + Sims + Fuzz)"]
    S5["5. Shadow and Canary Cutover"]
    S6["6. Delete Incumbent Unit"]

    S1 --> S2
    S2 --> S3
    S3 --> S4
    S4 --> S5
    S5 --> S6
    S4 -.->|"Contract or Sim Fail"| S3
    S5 -.->|"Baseline Regression"| S2
```

*Diagram 5: 6-Step AI-Era Strangler-Fig Replaceability Protocol.*

1. **Freeze the contract baseline:** Run all CDC suites, Tier 2 tests, Tier 3 sim seeds, and `## Invariants` against the incumbent. Close contract gaps before rewriting.
2. **Capture performance and golden baselines:** Record p50, p95, and p99 latency, error rates, RAM usage, and golden input/output transcripts from the running container using standardized `QueryMetrics` baselines.
3. **Generate clean-room code in an isolated worktree:** Give a Worker only `contract/`, `## Invariants`, seam specs, and tests. Never paste messy legacy internals, or the agent will copy old defects.
4. **Verify the candidate container:** Build the new OCI image and require 100% passes across CDC suites, Tier 3 sim seeds, Tier 4 fuzzing, and golden differential replay.
5. **Cut over via shadow and canary traffic:** Mirror reads first, then shift live traffic gradually behind the stable contract. During canary soak, agents query `ControlPlane.QueryMetrics` to compare before/after p50 and p99 latency and error baselines and abort on regression.
6. **Delete the incumbent completely:** Once soak criteria pass, delete the old folder, image config, and routing shims so zero dead bridges remain.

### 5.5 Top Failure Modes and Section 5 Adoption Checklist

| Failure Mode | What Breaks Under Load or Agents | Mechanical Guardrail |
| :--- | :--- | :--- |
| **1. Over-fragmented nanoservices** | Fan-out spikes tail latency (63.4% at $N=100$), inflates cost (Prime Video), and forces lockstep deploys (Segment). | Modular-monolith default + 4-driver extraction gate + 1,000-5,000 LOC Goldilocks Band. |
| **2. Shallow pass-through wrappers** | Agents stack thin forwarding files that burn context tokens while hiding zero complexity. | Deep-module audit + minimalism pruning + single-folder unit layout. |
| **3. Shared mutable DB coupling** | Two containers share private tables, so a contract-valid rewrite breaks hidden SQL readers. | Per-service physical DB and `ROLE` isolation (Section 7) + zero cross-unit SQL imports. |

**Section 5 Adoption Checklist:**

- [ ] Every unit lives in one directory containing `README.md` (`## Seams`, `## Invariants`), `contract/`, `core/`, `adapters/`, and `tests/`.
- [ ] CI runs an automated unit-graph check failing red on sibling-unit imports or dependency cycles.
- [ ] Critical-path logic (money, authz, hard limits) lives in pure `core/` verified by a CI zero-I/O test.
- [ ] Every standalone microsystem documents its extraction driver and fits one Worker's Smart Zone (~1,000-5,000 LOC).
- [ ] Standalone microsystems ship as `@sha256:`-pinned, non-root, read-only OCI images verified against all CDC suites via Testcontainers.
- [ ] At least one unit has completed a dry run or live run of the 6-Step Replaceability Protocol.

---

## 6. The Control Plane - Brain and Nerves

Freeze one central Control Plane (the Brain) at five orthogonal primitives so every Surface and Service shares one non-bypassable contract. Keep bulk and real-time binary streams off the control path so the Brain stays stateless, fast, and fault-tolerant.

### 6.1 Static Stability, Protocol Trade-Offs, and Transport Symmetry

Multimodal software needs one frozen Control Plane (the Brain) wired to every Service and Surface over one bidirectional gRPC protocol (the Nerves). High-bandwidth data flows stay strictly off this path.

**Static Stability over fragile fallback:** The AWS Builders' Library (Weiss & Furr, *Static Stability* and *Avoiding Fallback*) states two operational laws. A control-plane outage or restart must never degrade running data-plane workloads, and rarely tested fallback paths fail during real incidents. Kubernetes separates its API Server from `kubelet`, and Envoy keeps serving Last-Known-Good (LKG) config when xDS drops. Consul isolates control state from Envoy traffic, while `systemd` preserves live listening sockets across upgrades via `Manager.Reexecute()`.

**One gRPC contract everywhere:** Using gRPC (`controlplane.v1`) gives teams HTTP/2 multiplexing, bidirectional config-push streams, typed codegen, and `grpc.health.v1.Health`. Via RFC-3986 Name Resolution, the identical `.proto` runs locally over `unix:///run/controlplane/brain.sock` (`0600`, Linux `SO_PEERCRED` or macOS `LOCAL_PEERTOKEN` / `audit_token_t`). Remotely, it runs over `dns:///brain.internal:7443` with HTTP/2, mTLS, and bearer tokens. Zero schema or application code changes when moving from local to networked deployment.

| Protocol | Bidi Push & Flow Control | Typed IDL & Evolution | UDS + mTLS Symmetry | Sync Authz & Cycle Checks | Verdict |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **gRPC (`controlplane.v1`)** | Native HTTP/2 bidi streams | `proto3` + `buf breaking` | Native RFC-3986 (`unix://`, `dns://`) | Native deadlines + call graph | **Default Nerves** |
| **REST / HTTP 1.1** | Weak (polling, SSE, WebSockets) | External OpenAPI tooling | High local framing overhead | No unified push channel | Poor fit for Services |
| **Raw JSON-RPC** | Ad-hoc framing; no flow control | Manual schema validation | DIY mTLS and metadata | Manual deadlines/correlation | Single-host minimal fallback only |
| **Broker (NATS / Kafka)** | Strong async pub/sub | External schema registry | Extra cluster required locally | Weak sync authz and cycles | Use behind Brain for HA fan-out |

### 6.2 The Frozen 5-Primitive Microkernel and Unified 3-Gate Admission Test

Every domain feature added to the Brain adds dependencies, accelerates releases, and turns local bugs into fleet-wide outages. Freeze the Brain to 5 orthogonal kernel primitives (17 canonical RPCs in [spec/control_plane.proto](spec/control_plane.proto)):

1. **`service.*` (6 RPCs):** `ControlSession`, `Discover`, `GetManifest`, `Invoke`, `GetOperation`, and `Lifecycle`.
2. **`config.*` (4 RPCs):** `ConfigGet`, `ConfigSet`, `ConfigUndo`, and `ConfigConvergence` (Section 7).
3. **`state.*` / `events.*` (3 RPCs):** `PublishState`, `WatchState`, and `ManageLease`.
4. **`log.*` / `telemetry.*` (3 RPCs):** `QueryLogs`, `QueryAudit`, and `QueryMetrics`. Companion services handle OpenTelemetry Protocol (OTLP) ingest (`opentelemetry.proto.collector.{trace,metrics,logs}.v1.*` on `:4317` or UDS), `grpc.health.v1.Health`, and internal-only `grpc.reflection.v1.ServerReflection`.
5. **`stream.open` (1 RPC):** `OpenStream` for out-of-band binary data-plane brokering.

**Invariant:** Any unknown 6th kernel verb fails closed with gRPC status `UNIMPLEMENTED` (`ERROR_CODE_UNKNOWN_PRIMITIVE`).

Every proposed Brain addition must pass the Unified 3-Gate Kernel Admission Test: satisfy all 3 Necessary Constraints and at least 1 Admission Trigger:

| Gate | Requirement | Rule to Pass |
| :--- | :--- | :--- |
| **Constraint 1 (All 3 required)** | **Cross-Cutting Necessity** | Needed by `>= 2` unrelated Services; impossible cleanly behind `service.Invoke`. |
| **Constraint 2 (All 3 required)** | **Zero Domain Semantics** | Operates only on opaque envelopes, schemas, leases, identities, or telemetry. |
| **Constraint 3 (All 3 required)** | **Bounded Hot Path & Static Stability** | $O(1)$ opaque routing; live Services survive Brain restarts. |
| **Trigger A (`>= 1` required)** | **Bootstrap** | Needed before Services can register or load config (`ControlSession`, `Discover`). |
| **Trigger B (`>= 1` required)** | **OS / FD Handoff** | Requires OS privilege mediation, `SCM_RIGHTS` FD passing, or supervisor control. |
| **Trigger C (`>= 1` required)** | **Single-Writer Control State** | Requires linearizable ownership of `brain_control` (config, leases, policy, ops). |

If a proposal fails any Constraint or fails all three Triggers, implement it as a registered Service behind `service.Invoke`. Adding a Service is a Two-way door; expanding the kernel is a permanent One-way door.

### 6.3 Wire Contract Excerpt, Transport Bounds, and Stateless HA Scaling

The core [spec/control_plane.proto](spec/control_plane.proto) contract locks transport bounds and tamper-proof routing fields from Day 1:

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
  // Plus config.* (4 RPCs), state.* (3 RPCs), log.* (3 RPCs), and OpenStream (1 RPC).
  rpc OpenStream(OpenStreamRequest) returns (OpenStreamResponse);
}

enum PeerRole {
  PEER_ROLE_UNSPECIFIED = 0;
  PEER_ROLE_SERVICE = 1;
  PEER_ROLE_CLIENT = 2;  // UI, CLI, MCP, Automation/Hardware
  PEER_ROLE_BRIDGE = 3;  // Federated relay (hop_count <= 1)
}

message InvokeRequest {
  string service_id = 1;
  string method = 2;
  bytes payload_json = 3;                // <= 262,144 bytes
  string idempotency_key = 4;            // Evaluated before CAS
  string approval_token = 5;             // Single-use token bound to args_sha256
  repeated string call_stack = 6;        // Server-derived; honored only from PEER_ROLE_BRIDGE
  uint32 reaction_depth = 7;             // Default cap == 0
  uint32 hop_count = 8;                  // Max 1; honored only from PEER_ROLE_BRIDGE
  string origin_client_id = 9;           // Self-echo suppression ID
  uint64 expected_catalog_revision = 10; // Rejects stale catalog before dispatch
  string parent_operation_id = 11;       // Links Service-to-Service call_stack server-side
  string triggered_by_event_id = 12;     // Enforces reaction_depth + 1 server-side

  reserved 90 to 99;
  reserved "bypass_policy", "inline_admin_password";
}

message InvokeResponse {
  string operation_id = 1;
  bytes payload_json = 2;
  uint64 brain_epoch = 3;
  uint64 catalog_revision = 4;
  string trace_id = 5;
  bool idempotent_replay = 6;
}
```

**Transport bounds and introspection:**

- **Control frame ceiling:** Frames cap at 256 KiB (`262,144 bytes`); larger payloads fail with `ERROR_CODE_PAYLOAD_TOO_LARGE` and move to `OpenStream`.
- **Backpressure and deadlines:** The Brain caps concurrency at `MAX_INFLIGHT_PER_PEER = 32`, requires `grpc-timeout` on every unary RPC, and propagates cancellation via HTTP/2 `RST_STREAM`.
- **Scoped reflection:** `grpc.reflection.v1.ServerReflection` binds strictly to local UDS or internal mTLS, never public listeners.
- **Context-safe discovery:** Surfaces call `Discover` (`include_schemas = false` by default) and fetch full manifests via `GetManifest`. Both return `brain_epoch` and `catalog_revision` so callers can pass `expected_catalog_revision` and fail closed (`ERROR_CODE_STALE_CATALOG_REVISION`) on mid-plan schema drift.

**Stateless HA scaling (no single point of failure):** Because the Brain keeps zero durable state in RAM and touches 0% of data-plane bytes, it scales horizontally with zero wire changes:

- **Profile 1 (Local / Solo):** One supervised process on `unix:///run/controlplane/brain.sock` (`0600`), using `systemd`/`launchd` socket handoff and `BrainDraining` for zero-drop restarts.
- **Profile 2 (Team / Production):** Two to three stateless Brain replicas behind an L7 gRPC load balancer over PostgreSQL (`brain_control`), using `LISTEN/NOTIFY` for cross-replica push wakeups.
- **Profile 3 (Enterprise Fleet):** Horizontally scaled stateless Brain routers span zones over HA PostgreSQL and leader-leased watch fan-out (or an internal broker). Regions link via `PEER_ROLE_BRIDGE` relays capped at `hop_count <= 1`. Each restart or leadership shift increments `brain_epoch`, fencing stale sessions while Services stay online on LKG state.

### 6.4 Functional State Ownership, Crash-Safe Leases, and Supervised Lifecycle

Strict state ownership and supervisor-mediated lifecycle control prevent Services from corrupting shared state or killing peers during faults.

**Functional state ownership (`PublishState` and `WatchState`):** Each Service is the sole writer for its state keys. The Brain checks that `PublishStateRequest.service_id` matches the authenticated `PEER_ROLE_SERVICE` identity and rejects cross-owner writes with `PERMISSION_DENIED` (`ERROR_CODE_FORBIDDEN_STATE_OWNER`). Other Services and Surfaces mutate domain state solely through audited `Invoke` calls.

`WatchState` streams `StateDelta` frames fenced by `(brain_epoch, since_seq)` from a bounded replay ring. One-shot Surfaces such as CLIs and MCP tools read current state either by requesting an immediate snapshot via `WatchState(brain_epoch = 0)` or by calling a read-only `Invoke` verb. If a slow subscriber overflows the ring or reconnects across a `brain_epoch` reset, the Brain emits `resnapshot_required = true` so the subscriber reloads cleanly.

**Crash-safe leases (`ManageLease`):** Exclusive resources (such as an audio device or singleton scheduler) acquire leases via `ManageLease` (`LEASE_ACTION_ACQUIRE`, `LEASE_ACTION_RENEW`, `LEASE_ACTION_RELEASE`). Each grant issues a monotonic `fencing_token` checked via `expected_fencing_token`. Leases auto-release deterministically on process exit or TTL expiry.

**Supervised lifecycle and circuit breakers (`Lifecycle`):** Services never `exec` or signal each other directly. Policy-checked `Lifecycle` directives support `START`, `STOP`, `REBOOT`, `RELOAD`, and `UPDATE` (`LifecycleAction`, requiring `@sha256:` `target_artifact_digest` on update). The Brain delegates execution to a narrow supervisor adapter (`systemd`, `launchd`, Kubernetes, or OCI runtime). Every Service transitions across seven `ServiceLifecycleState` values:

```text
STOPPED -> STARTING -> READY <-> DEGRADED -> DRAINING -> STOPPING -> STOPPED
               |         |
               +---------+--> CRASH_LOOP_BACKOFF (exponential backoff + jitter, max 60s)
```

Readiness integrates with `grpc.health.v1.Health`. Inside the Brain router, a per-service circuit breaker isolates wedged Services:

- **`CLOSED -> OPEN`:** Trips after 5 consecutive transport or 5xx faults in 10 s.
- **`OPEN`:** Fails fast for 30 s with `UNAVAILABLE` (`ERROR_CODE_CIRCUIT_OPEN` plus `CircuitOpenDetail { service_id, retry_after_ms, consecutive_failures, opened_at }`).
- **`HALF_OPEN`:** Allows 1 probe RPC after cooldown; closes on success or re-opens on fault.

### 6.5 Controlled Service-to-Service Routing and All 8 Loop Guardrails

Every Service-to-Service call transits the Brain so identity, policy, tracing, circuit breakers, and loop protection apply uniformly.

Each `Invoke` follows a fixed 6-step Brain order:

1. Authenticate `PrincipalContext` and enforce payload and inflight ceilings.
2. Derive authoritative `call_stack` and `reaction_depth` server-side and enforce loop guardrails.
3. Verify `expected_catalog_revision` if supplied.
4. Evaluate central `command_policies` via OPA or Cedar (before returning replays so a revoked principal can't replay cached receipts).
5. Check idempotency `(principal, idempotency_key)` plus `canonical_input_digest`.
6. Validate `payload_json` against `input_schema` and dispatch over `ControlSession` via `InvokeDispatch`.

**Tamper-proof server derivation:** Under concurrent RPCs inside Service A, the Brain can't infer which inbound `InvokeDispatch` triggered an outbound `Invoke` from the socket alone. The Brain strips client-supplied `call_stack` and `hop_count` unless the caller is an mTLS `PEER_ROLE_BRIDGE`. Service A instead passes `parent_operation_id` (verified against its live in-flight `InvokeDispatch` table), and reactive watchers pass `triggered_by_event_id`. The Brain computes both call chain and reaction depth server-side.

Eight guardrails - four synchronous and four reactive - stop deadlocks and autonomous cascades:

**4 Synchronous Call-Graph Guardrails:**

1. **Self-call block:** `caller_service_id == target_service_id` fails closed with `INVALID_ARGUMENT` (`ERROR_CODE_SELF_CALL`).
2. **Cycle block:** If `target_service_id` appears in the server-derived `call_stack` (`A -> B -> A`), fail closed (`ERROR_CODE_CYCLE_DETECTED`).
3. **Depth cap:** `len(call_stack) >= 8` fails closed with `RESOURCE_EXHAUSTED` (`ERROR_CODE_MAX_DEPTH_EXCEEDED`).
4. **Bridge hop cap:** `hop_count > 1` on `PEER_ROLE_BRIDGE` fails closed (`ERROR_CODE_HOP_LIMIT_EXCEEDED`).

**4 Reactive Infinite-Loop Guardrails:**

5. **Observation vs. control split:** `WatchState` is strictly read-only. Mutations run only via audited `Invoke` or `ConfigSet` calls.
6. **Origin self-echo suppression:** Every `StateDelta` carries immutable `(origin_client_id, origin_operation_id)`. Reactive subscribers ignore deltas matching their own `instance_id`.
7. **Unmatched wildcard returns `nil`:** Route matchers resolving to zero targets return `nil` and increment a counter - never wildcard broadcasts or retry storms.
8. **Zero-cascade ceiling (`reaction_depth == 0`):** Human or external events start at `reaction_depth = 0`, and reacting watchers emit `reaction_depth = 1` via `triggered_by_event_id`. By default, triggers reject events with `reaction_depth > 0` (`ERROR_CODE_REACTION_CASCADE_BLOCKED`), blocking `Event -> Rule A -> Event -> Rule B` loops. Multi-step workflows belong inside one explicit DAG orchestrator Service.

### 6.6 Out-of-Band Binary Data-Plane Brokering

High-rate or bulk binary flows - raw audio, PTY streams, video frames, or large blobs - never pass through the Brain. Piping bulk bytes across the control plane causes head-of-line blocking and starves health checks.

Surfaces instead call `OpenStream` with a manifest-declared `stream_kind`, `StreamDirection`, and `preferred_transports`:

```protobuf
enum StreamDirection {
  STREAM_DIRECTION_UNSPECIFIED = 0;
  STREAM_DIRECTION_CLIENT_TO_SERVICE = 1;
  STREAM_DIRECTION_SERVICE_TO_CLIENT = 2;
  STREAM_DIRECTION_BIDI = 3;
}

enum StreamTransportKind {
  STREAM_TRANSPORT_KIND_UNSPECIFIED = 0;
  STREAM_TRANSPORT_KIND_UDS_FD_SOCKET = 1; // Local SCM_RIGHTS socketpair
  STREAM_TRANSPORT_KIND_UDS_FD_SHM = 2;    // Local 0600 seqlock shm ring FD
  STREAM_TRANSPORT_KIND_UDS_FD_BLOB = 3;   // Local sealed blob FD
  STREAM_TRANSPORT_KIND_MTLS_QUIC = 4;     // Remote peer-to-peer mTLS QUIC
  STREAM_TRANSPORT_KIND_MTLS_GRPC_DATA = 5;// Remote direct mTLS gRPC data
}

message OpenStreamRequest {
  string target_service_id = 1;
  string stream_kind = 2;
  StreamDirection direction = 3;
  repeated StreamTransportKind preferred_transports = 4;
  bytes negotiated_params_json = 5;
  string approval_token = 6;
}

message OpenStreamResponse {
  string stream_id = 1;
  StreamTransportKind selected_transport = 2;
  string transport_uri = 3;
  string capability_ticket = 4;            // Single-use signed ticket (TTL <= 30s)
  google.protobuf.Timestamp expires_at = 5;
}
```

The Brain runs auth, policy, and audit checks, allocates a Service endpoint, and returns a single-use signed `capability_ticket` (`TTL <= 30 s`). Locally, the peer completes an `SCM_RIGHTS` FD handoff (`socketpair`, `0600` seqlock shared memory, or sealed blob); remotely, it dials direct mTLS QUIC or gRPC data. The Brain touches 0% data-plane bytes (measured `< 1%` Brain CPU at `>= 100 MB/s` or 60 Hz), and open streams survive Brain restarts.

```mermaid
flowchart TD
    subgraph Surfaces["Surfaces (PEER_ROLE_CLIENT)"]
        UI["Graphical UI"]
        CLI["CLI"]
        MCP["MCP Server (AI Agents)"]
        AUTO["Automation and Hardware"]
    end

    subgraph BrainBox["The Brain (Frozen 5-Primitive Control Plane)"]
        LB["Local UDS (0600) or L7 gRPC LB (mTLS)"]
        KERN["Stateless Brain Router(s): service.*, config.*, state.*, log.*, stream.open"]
        CTRLDB[("brain_control DB (ACID + Policy + Leases)")]
        TELDB[("brain_telemetry DB (OTLP + Audit)")]
        SUP["Supervisor (systemd / launchd / K8s)"]
    end

    subgraph Services["Services (PEER_ROLE_SERVICE)"]
        SVC_A["Service A (Deep Microsystem + LKG Cache)"]
        SVC_B["Service B (Deep Microsystem + LKG Cache)"]
        DB_A[("svc_a Private DB")]
        DB_B[("svc_b Private DB")]
    end

    UI -->|"Nerves gRPC (<= 256 KiB)"| LB
    CLI -->|"Nerves gRPC (<= 256 KiB)"| LB
    MCP -->|"Nerves gRPC (<= 256 KiB)"| LB
    AUTO -->|"Nerves gRPC (<= 256 KiB)"| LB
    LB --> KERN
    KERN --> CTRLDB
    KERN --> TELDB
    KERN -->|"Lifecycle"| SUP
    SUP -.->|"Start / Stop / Update"| SVC_A
    SUP -.->|"Start / Stop / Update"| SVC_B
    KERN <-->|"ControlSession + Invoke + ConfigPush"| SVC_A
    KERN <-->|"ControlSession + Invoke + ConfigPush"| SVC_B
    SVC_A --> DB_A
    SVC_B --> DB_B
    UI <-->|"OpenStream Direct Data Plane (TTL <= 30s Ticket, 0% Data-Plane Bytes)"| SVC_A
    MCP <-->|"OpenStream Direct Data Plane (SCM_RIGHTS FD or mTLS-QUIC)"| SVC_B
```

*Diagram 6: Brain and Nerves Dual-Plane Topology (Control Plane vs. Out-of-Band Direct Data Plane).*

### 6.7 Top Failure Modes and Section 6 Adoption Checklist

| Failure Mode | What Breaks Under Load or Agents | Mechanical Guardrail |
| :--- | :--- | :--- |
| **1. God-Brain logic creep** | Domain workflows enter the Brain, raising deploy churn and turning local bugs into fleet outages. | Frozen 5-primitive microkernel + 3-Gate Admission Test + fail-closed `ERROR_CODE_UNKNOWN_PRIMITIVE`. |
| **2. Brain in the data plane** | Bulk bytes or media frames through the Brain cause head-of-line blocking and starve health checks. | `256 KiB` cap (`ERROR_CODE_PAYLOAD_TOO_LARGE`) + `OpenStream` (`TTL <= 30 s`, 0% data-plane bytes). |
| **3. Sync and reactive loops** | `A -> B -> A` exhausts pools, or reactive agents echo state changes into runaway cascades. | Server-derived `call_stack` (depth `< 8`, `hop_count <= 1`), circuit breakers (5 / 10 s), and 4 reactive guardrails. |
| **4. Stateful Brain single point of failure** | Holding config or leases only in one Brain's RAM causes data loss and total outage on failover. | Stateless Brain routers over `brain_control` + `brain_epoch` fencing + LKG Static Stability. |

**Section 6 Adoption Checklist:**

- [ ] Automated tests run unmodified [spec/control_plane.proto](spec/control_plane.proto) over local `unix://` (`0600`) and remote `dns://` + mTLS.
- [ ] Unknown 6th primitives return `UNIMPLEMENTED` (`ERROR_CODE_UNKNOWN_PRIMITIVE`); `grpc.reflection.v1.ServerReflection` rejects untrusted interfaces.
- [ ] Load tests (`>= 100 MB/s` or 60 Hz over `OpenStream`) keep Brain CPU `< 1%` and control RPC p99 flat.
- [ ] Integration tests verify `ERROR_CODE_SELF_CALL`, `ERROR_CODE_CYCLE_DETECTED`, `ERROR_CODE_MAX_DEPTH_EXCEEDED` (depth `>= 8`), and `ERROR_CODE_HOP_LIMIT_EXCEEDED` (`hop_count > 1`).
- [ ] Fault tests confirm circuit opening (5 faults in 10 s -> 30 s `OPEN`) and reactive cascade blocking (`ERROR_CODE_REACTION_CASCADE_BLOCKED`).
- [ ] Chaos tests kill the Brain mid-flight and confirm live Services keep serving LKG state while open `OpenStream` channels stay connected.
- [ ] Multi-replica tests (Profile 2/3) prove stateless Brain failover increments `brain_epoch` and emits `resnapshot_required = true` on `WatchState`.

---

## 7. Unified Database Family for State and Live Configuration

Standardize on one database family per operational tier, isolate one database per Service, and grant the Brain exclusive write dominion over live configuration. Writing a row to a config table doesn't mean a live Service applied it. The Brain therefore converges desired state to runtime state through post-commit pushes, two-phase `ACK`/`NACK` handshakes, and monotonic fencing tokens.

### 7.1 Architectural Principle: Physical Isolation and Brain Write Dominion

Shared databases couple independent Services into a hidden monolith. Polyglot database sprawl multiplies operational overhead for humans and agents alike. Chris Richardson's *Database per Service* removes cross-service table coupling, while one engine family per tier keeps SQL semantics, backups, and access controls uniform.

Enforce three physical and privilege boundaries across runtime storage:

- **`brain_control` (Config, Registry, Policies, Approvals):** Owned exclusively by the Brain via `ROLE brain_rw`. Surfaces (`PEER_ROLE_CLIENT` - UI, CLI, MCP, Automation) hold zero DB credentials and import zero DB drivers, enforced by DB roles and CI static import lint.
- **`svc_<name>` (Per-Service Domain State):** Each stateful Service owns an isolated database or schema with a least-privilege `ROLE svc_<name>_rw`. Cross-service reads flow strictly through `PublishState` or audited `Invoke` RPCs.
- **`brain_telemetry` (Logs, Traces, Metrics, Immutable Audit):** Physically split from `brain_control`. High-volume append-only ingest and vacuuming never stall transactional config or policy commits.

### 7.2 Choosing Your Database Family

Choosing the control-plane database engine is a One-way door for transaction semantics. Adding a dedicated analytical telemetry tier behind OTLP later is a Two-way door. Match engines to real workload physics.

| Database Family | Ideal Scope | Mutable Config (`brain_control`) & OLTP | Append-Only Telemetry (`brain_telemetry`) | Hard Limits & Guardrails |
| :--- | :--- | :--- | :--- | :--- |
| **SQLite (WAL)** | Profile 1: Local, desktop, CLI, edge | **Strong.** Single-writer Brain (`control.db`) plus private `svc_<name>.db` files; zero daemon. | **Strong** when split into a bounded ring/FTS5 file (`telemetry.db`, `64 MiB` cap). | Never share one SQLite file across writer processes or hosts (`SQLITE_BUSY` storms). |
| **PostgreSQL** | Profile 2: Distributed cloud default | **Strong.** Per-service DBs + `ROLE` isolation, strict ACID, atomic `expected_rev` CAS, `LISTEN`/`NOTIFY`. | **Good** up to moderate ingest with time partitions and block-range indexes. | Add ClickHouse only when append-only telemetry outgrows partitioned PostgreSQL. |
| **ClickHouse (`MergeTree`)** | Profile 3: Analytical lakes & telemetry | **Poor native OLTP.** Async merges, patch-part update cost, `SELECT ... FINAL` overhead, zero multi-table ACID. | **Exceptional.** Columnar compression and fast scans over billions of OTLP and write-once, read-many (WORM) audit rows. | Default to Option A; use Option B only under a strict 100% ClickHouse mandate. |

Organizations standardizing on ClickHouse have two honest paths:

- **Option A - Enterprise Pair (Recommended for Profile 3):** Run HA PostgreSQL for `brain_control` and OLTP Services, paired with ClickHouse for `brain_telemetry`, WORM `audit_events`, and analytical Services. This gives strict ACID for live config and approvals alongside petabyte-scale analytics.
- **Option B - Strict Single-Family ClickHouse Pattern:** Never run `ALTER UPDATE` or `ReplacingMergeTree` with `SELECT ... FINAL` on live config. Serialize all writes through a single-writer Brain and append immutable rows to `revisions`. Linearize `settings` pointer CAS and `operations` idempotency in ClickHouse Keeper, then read latest state via versioned pointer or `argMax`. Trade-off: ClickHouse lacks multi-table ACID across those five tables. After a mid-write Brain crash, startup reconciliation must restore state from the Keeper pointer before accepting new writes.

### 7.3 Canonical `brain_control` Schema and Offline Migration Hygiene

The `brain_control` database locks to 6 core transactional tables, 2 governance tables (`command_policies`, `approval_requests`), and 1 optional credential table (`api_keys`, Section 9). The Brain binds `environment` from server config - clients never supply it.

| Core Table | Primary Key | Role & Key Invariant |
| :--- | :--- | :--- |
| `settings` | `(environment, service_id, document)` | Head pointer (`current_rev >= 0`, `schema_version`, `content_sha256`); Brain-only writes. |
| `revisions` | `(environment, service_id, document, revision)` | Immutable validated snapshots (`batch_id`, `author_sub`, `author_act`); zero plaintext secrets. |
| `operations` | `operation_id` | Idempotency ledger (`UNIQUE` on principal + key) checked before CAS; key nullable for read logs. |
| `events` | `(history_generation, sequence)` | Commit-ordered redacted events; SQL column `history_generation` stores `brain_epoch`, with `origin_client_id` echo suppression. |
| `deliveries` | `(operation_id, recipient_instance)` | Frozen required recipient set per commit; tracks 6-state convergence without rollout drift. |
| `observations` | `instance_id` | Live `applied_rev`, `applied_hash`, `ready`, and heartbeat freshness fenced by `instance_epoch`. |

Below are `operations` and `deliveries` verbatim from [spec/adoption-templates.md](spec/adoption-templates.md) (which defines all 9 tables):

```sql
-- 3. operations: Idempotency ledger & reconciliation receipts (checked BEFORE CAS revision!).
CREATE TABLE operations (
  operation_id           TEXT PRIMARY KEY,
  environment            TEXT NOT NULL,
  service_id             TEXT NOT NULL,
  action                 TEXT NOT NULL,          -- e.g. 'config.set', 'acme.billing.create_credit_note'
  principal_sub          TEXT NOT NULL,
  principal_act          TEXT NOT NULL,
  idempotency_key        TEXT,                   -- Required non-null for mutations; NULL allowed for read-only logs
  canonical_input_digest TEXT NOT NULL,          -- SHA-256 of canonical target + action + args
  desired_rev            BIGINT,
  status                 TEXT NOT NULL CHECK (
    status IN ('PENDING', 'SUCCEEDED', 'FAILED', 'REFUSED', 'AWAITING_APPROVAL', 'UNKNOWN')
  ),
  receipt_json           JSONB,
  deadline_at            TIMESTAMPTZ NOT NULL,
  created_at             TIMESTAMPTZ NOT NULL,
  updated_at             TIMESTAMPTZ NOT NULL,
  UNIQUE (environment, service_id, principal_sub, principal_act, idempotency_key)
);

-- 5. deliveries: Frozen set of required consumers per operation (prevents rollout membership drift).
CREATE TABLE deliveries (
  operation_id       TEXT NOT NULL REFERENCES operations(operation_id),
  recipient_instance TEXT NOT NULL,
  service_id         TEXT NOT NULL,
  desired_rev        BIGINT NOT NULL,
  attempts           INTEGER NOT NULL DEFAULT 0,
  status             TEXT NOT NULL CHECK (
    status IN ('SAVED', 'APPLYING', 'APPLIED', 'REFUSED', 'UNKNOWN', 'SUPERSEDED')
  ),
  last_nonce         TEXT,
  refusal_code       TEXT,
  refusal_reason     TEXT,
  updated_at         TIMESTAMPTZ NOT NULL,
  PRIMARY KEY (operation_id, recipient_instance)
);
```

**Offline Schema Rollback Hygiene:** Every database records `schema_version` (plus SQLite `PRAGMA user_version`) alongside a sidecar `db-versions.json` manifest written during backups. On binary downgrade, startup preflight reads `db-versions.json` and the DB header before opening schemas. Any newer incompatible schema fails closed instead of corrupting data.

### 7.4 Live Configuration Convergence Protocol

Kubernetes (`generation` vs. `observedGeneration`), Consul (`ModifyIndex`), Envoy xDS (`ACK`/`NACK` on LKG), and Kleppmann's monotonic fencing tokens separate durable saves from live application. Every `ControlPlane.ConfigSet` call runs a strict 6-step pipeline:

1. **AuthN and Policy:** Verify `PrincipalContext` and evaluate `command_policies` plus OPA or Cedar (Section 9).
2. **Idempotency-Before-CAS:** Check `(environment, service_id, principal_sub, principal_act, idempotency_key)` and `canonical_input_digest` before `expected_rev`. Exact replay returns the original receipt (`idempotent_replay = true`); changed args fail with `ERROR_CODE_IDEMPOTENCY_MISMATCH`.
3. **Schema and Secret Rejection:** Validate against `settings_schema`. Reject plaintext secrets (`format: "secret-ref"` violations or `sk-`, `ghp_`, `AKIA`, `xoxb-`, `-----BEGIN`, `Bearer `) with `ERROR_CODE_SECRET_REJECTED`. Store only typed references (`vault://`, `kms://`, `keychain://`, `k8s-secret://`), resolved inside Service memory only.
4. **Optimistic CAS (`expected_rev`):** Match `expected_rev` against `settings.current_rev` (`ERROR_CODE_CAS_CONFLICT` on mismatch). Running CAS before no-op stops a stale writer with a new key from masking stale state.
5. **Normalized No-Op Check:** Apply `merge_patch` (`true` preserves omitted keys; `false` replaces full document) and `unset_keys`. Unchanged normalized documents return `no_op = true` with zero new revision and zero push.
6. **Single ACID Commit + Post-Commit Push:** Commit `settings`, `revisions`, `operations`, `events`, and frozen `deliveries` atomically. Push State-of-the-World `ConfigPush` frames over `ControlSession` strictly after commit.

Below are `ConfigSetRequest` and `ConfigAck` verbatim from [spec/control_plane.proto](spec/control_plane.proto) (6-state `ConvergenceStatus`: `SAVED`, `APPLYING`, `APPLIED`, `REFUSED`, `UNKNOWN`, `SUPERSEDED`):

```protobuf
message ConfigSetRequest {
  string service_id = 1;
  string document = 2;                 // Logical config document name (default: "default")
  map<string, bytes> entries_json = 3; // Schema-valid, secret-free JSON values (or secret-ref URIs)
  uint64 expected_rev = 4;             // Optimistic CAS token checked AFTER idempotency lookup
  string batch_id = 5;                 // Correlation ID grouping edits for atomic ConfigUndo
  bool rollback_on_refusal = 6;        // If true, Brain commits LKG at rev+1 when a required peer NACKs
  string idempotency_key = 7;          // Evaluated BEFORE expected_rev CAS check
  string origin_client_id = 8;         // Echo suppression identifier on post-commit events
  string approval_token = 9;           // Required when policy enforces step-up on sensitive config keys
  bool merge_patch = 10;               // False = full document replace; True = key-level merge preserving omitted keys
  repeated string unset_keys = 11;     // Explicit key deletions applied when merge_patch == true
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

Services handle `ConfigPush` with two-phase Envoy xDS semantics and Kleppmann fencing:

- **Fencing and Two-Phase Apply:** Drop pushes where `pushed_revision <= applied_revision` (`OUTCOME_IGNORED_STALE`). Stage and validate first; valid snapshots switch via an atomic pointer swap, persist LKG (`0600`), and return `OUTCOME_ACK` (`APPLIED`). Invalid snapshots keep LKG untouched and return `OUTCOME_NACK` (`REFUSED`).
- **Monotonic `R + 1` Rollback:** `ConfigUndo` (by `target_revision`, `batch_id`, or `actor_act`, with `idempotent_replay`) never decrements `revision`. It commits the restored snapshot at `current_rev + 1` so Service fences accept it.
- **Offline LKG and Brain-Wins Reconciliation:** Services boot read-only from their `0600` LKG cache if the Brain is offline (Static Stability). On reconnect, the Brain wins deterministically, pushes `desired_rev`, and audits any superseded local overrides.

```mermaid
sequenceDiagram
  participant S as Surface or Agent
  participant B as Brain (ControlPlane)
  participant D as brain_control DB
  participant V as Service Instance

  S->>B: ConfigSet(expected_rev=R, idempotency_key, merge_patch)
  Note over B: 1. AuthN/Policy 2. Idempotency 3. Schema/Secrets 4. CAS 5. No-Op
  B->>D: 6. ACID Commit (settings R+1, revisions, ops, events, deliveries)
  D-->>B: Commit OK (SAVED)
  B-->>S: ConfigSetResponse(saved_rev=R+1, convergence[].status=SAVED)
  B->>V: Post-Commit ConfigPush(revision=R+1, nonce, full_snapshot_json)
  Note over V: Kleppmann Fence - pushed_revision > applied_revision?
  alt Valid staged snapshot
    V->>V: Atomic pointer swap + persist LKG (0600)
    V-->>B: ConfigAck(OUTCOME_ACK, applied_revision=R+1)
    B->>D: Mark deliveries APPLIED
  else Validation fails
    V-->>B: ConfigAck(OUTCOME_NACK, applied_revision=R_lkg)
    B->>D: Mark deliveries REFUSED (LKG kept)
    opt rollback_on_refusal or ConfigUndo
      B->>D: Commit LKG at monotonic revision=R+2
      B->>V: ConfigPush(revision=R+2, LKG)
      V-->>B: ConfigAck(OUTCOME_ACK, applied_revision=R+2)
    end
  end
```

*Diagram 7: Live Config Convergence (Idempotency-Before-CAS, Two-Phase ACK/NACK & Monotonic R+1 Undo).*

### 7.5 Top Failure Modes and Section 7 Adoption Checklist

| Failure Mode | What Breaks Under Load or Agents | Mechanical Guardrail |
| :--- | :--- | :--- |
| **1. Direct-DB Bypass** | Surface or peer Service mutates config tables directly, bypassing schema, secrets, policy, audit, and live push. | Per-service `ROLE`s, zero DB creds on Surfaces, CI static import ban on DB drivers. |
| **2. Engine Mismatch** | Mutable CAS in ClickHouse hits stale merges; multi-writer SQLite hits `SQLITE_BUSY` storms. | SQLite WAL (Profile 1) or PostgreSQL (Profile 2) for `brain_control`; ClickHouse for `brain_telemetry` (or Keeper single writer). |
| **3. "Saved = Applied" & Decremented Undo** | UI displays "Live" after a NACK, or a decremented undo revision gets dropped by fencing. | 6-state `ConvergenceStatus`, two-phase `ConfigAck`, monotonic `R + 1` `ConfigUndo`. |

**Section 7 Adoption Checklist:**

- [ ] Every Service owns an isolated DB/schema + least-privilege `ROLE`; Surfaces import zero DB drivers.
- [ ] Lost-reply `ConfigSet` hits Idempotency-Before-CAS (`idempotent_replay = true`); reused keys with mutated args return `ERROR_CODE_IDEMPOTENCY_MISMATCH`.
- [ ] Stale `expected_rev` fails with `ERROR_CODE_CAS_CONFLICT`; fresh identical edits return `no_op = true` (`0` revs, `0` pushes).
- [ ] Plaintext secrets fail with `ERROR_CODE_SECRET_REJECTED`; bad pushes return `OUTCOME_NACK` (`REFUSED`, LKG kept); `ConfigUndo` commits `R + 1`.
- [ ] Binary downgrade validates `schema_version` / `db-versions.json` and fails closed on future schemas.

---

## 8. Multimodal Parity and Single Entry Point (UI, CLI, MCP, Automation)

Every Surface - UI, CLI, MCP server, and Hardware or Automation trigger - runs as a thin, stateless `PEER_ROLE_CLIENT` projection over one Brain. Surfaces adapt presentation to their modality. Validation, idempotency, policy, and audit execute once inside the Brain and prove parity in CI.

### 8.1 Thin Stateless Projections Over One Brain

Mature control planes eliminate drift by removing domain logic from clients. Linux Cockpit renders a stateless web UI over the exact D-Bus and Polkit contract used by `systemctl`. Kubernetes projects `kubectl`, dashboards, and GitOps controllers through one API Server. Even a desktop GUI bundled with local Services opens a separate `PEER_ROLE_CLIENT` connection and never invokes Service mutations in-process.

The MCP specification (`2025-03-26` to `2026-07-28`) standardizes `tools/list`, `notifications/tools/list_changed`, `server/discover`, Draft 2020-12 `inputSchema`/`outputSchema`, `tools/call`, and Tool Annotations (`readOnlyHint`, `destructiveHint`, `idempotentHint`, `openWorldHint`). Follow the MCP spec's boundary: treat Tool Annotations strictly as untrusted UX hints, never as authorization.

| Layer | Canonical Contract ([spec/capability_manifest.schema.json](spec/capability_manifest.schema.json)) | UI Projection | CLI Projection | MCP Projection (Agents) | Automation / Hardware |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **Discovery** | `Discover` + `GetManifest` (Draft 2020-12) | Panels via `surface_hints.ui.section` | `ctl <svc> <subcmd> --help` | `tools/list`, `server/discover`, `list_changed` | Map to `(service_id, method)` |
| **Execution** | `Invoke(service_id, method, payload_json, key)` | Button calls `Invoke` | `ctl ... --json` calls `Invoke` | `tools/call` calls `Invoke` | Trigger calls `Invoke` (`reaction_depth`) |
| **Output** | Typed `output_schema` + `WatchState` | Reactive `WatchState` view | JSON `stdout`, logs `stderr`, exit codes | `content` + `structuredContent` | LED, haptic, or webhook state |
| **Safety** | `risk_tier`, `reversibility`, `default_approval` | Confirm or WebAuthn modal | TTY or `--approval-token-stdin` | Annotations + URL Elicitation | Blocked if `approval_mode != NONE` |

### 8.2 Ergonomics Without Semantic Drift and Bijective MCP Naming

Execution semantics stay singular inside the Brain while `surface_hints` (`ui`, `cli`, `mcp`) adapt presentation per Surface. That prevents both shadow logic and raw API dumps.

- **Bijective LLM-API-Safe MCP Naming:** Frontier LLM APIs enforce `^[a-zA-Z0-9_-]{1,64}$` and reject dots (`.`). [spec/capability_manifest.schema.json](spec/capability_manifest.schema.json) forbids `_` in `service_id` (`maxLength: 30`) and `__` in `method` (`maxLength: 32`). Because `30 + 2 + 32 = 64`, projecting every command as `<service_id '.' -> '_'>__<method>` (for example, `acme_billing__create_credit_note`) stays collision-free and strictly within the 64-character ceiling.
- **Preventing Context Rot:** Oversized tool catalogs burn attention budget and trigger the distractor decay detailed in Section 2.1. Cap `description` at `<= 256` chars and `mcp.tool_summary` at `<= 160` chars. Call `Discover(include_schemas=false)` plus `server/discover`, and emit `notifications/tools/list_changed` on catalog updates.
- **Macros and CLI Hygiene:** Build multi-service workflows as Orchestrator Services behind the Brain so all Surfaces share them. Never pass secrets or approval tokens on CLI `argv` (`ps`/history leaks); use `--approval-token-stdin`, env vars, or TTY prompts.

Excerpted command projection from [spec/example_service_manifest.json](spec/example_service_manifest.json) (omitting `input_schema` and `output_schema` for brevity):

```json
{
  "method": "purge_tenant_ledger",
  "description": "Irreversibly erase a closed tenant's billing ledger and archive tombstones after compliance hold expiry.",
  "idempotent": true,
  "since_version": "2.4.0",
  "deprecated": false,
  "governance": {
    "risk_tier": "DESTRUCTIVE_ADMIN",
    "reversibility": "IRREVERSIBLE",
    "required_scopes": ["billing:tenants:purge"],
    "default_approval": "STEP_UP_HUMAN",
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
        "ctl acme.billing purge-tenant --tenant-id tnt_42 --compliance-ticket-ref COMP-812 --confirm-tenant-id tnt_42 --approval-token-stdin"
      ]
    },
    "mcp": {
      "tool_summary": "Irreversibly purge a closed tenant ledger (requires out-of-band human step-up approval).",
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

### 8.3 Zero Local UI Bypass and the Strict Fail-Closed Rule

If a connected `Invoke` or `ConfigSet` fails or times out, the Surface must never replay that mutation locally. A post-send timeout is ambiguous because the Brain may already have committed. Local fallback violates AWS Builders' Library (*Avoiding Fallback*), bypasses policy and audit, and causes double mutations.

Operational mutations fail closed when the Brain is unreachable. Exactly 3 narrow exceptions run without a live Brain:

1. **CLI Bootstrap and Recovery:** Host plumbing (`start`, `stop`, `status`, `doctor`, `auth/login`, `version/upgrade`, DB-driver-free `rollback`).
2. **Service Offline LKG Boot:** Read-only boot from a `0600` LKG disk cache (Static Stability), then Brain-wins reconciliation on reconnect.
3. **Stateless Hardware Fail-Safes:** Declared input fallback - such as a USB keypad reverting to OS HID `F13-F15` after `1,500 ms` of host-link loss - never replaying stateful mutations.

On timeout, Surfaces enter `RECONCILING` and query `GetOperation` or `WatchState`:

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

  AWAITING_APPROVAL --> IN_FLIGHT : Resubmit bound approval_token
  AWAITING_APPROVAL --> REJECTED : Denied or 300s TTL expired

  RECONCILING --> CONFIRMED : Operation SUCCEEDED
  RECONCILING --> REJECTED : Operation FAILED or REFUSED
  RECONCILING --> IN_FLIGHT : Absent and idempotent true using SAME key
  RECONCILING --> HALTED_STALE : Non-idempotent or Brain down

  CONFIRMED --> [*]
  REJECTED --> [*]
  HALTED_STALE --> [*]
```

*Diagram 8: Surface Ambiguous-Timeout State Machine (Zero Local Fallback).*

### 8.4 Tier 5 Control Parity Verification in CI

Add a Tier 5 Control Parity suite alongside Tiers 1-4 so parity never drifts. CI inventories every UI action, CLI subcommand, MCP tool, and Brain command into 5 evidence states:

- **`verified`:** Replay via UI, CLI, and MCP proves identical `(service_id, method)`, post-state hash, policy decision, and `AuditRecord`.
- **`declared-only`:** Mapped in metadata without replay proof (CI fails on new entries).
- **`missing`:** Exists on one Surface without a Brain RPC or peer mapping (CI hard-fails).
- **`blocked`:** Verified platform limit with issue link, owner, and expiry date.
- **`non-action`:** Ephemeral local presentation (window resize, `--color`), reviewed to block hidden mutations.

**Brownfield Debt Ratchet:** Freeze legacy gaps in a SHA-256 checksummed `parity-debt.lock` file; CI permits debt only to shrink. Run isolated multi-surface replay across this 14-case scenario matrix. *Profile scope:* Start with scenarios 1-5 plus `parity-debt.lock` on your first multi-surface PR, then expand to all 14 scenarios as you add live config convergence, circuit breakers, and HA failover.

| # | Scenario | Required Assertion Across UI, CLI & MCP |
| :---: | :--- | :--- |
| **1** | Happy-path mutation | Identical receipt, post-state hash, and `AuditRecord`. |
| **2** | Normalized no-op repeat | `no_op = true`, `0` new revisions, `0` pushes. |
| **3** | Unauthorized principal | `ERROR_CODE_POLICY_DENIED`, `0` mutations, denial audited. |
| **4** | Concurrent CAS conflict | Stale `expected_rev` returns `ERROR_CODE_CAS_CONFLICT`. |
| **5** | Lost commit reply retry | Same `idempotency_key` hits Idempotency-Before-CAS; `0` duplicates. |
| **6** | Reused key, changed args | `ERROR_CODE_IDEMPOTENCY_MISMATCH`; `0` mutations. |
| **7** | Ambiguous non-idempotent toggle | `RECONCILING` via `GetOperation`; zero blind replay or local fallback. |
| **8** | Service refusal (`OUTCOME_NACK`) | Marks `REFUSED`, keeps LKG, never shows "Applied". |
| **9** | Monotonic `ConfigUndo` | Commits restored snapshot at `current_rev + 1`; fleet converges. |
| **10** | Staggered peers / stale heartbeat | Marks `UNKNOWN` (`all_required_converged = false`), never `APPLIED`. |
| **11** | Brain outage (connected Surface) | Fail-closed stop, stale banner, zero local fallback. |
| **12** | Single-Service outage | Failing Service opens breaker (`ERROR_CODE_CIRCUIT_OPEN`); peers stay healthy. |
| **13** | `brain_epoch` reset | `WatchState` emits `resnapshot_required = true`; clean rebuild. |
| **14** | Live manifest update | `catalog_revision` advances, MCP emits `list_changed`, stale catalog rejected. |

**Mandatory Anti-False-Green Meta-Check:** Weak comparators produce false green builds. Tier 5 CI must run a negative meta-test injecting 1 synthetic duplicate effect and assert that the parity comparator fails red.

### 8.5 Top Failure Modes and Section 8 Adoption Checklist

| Failure Mode | What Breaks Under Load or Agents | Mechanical Guardrail |
| :--- | :--- | :--- |
| **1. "Offline Convenience" Fallback** | UI catches a timeout and mutates locally, causing double effects and policy bypass. | Zero domain mutation code in Surfaces; `PEER_ROLE_CLIENT` only; `RECONCILING` flow. |
| **2. Fat MCP Adapter & Catalog Bloat** | MCP hides bespoke logic or dumps 200 tools into context, triggering Context Rot. | Stateless MCP projection, `<= 160` char summaries, `server/discover`, Orchestrator Services. |
| **3. Annotations Used as AuthZ** | Trusting `readOnlyHint` or `destructiveHint` lets mislabeled tools run destructive actions. | Treat annotations as UX hints only; enforce Brain DB policy on every `Invoke`. |

**Section 8 Adoption Checklist:**

- [ ] UI, CLI, MCP, and Automation connect strictly as `PEER_ROLE_CLIENT` with zero DB driver imports.
- [ ] MCP names follow `<service_id '.' -> '_'>__<method>` (`^[a-zA-Z0-9_-]{1,64}$`); CLI bans secrets on `argv`.
- [ ] Chaos test injects `DEADLINE_EXCEEDED` post-commit and confirms `GetOperation`/`WatchState` reconciliation with zero local fallback.
- [ ] Tier 5 CI runs all 14 scenarios, enforces 5 evidence states + `parity-debt.lock`, and passes the duplicate-effect meta-check.

---

## 9. Permissioned Agentic Governance

Prompts can't enforce authorization because untrusted inputs routinely hijack model instructions. Authorization must execute deterministically inside the Brain in `< 1 ms`, strictly outside the LLM loop. Combine dual-principal identity (`sub` + `act`), a DB-enforced policy floor, OPA or Cedar privilege intersection, cryptographic step-up approvals, and immutable dual-principal audit logs.

### 9.1 Threat Model: Stopping Excessive Agency Outside the LLM Loop

OWASP LLM Top 10 (`LLM06:2025` / `LLM03:2026` - *Excessive Agency*) links breaches to excessive functionality, permissions, and autonomy. OWASP Agentic Top 10 adds `ASI02` (Tool Misuse), `ASI03` (Identity and Privilege Abuse / confused deputy), and `ASI08` (Cascading Failures).

Capability-Based Security (Dennis & Van Horn, 1966) and attribute-based access control (NIST SP 800-162) place a non-bypassable policy monitor on the execution boundary. Even a fully prompt-injected agent hits a deterministic deny inside the Brain before any Service runs.

### 9.2 Dual-Principal Identity Across All Three Scaling Profiles

Every RPC resolves a verified `PrincipalContext` before routing. Promoting from Profile 1 to Profile 3 is a Two-way door at the adapter layer because the wire contract ([spec/control_plane.proto](spec/control_plane.proto)) never changes:

```protobuf
message PrincipalContext {
  string sub = 1;                 // Delegating human principal (OIDC `sub` or local owner ID)
  string act = 2;                 // Acting agent/workload identity (RFC 8693 `act`, SPIFFE ID, or key ID)
  repeated string sub_roles = 3;  // Human IdP roles/groups (e.g., "finance.admin")
  repeated string act_scopes = 4; // Scopes granted to the acting agent/surface itself
  string audience = 5;            // RFC 8707 verified `aud` bound to this Brain/target service
  string auth_method = 6;         // "OIDC_XAA" | "RFC8693_EXCHANGE" | "SCOPED_API_KEY" | "LOCAL_PEERCRED"
  string tenant_id = 7;           // Multi-tenant isolation boundary ("local" in single-host mode)

  // Non-halting wire evolution demonstration: retired fields remain reserved forever.
  reserved 90 to 99;
  reserved "legacy_shared_secret", "raw_bearer_token";
}
```

Three credential modes populate `PrincipalContext`:

- **Local Peer Credentials (Profile 1):** Kernel `SO_PEERCRED` or `audit_token_t` plus binary signature bind the local owner while reserving identical wire hooks from Day 1.
- **Scoped API Keys (Profile 2 - Headless):** Store Argon2id or SHA-256 hashes in `brain_control.api_keys` (`key_hash`, `owner_sub`, `agent_act`, `allowed_services`, `allowed_commands`, `max_risk_tier`, `rate_limit_rpm`, `expires_at`, `revoked_at`; SQL schema in [spec/adoption-templates.md](spec/adoption-templates.md)). Wildcard `*` agent allowlists are forbidden by default.
- **Enterprise Mode (Profile 3 - Preferred):** Combine OIDC Core 1.0, OAuth 2.1, RFC 8707 (`aud` binding; cross-audience fails closed), RFC 9728 (MCP Protected Resource Metadata), and RFC 8693 (`act` delegation). Add Okta Cross App Access (XAA) / ID-JAG (`draft-ietf-oauth-identity-assertion-authz-grant`) for cross-app delegation. Delegated JWTs expire in `<= 15 min`, ending static keys and enabling central revocation.

### 9.3 Service-Declared Floor, Central DB Ratchet and Privilege Intersection

Every manifest command declares five `governance` fields: `risk_tier`, `reversibility`, `required_scopes`, `default_approval`, and `data_classification`. On registration, the Brain writes `declared_risk_tier` into `brain_control.command_policies` as the floor. Admins can ratchet overrides stricter centrally without redeploying Services. A Rung-1 SQL `CHECK` constraint blocks downgrades inside the DB itself (verbatim from [spec/adoption-templates.md](spec/adoption-templates.md)):

```sql
-- Governance Table A: Centralized per-command policy ratchet (manifest floor <= effective override).
CREATE TABLE command_policies (
  service_id          TEXT NOT NULL,
  method              TEXT NOT NULL,
  declared_risk_tier  TEXT NOT NULL CHECK (
    declared_risk_tier IN ('READ_ONLY', 'LOW_MUTATION', 'HIGH_MUTATION', 'DESTRUCTIVE_ADMIN')
  ),
  effective_risk_tier TEXT NOT NULL CHECK (
    effective_risk_tier IN ('READ_ONLY', 'LOW_MUTATION', 'HIGH_MUTATION', 'DESTRUCTIVE_ADMIN')
  ),
  required_roles      TEXT[] NOT NULL,
  approval_mode       TEXT NOT NULL CHECK (
    approval_mode IN ('NONE', 'STEP_UP_HUMAN', 'DUAL_APPROVAL')
  ),
  agent_allowed       BOOLEAN NOT NULL DEFAULT TRUE,
  policy_expr_ref     TEXT,                      -- Optional OPA/Cedar rule ID
  policy_version      BIGINT NOT NULL DEFAULT 1,
  updated_at          TIMESTAMPTZ NOT NULL,
  PRIMARY KEY (service_id, method),
  CHECK (
    (CASE effective_risk_tier
      WHEN 'READ_ONLY' THEN 1
      WHEN 'LOW_MUTATION' THEN 2
      WHEN 'HIGH_MUTATION' THEN 3
      WHEN 'DESTRUCTIVE_ADMIN' THEN 4
    END) >=
    (CASE declared_risk_tier
      WHEN 'READ_ONLY' THEN 1
      WHEN 'LOW_MUTATION' THEN 2
      WHEN 'HIGH_MUTATION' THEN 3
      WHEN 'DESTRUCTIVE_ADMIN' THEN 4
    END)
  )
);

-- Governance Table B: Single-use, args-bound step-up HITL approval tokens (blocks TOCTOU & replay).
CREATE TABLE approval_requests (
  approval_id           TEXT PRIMARY KEY,
  service_id            TEXT NOT NULL,
  method                TEXT NOT NULL,
  requester_sub         TEXT NOT NULL,
  requester_act         TEXT NOT NULL,
  canonical_args_sha256 TEXT NOT NULL,
  token_sha256          TEXT UNIQUE,
  required_approvers    INTEGER NOT NULL DEFAULT 1 CHECK (required_approvers IN (1, 2)),
  status                TEXT NOT NULL CHECK (
    status IN ('PENDING', 'APPROVED', 'DENIED', 'EXPIRED', 'CONSUMED')
  ),
  approver_sub          TEXT,
  second_approver_sub   TEXT,
  expires_at            TIMESTAMPTZ NOT NULL,
  consumed_at           TIMESTAMPTZ,
  created_at            TIMESTAMPTZ NOT NULL,
  CHECK (second_approver_sub IS NULL OR (approver_sub IS NOT NULL AND second_approver_sub <> approver_sub)),
  CHECK (
    status NOT IN ('APPROVED', 'CONSUMED')
    OR (approver_sub IS NOT NULL AND (required_approvers = 1 OR second_approver_sub IS NOT NULL))
  )
);
```

**Privilege Intersection Invariant:** Embedded OPA (Rego) or AWS Cedar enforces:

$$\text{EffectivePermissions} = \text{Permissions}(\text{sub}) \cap \text{Permissions}(\text{act}) \cap \text{DBPolicy}(\text{service\_id}, \text{method})$$

This eliminates confused-deputy abuse (`ASI03`). An agent never exceeds its human's roles, and an admin human never grants an agent unilateral `DESTRUCTIVE_ADMIN` execution.

```rego
package controlplane.authz

default decision := {"allow": false, "require_approval": false, "reason": "default_deny"}

# Setting agent_allowed = false blocks acting agents while still allowing direct human UI/CLI calls.
agent_or_human_allowed if { not input.principal.is_agent }
agent_or_human_allowed if { input.policy.agent_allowed }

decision := {"allow": true, "require_approval": false, "reason": "policy_allow"} if {
  agent_or_human_allowed
  input.policy.effective_risk_tier in {"READ_ONLY", "LOW_MUTATION"}
  input.policy.approval_mode == "NONE"
  every s in input.command.required_scopes { s in input.principal.act_scopes }
  some r in input.policy.required_roles; r in input.principal.sub_roles
}

needs_step_up if { input.policy.effective_risk_tier in {"HIGH_MUTATION", "DESTRUCTIVE_ADMIN"} }
needs_step_up if { input.policy.approval_mode in {"STEP_UP_HUMAN", "DUAL_APPROVAL"} }

decision := {"allow": false, "require_approval": true, "reason": "step_up_required"} if {
  agent_or_human_allowed; needs_step_up
  every s in input.command.required_scopes { s in input.principal.act_scopes }
  some r in input.policy.required_roles; r in input.principal.sub_roles
  not valid_bound_approval(input.approval_token, input.command, input.canonical_args_sha256, input.policy.approval_mode)
}

decision := {"allow": true, "require_approval": false, "reason": "approved_step_up"} if {
  agent_or_human_allowed; needs_step_up
  every s in input.command.required_scopes { s in input.principal.act_scopes }
  some r in input.policy.required_roles; r in input.principal.sub_roles
  valid_bound_approval(input.approval_token, input.command, input.canonical_args_sha256, input.policy.approval_mode)
}
```

### 9.4 Step-Up HITL Approvals and Mandatory MCP URL-Mode Elicitation

When policy returns `require_approval`, the Brain persists an `approval_requests` row (`300 s` TTL, bound to `canonical_args_sha256`). It then returns `FAILED_PRECONDITION` (`ERROR_CODE_APPROVAL_REQUIRED`) with `ApprovalChallengeDetail` ([spec/control_plane.proto](spec/control_plane.proto)):

```protobuf
message ApprovalChallengeDetail {
  string approval_id = 1;
  string approval_url = 2;            // Out-of-band IdP/Brain confirmation endpoint
  ElicitationMode elicitation_mode = 3;
  google.protobuf.Timestamp expires_at = 4;
  string diff_preview = 5;            // Redacted human-readable preview of the proposed effect
  string canonical_args_sha256 = 6;   // SHA-256 hex digest binding approval_token to exact args
  RiskTier effective_risk_tier = 7;
  uint32 required_approvers = 8;      // 1 for STEP_UP_HUMAN, 2 for DUAL_APPROVAL
}
```

Each Surface handles the challenge without leaking credentials:

- **UI and CLI:** UI opens a native modal (WebAuthn for `DESTRUCTIVE_ADMIN`). CLI prompts a TTY or prints `approval_url`, then reads the token via `--approval-token-stdin` (never `argv`).
- **Mandatory MCP URL-Mode Elicitation:** MCP invokes `ELICITATION_MODE_URL_OUT_OF_BAND` to direct humans to the trusted approval page. Form-mode elicitation is forbidden for credentials, secrets, payments, and `DESTRUCTIVE_ADMIN` step-ups so sensitive inputs never enter LLM context.
- **Anti-TOCTOU and Dual Approval:** Prevent time-of-check to time-of-use (TOCTOU) tampering and single-approver bypasses inside the database. For `DUAL_APPROVAL` (`required_approvers = 2`), SQL `CHECK` constraints enforce two distinct approvers (`second_approver_sub <> approver_sub`). On retry, the Brain checks `canonical_args_sha256` and marks the single-use token `CONSUMED` before dispatch.

### 9.5 Immutable Dual-Principal Audit Trail and Untrusted Plugin Hygiene

Every `ALLOW`, `DENY`, `APPROVAL_REQUIRED`, and `APPROVED_STEP_UP` decision appends an `AuditRecord` ([spec/control_plane.proto](spec/control_plane.proto)) to WORM `brain_telemetry.audit_events`. Each record captures four field groups:

- **Correlation:** `trace_id` and `brain_epoch` linking the decision to live traces and state epochs.
- **Principals and Surface:** `sub`, `act`, `auth_method`, and `surface_kind` proving who delegated and who acted.
- **Target and Payload Proof:** `service_id`, `method`, `effective_risk_tier`, `args_sha256`, and `args_redacted_json`.
- **Policy and Approval Outcome:** `policy_version`, `decision`, `approval_id`, `approver_sub`, and `second_approver_sub`.

**Untrusted Plugin Hygiene:** Third-party plugins and external MCP connectors default to disabled. Activation requires an admin allowlist plus a pinned version or immutable digest. Before projecting untrusted tool text into agent context, the Brain strips invisible Unicode bidi/tag characters and ANSI escapes. It then tags external payloads strictly as untrusted data.

```mermaid
flowchart TD
  REQ["Surface or Agent RPC (UI, CLI, MCP, Automation)"] --> AUTHN["1. Brain AuthN: Verify PrincipalContext (sub, act, aud)"]
  AUTHN -->|"Invalid token or wrong aud"| DENY["Fail Closed: ERROR_CODE_POLICY_DENIED"]
  AUTHN -->|"Verified identity"| FLOOR["2. Load command_policies (SQL floor: effective >= declared)"]
  FLOOR --> POLICY["3. Deterministic OPA or Cedar Engine (Outside LLM Loop)"]
  POLICY -->|"Privilege Intersection: sub AND act AND DBPolicy"| DEC{"Policy Decision"}
  DEC -->|"DENY"| DENY
  DEC -->|"ALLOW"| DISP["5. Dispatch to Owning Service"]
  DEC -->|"APPROVAL_REQUIRED"| CHAL["4. Create approval_requests (300s TTL, canonical_args_sha256)"]
  CHAL --> HITL["Out-of-Band HITL (UI Modal, CLI stdin, MCP URL Elicitation)"]
  HITL -->|"1 or 2 distinct approvers sign"| CONSUME["Atomically Consume Single-Use approval_token"]
  HITL -->|"Denied or expired"| INVALID["Fail Closed: ERROR_CODE_APPROVAL_INVALID"]
  CONSUME -->|"Hash and actor verified"| DISP
  CONSUME -->|"Args mismatch or replay"| INVALID
  DISP --> AUDIT["6. Append AuditRecord to brain_telemetry.audit_events"]
  DENY --> AUDIT
  INVALID --> AUDIT
```

*Diagram 9: Deterministic Dual-Principal Governance Pipeline (Outside the LLM Loop).*

### 9.6 Top Failure Modes and Section 9 Adoption Checklist

| Failure Mode | What Breaks Under Load or Agents | Mechanical Guardrail |
| :--- | :--- | :--- |
| **1. Prompt Rules + Ambient Keys (`LLM06`/`ASI03`)** | Prompt injection ignores prose rules and invokes destructive verbs using static admin keys. | OPA/Cedar outside LLM loop, `sub` intersect `act` intersect `DBPolicy`, `<= 15 min` RFC 8707 JWTs. |
| **2. Approval TOCTOU & Replay** | Human approves `$10`; compromised agent reuses `approval_token` for `$10,000` or replays it. | Bind token to `canonical_args_sha256` and `(service_id, method, exp)`; atomic single-use `CONSUMED`. |
| **3. Secrets in MCP Form Elicitation** | Capturing MFA codes or passwords in an LLM-visible form leaks secrets into transcripts. | Mandatory `ELICITATION_MODE_URL_OUT_OF_BAND` for auth, payments, and `DESTRUCTIVE_ADMIN`. |

**Section 9 Adoption Checklist:**

- [ ] CI rejects manifest commands missing `risk_tier`, `reversibility`, `required_scopes`, `default_approval`, or `data_classification`.
- [ ] SQL `CHECK` constraints reject floor downgrades, single-approver `DUAL_APPROVAL`, duplicate approvers, and `CONSUMED` with `NULL` approver.
- [ ] Policy tests prove Privilege Intersection (`sub` intersect `act` intersect `DBPolicy`) across read and destructive verbs.
- [ ] Approval tests prove tampered args (`canonical_args_sha256` mismatch), replayed tokens, and expired tokens fail closed.
- [ ] 100% of decisions log dual-principal `AuditRecord` rows (including `second_approver_sub`) to WORM `brain_telemetry.audit_events`.
- [ ] External plugins default to disabled; tests verify Unicode bidi/tag and ANSI stripping before agent context projection.

---

## 10. Non-Halting Versioning, Unified Telemetry, and Built-In Performance Metrics

Independent services break down if minor version drift halts the fleet, if logs scatter across surfaces, or if performance stays invisible. The Brain keeps mixed-minor fleets online using six separate clocks, additive wire rules, and zero-drop upgrades. It pairs that uptime with OpenTelemetry ingestion, fail-closed input privacy, byte-capped log and audit queries, and built-in performance metrics whose detailed probes compile out to zero cost in release builds.

### 10.1 Six Independent Clocks and Non-Halting SemVer Handshake

Never reuse one version number for two unrelated jobs. Mixing protocol versions, config revisions, and stream offsets corrupts state during rolling upgrades. Every Brain and Service tracks six independent clocks, each with its own monotonic rule:

| Clock | Format / Type | What It Orders | Mismatch Rule |
| :--- | :--- | :--- | :--- |
| **`protocol_version`** | SemVer 2.0.0 (`1.3.0`) | Nerves wire compatibility between peer and Brain. | Same major stays online at `min(peer, brain)`; major mismatch fails closed. |
| **`catalog_revision`** | `uint64` (per Brain) | Live registry snapshots across registered manifests. | Advances on manifest updates; stale `expected_catalog_revision` fails before dispatch (`ERROR_CODE_STALE_CATALOG_REVISION`). |
| **`schema_version`** | SemVer / DB `user_version` | Manifest schema or storage table layout. | Guarded by `db-versions.json`; downgrading a binary against a newer schema fails closed. |
| **`config_rev`** | `uint64` (per env, service, doc) | Kleppmann fencing token for live config snapshots. | Strictly monotonic; `ConfigUndo` writes `R + 1`; Services ignore `pushed_revision <= applied_revision`. |
| **`(brain_epoch, seq)`** | `uint64` pair (SQL `history_generation` stores `brain_epoch`) | Commit order for `WatchState` and `events` rings. | Advances on Brain restart or leader change; gaps or lag set `resnapshot_required = true`. |
| **`instance_epoch`** | `uint64` (per `instance_id`) | Restarts of one running Service process. | Advances on every boot; fences stale heartbeats and out-of-order `observations`. |

Following Kubernetes' version skew policy, minor drift is routine during rolling updates. Demanding identical `X.Y.Z` binaries turns an independent microsystem back into a lockstep monolith. Every `ControlSession` opens with a SemVer 2.0.0 handshake defined in [spec/control_plane.proto](spec/control_plane.proto):

```protobuf
enum SkewStatus {
  SKEW_STATUS_UNSPECIFIED = 0;
  SKEW_STATUS_EXACT = 1;
  SKEW_STATUS_MINOR_BEHIND = 2;   // Peer < Brain (same major) -> stay online at peer minor
  SKEW_STATUS_MINOR_AHEAD = 3;    // Peer > Brain (same major) -> stay online at brain minor
  SKEW_STATUS_MAJOR_MISMATCH = 4; // Peer.major != Brain.major -> fail closed
}

message VersionSkewDetail {
  string peer_protocol_version = 1;
  string brain_protocol_version = 2;
  string negotiated_protocol_version = 3; // min(peer, brain) on same major; empty on mismatch
  SkewStatus skew_status = 4;
  repeated string active_features = 5;    // Intersection(peer.features, brain.features)
  string advisory_message = 6;
}
```

The handshake resolves version skew into three outcomes:

- **Exact match (`SKEW_STATUS_EXACT`):** Peer and Brain share identical major and minor versions and enable all shared features.
- **Minor skew (`SKEW_STATUS_MINOR_BEHIND` or `SKEW_STATUS_MINOR_AHEAD`):** The peer stays online at `min(peer, brain)` using `peer.features ∩ brain.features`. The Brain surfaces `skew_status` and `skew_advisory` in `Discover` and `GetManifest` (plus `advisory_message` in `HandshakeResponse.version_skew`), while `grpc.health.v1` remains `SERVING` without halting traffic.
- **Major mismatch (`SKEW_STATUS_MAJOR_MISMATCH`):** The Brain fails closed with `FAILED_PRECONDITION` (`ERROR_CODE_INCOMPATIBLE_MAJOR_VERSION`) and returns `VersionSkewDetail` naming the required upgrade.

Surfaces apply the same feature intersection at runtime. A Surface projects only commands in `active_features` and labels newer optional verbs with a non-fatal upgrade badge.

### 10.2 Additive Wire Evolution and Zero-Drop Brain Upgrades

Non-halting skew works only when older and newer peers parse each other's frames safely. CI runs `buf breaking` and schema diffs to enforce four additive-only rules:

1. **Freeze numeric tags forever:** Never renumber or reuse a Protobuf tag within a major version. Lock retired tags and names with `reserved`, as `PrincipalContext` and `InvokeRequest` do for tags `90 to 99` in [spec/control_plane.proto](spec/control_plane.proto).
2. **Keep `proto3` enums open:** Reserve `0` for `*_UNSPECIFIED` in every enum. Decoders keep unrecognized integers as unknown values rather than panicking.
3. **Retain unknown extension data:** Protobuf relays preserve unknown wire fields intact. JSON decoders keep `^x-` keys ([spec/capability_manifest.schema.json](spec/capability_manifest.schema.json)) in an `extra` map and decode unknown string discriminators into `Unknown(string)`.
4. **Version breaking payloads cleanly:** New optional fields carry safe defaults. Narrowing or removing a required field creates a new method (`list_invoices_v2`) while deprecating the old one.

Brain restarts must also leave live Services and open streams running. Modeled on `systemd` `Manager.Reexecute()` and Envoy graceful draining, a zero-drop upgrade runs four steps:

1. **Broadcast drain:** The Brain flips `grpc.health.v1` to `NOT_SERVING`. It sends `BrainDraining { brain_epoch, drain_deadline_ms, reconnect_jitter_ms, reason }` over every active `ControlSession`.
2. **Finish accepted RPCs:** The Brain rejects new mutating `Invoke` and `ConfigSet` calls with `UNAVAILABLE` (`ERROR_CODE_BRAIN_DRAINING`) plus retry backoff. Already-accepted RPCs run to completion up to `drain_deadline_ms`.
3. **Hand off traffic cleanly:** On one host (Profile 1), `systemd` or `launchd` keeps the listening `AF_UNIX` FD open across the new Brain `exec`, dropping zero queued connections. In HA clusters (Profiles 2 and 3), the L7 gRPC load balancer drains the departing stateless Brain replica cleanly.
4. **Reconnect under Static Stability:** Running Services stay on Last-Known-Good (LKG) config, and active `OpenStream` data channels never drop. Peers reconnect after randomized jitter, receive the new `brain_epoch`, and call `WatchState({brain_epoch, since_seq})`, where the epoch jump forces `resnapshot_required = true`.

### 10.3 Unified Telemetry, Input Privacy, and Deterministic Replay

Agents can't debug systems whose telemetry they can't read. Humans can't audit agents whose prompts stay detached from backend mutations. The Brain unifies logging, tracing, and replay across polyglot Services through five controls.

**OTLP over gRPC ingestion (`:4317` or UDS):** Services and Surfaces emit standard OTLP (`opentelemetry.proto.collector.{trace,metrics,logs}.v1.*`: `TraceService`, `MetricsService`, `LogsService`) using the OTel Structured Logs Data Model. The collector writes to the isolated `brain_telemetry` store and returns OTLP Partial Success (`rejected_spans`, `rejected_log_records`) so one bad record never drops a valid batch.

**W3C Trace Context and GenAI spans:** Every Surface generates a W3C `traceparent` (`00-<trace_id>-<span_id>-01`) and attaches it to gRPC metadata. The Brain propagates `traceparent` into `InvokeDispatch`, `ConfigPush`, `StateDelta`, and `audit_events`. Agent Surfaces attach OTel GenAI Semantic Conventions (`gen_ai.system`, `gen_ai.request.model`, `gen_ai.operation.name`, `gen_ai.tool.name`, `gen_ai.usage.input_tokens`, `gen_ai.usage.output_tokens`), tying each LLM tool decision straight to policy checks and Service mutations.

**Byte-capped Brain queries (`QueryLogs`, `QueryAudit`, and `QueryMetrics`):** Primitive 4 exposes `ControlPlane.QueryLogs`, `ControlPlane.QueryAudit`, and `ControlPlane.QueryMetrics` (Section 10.4) behind the Section 9 policy engine. The server clamps every reply to `max_records <= 200` (or `limit <= 200` metric series) and `max_bytes <= 32,768` (`32 KiB`), setting `truncated_by_byte_budget = true` (or `truncated = true`) with a pagination cursor. That ceiling prevents large stack traces or metric dumps from pushing a debugging agent out of its Smart Zone into Context Rot.

**Fail-closed input privacy and two-stage scrubbing:** Raw keystrokes, passwords, terminal PTY `stdin`, clipboard contents, and raw audio never enter telemetry. The ingestion gate rejects any `raw_input` log class fail-closed with `INVALID_ARGUMENT` (`ERROR_CODE_PROHIBITED_LOG_CLASS`). Emitting SDKs scrub ANSI codes, PII, and secret prefixes (`sk-`, `ghp_`, `AKIA`, `xoxb-`, `-----BEGIN`, `Bearer `) at the edge. The Brain scrubs every record again before persistence and before serving queries.

**Deterministic wire replay (`ReplayStep`):** The Brain optionally records sanitized control frames into a bounded flight-recorder ring using `ReplayStep` (`step_index`, `virtual_time_ms`, `traceparent`, `InvokeRequest | ConfigPush | StateDelta`, `expected_response_sha256`). CLI replay tools and live UI inspectors share one pure `step(state, event)` reducer over these frames. Engineers and coding workers export failing traces and replay them inside Tier 3 deterministic simulations in milliseconds.

### 10.4 Built-In Standardized Performance Metrics (Always-On Key Metrics vs. Compile-Out Probes)

Standardized performance measurement belongs built in beside consolidated logging from Day 1, not bolted on after a slowdown hits production. Mirroring compile-time log levels, keep low-overhead key operational metrics always compiled in production while compiling detailed stage and hot-loop probes out to zero-sized no-ops in default release builds.

**Why built-in performance metrics matter for both agents and designers:**

- **Agents need hard before/after proof:** A Worker rewriting or tuning a Service (Section 5.4) cannot prove an optimization worked without standardized before/after latency, error, and saturation baselines queryable directly through the Brain.
- **Designers and operators need behavioral facts, not anecdotes:** Hard telemetry shows which user actions feel sluggish, which flows stall in `RECONCILING`, and which risk tiers create step-up approval friction. Those signals feed straight into Daily Audits (Section 2.3) and vertical-slice tickets (Section 3.1).
- **Zero runtime tax stops teams from skipping hot paths:** When detailed profiling stays behind runtime `if` checks or slows tight loops, engineers avoid instrumenting parsers, audio engines, and renderers. Compile-time elision removes that penalty completely in default release builds.

#### Compile-Time Metric Tiers (Mirroring Log Levels)

Split every measurement into three compile-time tiers so always-on visibility never collides with hot-path speed:

| Metric Tier | Build Behavior | What It Measures | Overhead & Operational Purpose |
| :--- | :--- | :--- | :--- |
| **Tier 0: Key Operational Metrics (`METRIC_TIER_KEY_ALWAYS_ON`)** | Always compiled in release and dev builds. | RPC p50/p95/p99 latency, error/NACK/timeout rates, circuit-breaker trips, config convergence lag, dropped-event (`*.lagged`) counts, memory/DB caps. | Low bounded cardinality; stays active in production so agents, designers, and alerts always see live health. |
| **Tier 1: Detailed Stage Probes (`METRIC_TIER_DETAIL_COMPILE_OUT`)** | Zero-sized no-op in default release; enabled via build flag (`--features perf-metrics`, build tags). | Per-stage timing breakdown (parse, policy eval, DB query, serialization), lock contention, and cache hit ratios. | Zero runtime cost in release binaries; active in dev, CI benchmarks, and opt-in canary profiling builds. |
| **Tier 2: Hot-Loop Rollups (`METRIC_TIER_TRACE_COMPILE_OUT`)** | Zero-sized no-op in default release; enabled via trace or perf build flag. | High-frequency (60-120 Hz) render, audio, or parser inner-loop microsecond spans aggregated into lock-free ring rollups (`MetricRollup`). | Zero runtime cost in release; zero heap allocations and zero idle-reactor wakeups even when compiled in. |

#### Zero-Cost Compile-Out Idioms (Polyglot)

Every mainstream systems and application language supports compile-time elision for Tier 1 and Tier 2 probes without scattering `#ifdef` noise across business logic:

| Language | Compile-Time Switch | Zero-Cost Release Idiom | CI Release Gate |
| :--- | :--- | :--- | :--- |
| **Rust** | `#[cfg(any(debug_assertions, feature = "perf-metrics"))]` | Zero-sized `MetricSpan` / `MetricRollup` (`const _: () = assert!(size_of::<MetricSpan>() == 0);`) with `#[inline(always)]` no-ops. | Compile-time size assertion + symbol check on `--release`. |
| **Go** | `//go:build perfmetrics` vs. `//go:build !perfmetrics` | Empty struct (`type MetricSpan struct{}`) whose empty methods inline away to zero instructions. | `go tool nm` verifies probe symbols are absent in release binary. |
| **C / C++** | `#if PERF_LEVEL >= 1` or `if constexpr` | Macro elides `PERF_SPAN(...)` to `((void)0)` or `[[no_unique_address]]` empty RAII guard. | Release build (`-DPERF_LEVEL=0`) + `nm` symbol gate. |
| **TypeScript / JS** | Bundler `define` (`__PERF_METRICS__: false`) | Constant folding and dead-code elimination strip guarded `if (__PERF_METRICS__)` blocks completely. | Bundle grep gate confirms zero probe markers in `dist/`. |

#### Standardized Brain Query Contract (`ControlPlane.QueryMetrics`) and Cardinality Guardrails

Primitive 4 exposes `ControlPlane.QueryMetrics` verbatim from [spec/control_plane.proto](spec/control_plane.proto) so any authorized agent, CLI, or dashboard queries uniform performance baselines across polyglot Services:

```protobuf
enum MetricTier {
  METRIC_TIER_UNSPECIFIED = 0;
  METRIC_TIER_KEY_ALWAYS_ON = 1;      // Tier 0: RPC latency, errors, breakers, lag, caps (always on)
  METRIC_TIER_DETAIL_COMPILE_OUT = 2; // Tier 1: per-stage timing, lock wait, cache hit ratio (build flag)
  METRIC_TIER_TRACE_COMPILE_OUT = 3;  // Tier 2: 60-120 Hz inner-loop ring rollups (trace build flag)
}

enum MetricKind {
  METRIC_KIND_UNSPECIFIED = 0;
  METRIC_KIND_COUNTER = 1;
  METRIC_KIND_GAUGE = 2;
  METRIC_KIND_HISTOGRAM_SUMMARY = 3;
}

message MetricPoint {
  google.protobuf.Timestamp window_start = 1;
  google.protobuf.Timestamp window_end = 2;
  double value = 3;
  double p50 = 4;
  double p95 = 5;
  double p99 = 6;
  uint64 sample_count = 7;
  reserved 90 to 99;
}

message MetricSeries {
  string metric_name = 1;
  string service_id = 2;
  MetricTier tier = 3;
  MetricKind kind = 4;
  string unit = 5;                 // e.g., "ms", "us", "count", "bytes", "ratio"
  map<string, string> labels = 6;  // Bounded-cardinality allowlisted keys only
  double value = 7;                // Counter total or latest gauge reading
  double p50 = 8;                  // Populated when kind == METRIC_KIND_HISTOGRAM_SUMMARY
  double p95 = 9;
  double p99 = 10;
  uint64 sample_count = 11;
  google.protobuf.Timestamp window_start = 12;
  google.protobuf.Timestamp window_end = 13;
  repeated MetricPoint points = 14;
  reserved 90 to 99;
  reserved "raw_user_id", "raw_request_id", "raw_file_path";
}

message QueryMetricsRequest {
  string service_id = 1;           // Empty queries all authorized services
  string metric_prefix = 2;        // Optional dotted prefix (e.g., "rpc.invoke.")
  MetricTier min_tier = 3;         // UNSPECIFIED defaults to METRIC_TIER_KEY_ALWAYS_ON
  google.protobuf.Timestamp window_start = 4;
  google.protobuf.Timestamp window_end = 5;
  uint32 limit = 6;                // Server-clamped cap (<= 200 series)
  string page_token = 7;
  reserved 90 to 99;
  reserved "unbounded_dump", "raw_label_regex";
}

message QueryMetricsResponse {
  repeated MetricSeries series = 1;
  string next_page_token = 2;
  bool truncated = 3;              // True when series limit or byte budget clipped results
  uint64 brain_epoch = 4;
  uint32 max_response_bytes = 5;   // Effective server-clamped byte budget (<= 32,768)
  reserved 90 to 99;
}
```

Four mechanical guardrails keep built-in metrics fast, bounded, and safe for both runtime hosts and LLM agents:

- **OTLP `MetricsService` alignment (`:4317` or UDS):** Services export Tier 0 (and compiled-in Tier 1/2) metrics via `opentelemetry.proto.collector.metrics.v1.MetricsService` into isolated `brain_telemetry` storage so telemetry bursts never stall `brain_control` commits.
- **Static bounded-cardinality label allowlist:** Allow only fixed low-cardinality keys (`service_id`, `method`, `surface`, `outcome`, `risk_tier`, `stage`). Reject raw user IDs, request IDs, and file paths fail-closed with `INVALID_ARGUMENT` so time-series indexes never blow up memory.
- **Non-blocking bounded channels and zero idle wakeups:** Emit samples through bounded non-blocking rings or lock-free rollups. Drop overflow samples cleanly (counting `*.lagged`) instead of stalling hot paths or waking sleeping daemons.
- **Smart-Zone server-clamped replies:** `QueryMetrics` runs behind Section 9 policy and clamps replies to `limit <= 200` series and `max_response_bytes <= 32,768` (`32 KiB`), setting `truncated = true` with `next_page_token` so diagnostic agents never overflow their attention budget.

### 10.5 Top Failure Modes and Section 10 Adoption Checklist

| Failure Mode | What Breaks Under Load or Agents | Mechanical Guardrail |
| :--- | :--- | :--- |
| **1. Exact-Version Lockstep & Tag Reuse** | Identical `X.Y.Z` rules force flag-day releases; reused Protobuf tags silently corrupt frames. | Online `MINOR_BEHIND` / `MINOR_AHEAD` negotiation at `min(peer, brain)` plus CI `buf breaking` and `reserved` tags. |
| **2. Log Islands & Input Leaks** | Uncorrelated text logs blind root-cause tracing; debug loggers leak passwords and keystrokes. | W3C `traceparent`, OTLP (`:4317`), `gen_ai.*`, fail-closed `ERROR_CODE_PROHIBITED_LOG_CLASS`, and two-stage scrubbing. |
| **3. Unbounded Log Dumps & Shared DB** | Pulling 500 KiB of traces triggers Context Rot; log bursts stall config writes in `brain_control`. | Isolated `brain_telemetry` store plus server-clamped `QueryLogs` / `QueryAudit` (`<= 200` rows, `<= 32 KiB`). |
| **4. Unbounded Label Cardinality & Runtime Profiling Tax** | Raw user or request IDs blow up time-series memory; runtime `if` checks tax tight loops so engineers skip instrumentation. | Static label allowlist (fail closed on raw IDs) + compile-out Tier 1/2 zero-sized no-ops verified in release CI. |

**Section 10 Adoption Checklist:**

- [ ] Tests prove `MINOR_BEHIND` and `MINOR_AHEAD` stay online (with `grpc.health.v1` `SERVING`), surface `skew_status` and `skew_advisory` in `Discover` and `GetManifest` (plus `advisory_message` in `HandshakeResponse.version_skew`), and fail closed on `MAJOR_MISMATCH`.
- [ ] CI enforces `buf breaking`, permanent `reserved` directives, open `proto3` enums, and JSON `^x-` / `extra` preservation.
- [ ] Upgrade tests broadcast `BrainDraining`, drain active RPCs, preserve open `OpenStream` channels, and increment `brain_epoch`.
- [ ] Trace tests link one `traceparent` from a `gen_ai.*` span through Brain policy, Service spans, and `QueryAudit`.
- [ ] Privacy tests prove `raw_input` returns `ERROR_CODE_PROHIBITED_LOG_CLASS` and strip ANSI and secret strings before storage.
- [ ] Captured `ReplayStep` traces replay deterministically through the shared reducer with matching post-state hashes.
- [ ] `QueryMetrics` enforces policy, rejects non-allowlisted high-cardinality labels, and clamps responses to `<= 200` series and `<= 32 KiB` (`truncated = true` + `next_page_token`).
- [ ] Release CI proves Tier 1 and Tier 2 probes compile out to zero-sized no-ops (absent from release binary symbols) while Tier 0 key metrics stay active and non-blocking.

---

## 11. Scaling Profiles and Phased Adoption Roadmap

Teams reject agent-ready architectures when Day 1 requires Kubernetes, Okta, and ClickHouse for a solo project. You don't need enterprise infrastructure to adopt control-plane discipline. Lock one wire contract on Day 1, start in the smallest profile that fits your team, and swap backing adapters as you grow.

### 11.1 The Three-Profile Scaling Matrix (Zero Wire Rewrites)

**Core Design Guarantee:** [spec/control_plane.proto](spec/control_plane.proto) (`controlplane.v1`) and [spec/capability_manifest.schema.json](spec/capability_manifest.schema.json) stay 100% identical across all three profiles. Every governance, convergence, and skew field (`PrincipalContext`, `RiskTier`, `approval_token`, `ConvergenceStatus`, `VersionSkewDetail`) exists on the wire from Day 1. Changing the wire contract is a One-way door; swapping transport, database, or IdP adapters behind the Brain is a Two-way door.

| Dimension | Profile 1: Local / Solo (1 Dev, Desktop / Edge / CLI) | Profile 2: Team / Production (2-30 Devs, Cloud SaaS) | Profile 3: Enterprise Fleet (30-500+ Devs, Regulated) |
| :--- | :--- | :--- | :--- |
| **Wire Contract** | `controlplane.v1` + Draft 2020-12 manifest (identical) | `controlplane.v1` + Draft 2020-12 manifest (identical) | `controlplane.v1` + Draft 2020-12 manifest (identical) |
| **Nerves Transport** | `unix:///run/controlplane/brain.sock` (`0600`) | `dns:///brain.internal:7443` HTTP/2 + mTLS (UDS in dev) | Multi-region L7 gRPC LB + SPIFFE/SPIRE mTLS + `PEER_ROLE_BRIDGE` (`hop_count <= 1`) |
| **Brain Topology & HA** | Single supervised process (`launchd`/`systemd` FD handoff) | Active-passive or 2-3 stateless routers + Postgres `LISTEN/NOTIFY` | Horizontally scaled stateless routers + leader-leased watch fan-out; 0% data-plane bytes (`OpenStream`); LKG Static Stability |
| **Database Family** | SQLite WAL (`control.db`, `64 MiB` `telemetry.db` with FTS5, `svc_<name>.db`) | PostgreSQL (`brain_control`, per-service DB/`ROLE`, `brain_telemetry`) | HA PostgreSQL (`brain_control`, OLTP Services) + ClickHouse (`brain_telemetry`, WORM `audit_events`, analytics) |
| **Identity & Policy** | `LOCAL_PEERCRED` (`SO_PEERCRED`/`audit_token_t`) + `command_policies` + local confirm | OIDC + RFC 8693 / hashed `api_keys` + OPA/Cedar + `STEP_UP_HUMAN` URL | Okta XAA / ID-JAG + RFC 8693 (`sub`+`act`) + RFC 8707 (`aud`) + OPA/Cedar + `DUAL_APPROVAL` WebAuthn + SIEM |
| **Tracker & Dispatch** | Local markdown (`docs/issue-tracker.md`, single-actor) or GitHub; 1-3 worktrees | GitHub/Linear/Jira + Git Ref CAS (`refs/claims/<id>`) + Driver merge train + 4 audits | Multi-repo + Host Merge Queue + Continuous DAG + Quality Gate + `CODEOWNERS` harness lock |
| **Packaging** | Modular monolith (CI unit-graph) + native binaries | `@sha256:` OCI containers (non-root, RO rootfs) + Testcontainers CDC + Tier 3 DST | Full Three-Zone (SLSA/Sigstore) + Tier 4 fuzzing + Tier 5 parity CI + Strangler-Fig rewrites |
| **Telemetry & Metrics** | Local OTLP UDS -> `telemetry.db` (FTS5) + `QueryLogs`/`QueryMetrics` + compile-out probes + `ReplayStep` | OTLP gRPC (`:4317`) + W3C `traceparent` + `gen_ai.*` + `QueryMetrics` (Tier 0 on, Tier 1/2 compile-out) | Multi-tenant OTLP -> ClickHouse + `gen_ai.*` attribution + `QueryMetrics` baselines + Tier 3 flight-recorder replay |

Copy these four starter files in `spec/` directly into your repository:

- [spec/control_plane.proto](spec/control_plane.proto): Complete 17-RPC Nerves wire contract.
- [spec/capability_manifest.schema.json](spec/capability_manifest.schema.json): Draft 2020-12 schema enforcing bijective MCP names (`<= 64` chars) and risk floors.
- [spec/example_service_manifest.json](spec/example_service_manifest.json): Worked `acme.billing` manifest using `--approval-token-stdin` and `<= 160`-char MCP summaries.
- [spec/adoption-templates.md](spec/adoption-templates.md): `2,657`-byte `AGENTS.md` starter, ticket template, Git Ref CAS scripts, `quality-gate.yaml`, and 9-table `brain_control` SQL schema.

### 11.2 Four-Phase Adoption Plan (Day 1 -> Steady State)

**Golden Sequencing Rule:** *Never raise agent autonomy faster than your deterministic backpressure.* Enabling autonomous merges before unified CI, TDD, and quality circuit breakers exist compounds defects at machine speed. Every phase ships standalone safety without freezing product work.

**Phase 1 - Day 1 (~2 hours; Context Hygiene, Pinning Floor, Safety Hooks) [Profiles 1-3]:**

- Copy the `2,657`-byte `AGENTS.md` starter from [spec/adoption-templates.md](spec/adoption-templates.md). Gate CI at `<= 4,200 bytes` for `AGENTS.md` and `<= 1,200 bytes` for visible skill/tool descriptions.
- Split Driver and Worker roles so main chat plans and dispatches while fresh-context workers read and edit code.
- Install zero-token `PreToolUse` and Git hooks (`secret-guard`, `vcs-guard`, live package-install ban).
- Commit one lockfile per ecosystem, enforce frozen installs (`--locked`, `npm ci`, `--require-hashes`), pin CI actions and skill packs to 40-char SHAs, and pin OCI bases to `@sha256:`.
- Set `Merge level: Restrictive` and `Autonomous deploy: no`, and lock `AGENTS.md`, CI scripts, lockfiles, and `quality-gate.yaml` under `CODEOWNERS`.

**Phase 2 - Week 1 (1-2 engineer-days; Ticketing, Isolated Worktrees, TDD) [Profile 1 -> Profile 2]:**

- Run adversarial grilling first and cut vertical-slice tickets (`Owned paths`, checkable invariants, `Tier`, target `Proof Artifact`).
- Unify formatting, warnings-as-errors linting, Stage 1 in-file unit/PBT tests, and Stage 2 integration tests inside one `./scripts/ci.sh` script (local fix mode matches CI check mode).
- Provision isolated worktrees with dedicated branches, ephemeral ports or sockets, isolated test DBs, content-addressed caches (`sccache`), and clean teardown.
- Enable Git Ref CAS leases (`refs/claims/<id>`, `3,600 s` agent TTL, indefinite human claims) on shared trackers; keep local markdown trackers single-actor.
- Add JSON `stdout` / `stderr` separation and out-of-process health checks to one flagship Service, then run the first manual audit in `audits/<project>.md`.

**Phase 3 - Month 1 (1 sprint; Continuous DAG, Audits, Ratchets, Brain) [Profile 2 -> Profile 3]:**

- Turn on Continuous DAG Dispatch for non-overlapping tickets, serialized through a Host Merge Queue or Driver merge train.
- Enable the daily 4-audit rotation hook (oldest-first, 1/day/project), harvest `ratchet-candidate:` entries on close, graduate repeats to Rungs 1-2, and delete replaced prose.
- Wire `quality-gate.yaml` to pause feature dispatch if 30-day reverts exceed `10%`, 7-day reverts hit `>= 2`, or one class repeats `>= 3` times unratcheted.
- Enforce CI unit-graph checks, pure zero-I/O `core/` isolation, confined footgun wrappers, Renovate/Dependabot (`3-7 day` cooldown), and Three-Zone fetch/verify pipelines.
- Deploy `brain_control` from [spec/adoption-templates.md](spec/adoption-templates.md) and wire the first Service behind [spec/control_plane.proto](spec/control_plane.proto). Add compile-time-excluded Stage 3 sim tests (plus Stage 2 sim-drift checks) and verify the first `@sha256:` OCI container via Testcontainers CDC.

**Phase 4 - Steady State (Ongoing; Graduated Autonomy, Stages 4-5, Replaceability) [Profiles 2-3]:**

- Promote mature repos from `Restrictive` to `Branch Dominion` and `Free Rein` while keeping deploys decoupled; auto-downgrade on Quality Gate trips.
- Schedule Stage 4 agent fuzzing tests on release and audit cadences. Enforce Stage 5 control-plane parity tests (5-state ledger plus mandatory duplicate-effect meta-check) and run opt-in formal checks on pure money or security kernels.
- Keep graduating recurring findings into types and linters so `AGENTS.md` shrinks over time, and run the 6-step Strangler-Fig Replaceability Protocol behind frozen CDC contracts.

### 11.3 Top Failure Modes and Master Adoption Exit Checklist

**Greenfield repos:** Start strict on Ticket 1 with the `core/` and `adapters/` layout, zero unneeded dependencies, and `controlplane.v1` from the first Service.

**Brownfield repos:** Never halt shipping for a rewrite. Keep existing directories at first, freeze legacy gaps inside checksummed baselines (`parity-debt.lock` and a downward-only override ceiling), enforce strict rules on touched tickets, and migrate one Service at a time via Strangler Fig.

| Failure Mode | What Breaks Under Load or Agents | Mechanical Guardrail |
| :--- | :--- | :--- |
| **1. Autonomy Before Backpressure** | Enabling `Free Rein` in Week 1 without unified CI and TDD sparks revert storms. | Start at `Restrictive`; enable `Branch Dominion` or `Free Rein` only after Month 1 gates hold. |
| **2. Boiling the Brownfield Ocean** | Freezing features to refactor every legacy folder triggers burnout and abandonment. | Lock legacy debt in checksummed `parity-debt.lock` and downward-only lint ceilings; ratchet per ticket. |
| **3. Vanity Quality Metrics** | Charting revert spikes without halting dispatch lets debt compound at machine speed. | Bind `quality-gate.yaml` directly into Continuous DAG Dispatch to pause feature slots automatically. |

**Master Adoption Exit Checklist:**

- [ ] **Day 1:** `AGENTS.md <= 4,200 B` and skill catalog `<= 1,200 B` gated in CI; safety hooks, frozen installs, 40-char SHAs, and `CODEOWNERS` live.
- [ ] **Week 1:** Ten straight vertical-slice tickets pass unified CI (Stage 1 in-file unit + Stage 2 integration) with zero worktree collisions, active Git Ref CAS, and reviewed Proof Artifacts (**Review Proof, Not Code**).
- [ ] **Month 1:** Rolling 30-day reverts `<= 10%` (matching `quality-gate.yaml`), zero unratcheted repeats `>= 3`, unit-graph green, and first Service protected by `brain_control`, Stage 3 sim tests (with Stage 2 drift checks), and CDC.
- [ ] **Steady State:** Full five-stage testing methodology green: Stage 4 agent fuzzing on audit/release cadence and Stage 5 control-plane parity (with duplicate-effect check) green on every PR; 30-day reverts `< 5%` (backed by the `> 10%` quality gate); first Service replaced behind contracts.

---

## 12. Concrete Worked Case Study - The OwO v2 Ecosystem and Harness

Every pattern in Sections 1 through 11 runs in shipped code inside The OwO Line v2 and `OwO Harness` on Apple Silicon (`aarch64-apple-darwin`). This section walks through one real Profile 1 (Local / Solo) production instantiation. It proves a single-host workstation stack can enforce every invariant from this paper while reserving enterprise wire hooks for later scale.

### 12.1 Generic Architecture to OwO v2 Mapping

OwO v2's local identifiers (`hub_epoch`, `service.call`, `config.changed`, `Zone B1-B3`) predate the vendor-neutral specification and map 1:1 to `controlplane.v1`. The table below maps each generic primitive to both OwO v2 (Profile 1) and a typical Profile 2 cloud stack so any team can copy the blueprint directly:

| Generic Pattern (Sections 1-11) | OwO v2 Production Instantiation (Profile 1: Local / Solo) | Typical Profile 2 Cloud Stack (Go/TS + Postgres) |
| :--- | :--- | :--- |
| **The Brain** (Frozen 5-Primitive Control Plane) | `owod` - frozen at 5 verb families (`service.*`, `config.*`, `state.*`/`events.*`, `log.*`, `stream.open`); unknown 6th verb fails closed. | 2-3 stateless Go gRPC Brain routers behind an L7 load balancer, frozen at the 17 `controlplane.v1` RPCs. |
| **The Nerves** (Bidirectional Control Protocol) | Local `0600` `AF_UNIX` (`~/.owo/global/run/owod.sock`), `u32` BE UTF-8 JSON (`<= 256 KiB`), zero-copy `&RawValue`, and `SCM_RIGHTS` FD handoff (remote bridge isolated to Zone B2, `hop_count <= 1`). | `controlplane.v1` over HTTP/2 + mTLS (`dns:///brain.internal:7443`) in prod and UDS in dev; direct mTLS gRPC data for `OpenStream`. |
| **`service_id` Namespace** (Dotted IDs in Sec. 1-11) | Single-segment local IDs (`hw`, `speak`, `macros`, `buddy`) ban `_` and project collision-free to `owo_<service>_<action>` in `owo mcp`. | Dotted IDs (`acme.billing`, `core.scheduler`, `<= 30` chars) projecting bijectively to `acme_billing__<method>` (`<= 64` chars). |
| **Three-Zone Supply Chain** (`Zone 1 / 2 / 3`) | `Zone B1` (zero-network core binaries), `Zone B2` (ephemeral zero-privacy-prompt fetchers), `Zone B3` (offline SHA-256 + signature + manifest verifier). | CI Zone 2 ephemeral fetcher -> Zone 3 offline Cosign/SLSA verifier -> Zone 1 zero-egress `@sha256:` distroless containers. |
| **Unified Database Family** (`brain_control` / `brain_telemetry` / `svc_<name>`) | SQLite WAL split into `owo.db` (`fullfsync=ON`, single writer `owod`, CI-banned in `owo-cli`), `owo-log.db` (FTS5, `64 MiB` cap), and private DBs (`ptyd.db`, `authd.db`, `buddy.db`). | Managed PostgreSQL with `brain_control` (`ROLE brain_rw`), per-service databases (`ROLE svc_<name>_rw`), and partitioned `brain_telemetry`. |
| **Multimodal Surfaces** (`PEER_ROLE_CLIENT`) | `OwO Mux` (Metal UI), `owo` (thin dynamic CLI), `owo mcp` (stdio MCP server), and `OwO Pad` / `owo hw sim` (hardware and simulator). | TypeScript web UI, Go/TS CLI (`ctl`), stateless MCP gateway, and scheduled webhook worker - all `PEER_ROLE_CLIENT` with zero DB imports. |
| **Identity & Governance** (`PrincipalContext` + Policy) | Local-owner auth (`getpeereid`, `LOCAL_PEERPID`, Mach `audit_token_t`) with wire-reserved `risk_tier`, `reversibility`, `requires_approval`, `approval_token`, and `PolicyDenied`. | OIDC + RFC 8693 / hashed `api_keys`, embedded OPA/Rego or AWS Cedar over `command_policies`, and out-of-band `STEP_UP_HUMAN` approvals. |
| **Performance Metrics** (Always-On + Compile-Out) | `owo-ctl/src/metrics.rs`: `MetricSpan` RAII, `MetricSample`, and `MetricRollup` compile to zero-sized no-ops (`size_of == 0`) in default release builds; debug / `--features debug-metrics` mirrors via a bounded 256-item channel into `owo-log.db`. | OTLP `MetricsService` (`:4317`) + `QueryMetrics`; Tier 0 key operational metrics always on in release; Tier 1/2 Go/TS probes stripped via build tags or bundler defines. |
| **Agentic Harness** (Driver, Workers, Audits, Ratchet) | `OwO Harness`: `rules/AGENTS.md` (`<= 4,200 B`), `SubagentStart` strip (`>= 800 B`), `ticket.sh` + `refs/owo/claims/<N>`, five-stage testing (`#[cfg(test)]` in-file units through Stage 5 `control_parity`), 4 daily audits, and 4-rung ratchet. | `AGENTS.md` (`<= 4,200 B`), GitHub Issues + `refs/claims/<id>` CAS, isolated worktrees + Testcontainers, Driver merge train, and five-stage testing CI. |

### 12.2 Six-Layer End-to-End Trace: Live Dictation and `display.mode` Convergence

Trace one unified multimodal scenario from build-time ticket to live execution. It ships live voice dictation (`hw -> macros -> speak`) with fail-closed hard-mute and `rms.f32x32.v1` shared memory metering. It also converges `display.mode` (minimal `boring` to themed `fun` UI mode, rev `41 -> 42`) across `OwO Mux` and `owo-ptyd`.

**Layer 1 - Agentic Engineering Harness (Build-Time Delivery):**

One thin Driver session delivers the entire feature across three dependency waves without ever writing production code inline.

- **Parallel worktree execution:** Workers claim vertical slices atomically via Git Ref CAS (`refs/owo/claims/<N>`, 60-minute TTL) inside disjoint worktrees, refilled immediately by continuous DAG dispatch.
- **Five-stage verification and zero-debt parity gate:** Workers run the five-stage testing methodology - Stage 1 in-file unit tests (`#[cfg(test)] mod tests`), Stage 2 integration and sim-drift tests, Stage 3 deterministic sim tests, Stage 4 agent fuzzing on audit rotation, and Stage 5 control-plane parity (`cargo test --locked -p owo-mux --test control_parity`) - producing executable Proof Artifacts while holding the 68-action legacy debt baseline unchanged.
- **Automated audits and quality brake:** Ticket close harvests `ratchet-candidate:` entries into `audits/<project>.md` while four rotating daily audits graduate recurring fixes and pause features if reverts spike.

**Layer 2 - Supply Chain and CI Enforcement:**

Strict exact pinning and zero-network build checks keep external dependencies tiny across the entire workspace.

- **Minimal pinned crates:** `owo-core` pins 11 Rust crates with exact `"=x.y.z"` versions under one `--locked` `Cargo.lock`; `owo-ctl` uses 3 crates and `owo-macros-v2` uses 0.
- **Native-first primitives:** Small native modules stay hand-rolled, including `MetalSceneRenderer` (zero external GPU UI frameworks such as `gpui`) and a ~180 LOC CoreAudio `AudioQueue` engine.
- **Three-Zone CI gate:** One CI script blocks network crates (`reqwest`, `hyper`, `ureq`) in Zone B1 binaries, verifies Zone B2/B3 staging, and enforces unit-graph rules.

**Layer 3 - Modular Microsystems and Single-Socket Topology:**

Seven decoupled components collaborate over one `0600` Unix socket so new products plug in without touching core binaries.

- **Zero-bloat packaging:** Base installs ship minimal `boring` mode with zero `fun` assets on disk, and optional `owo-buddyd` exits to `0 MB` RAM when disabled.
- **Strict socket and DB isolation:** Every daemon connects outbound-only to `~/.owo/global/run/owod.sock` with zero side sockets, and CI bans `rusqlite` in `owo-cli`.
- **Prompt-free visual testing:** Surfaces share one pure layout engine across live display, `--headless` PNG, and `owo hw sim`, using in-process injection to avoid macOS privacy permission prompts (TCC).

**Layer 4 - Control Plane Runtime Execution:**

Four runtime paths run inside Apple Silicon latency budgets (`< 50 us` p50 / `< 150 us` p99 control RPC, `< 20 us` p99 `log.emit`, `< 300 us` p99 `stream.open`, and `0.0%` idle `owod` CPU):

1. **Live discovery:** `OwO Mux`, `owo --discover`, and `owo mcp` query `service.discover` with monotonic `catalog_revision`. Manifest updates emit `registry.changed` and MCP `notifications/tools/list_changed`, and stale-catalog calls fail closed before dispatch.
2. **Out-of-band PTY handoff:** Attaching a terminal pane runs `stream.open` and hands one `SCM_RIGHTS` `socket` FD directly from `owo-ptyd` to `OwO Mux`. `owod` closes its copy (`0%` data-plane bytes), and upgrades (`hub.draining`, `launchd` `from_launchd_fd()`, `{hub_epoch, since_seq}`) never drop live PTYs.
3. **Live `display.mode` convergence (`41 -> 42`):** Clicking the `OwO Mux` badge (or running CLI or MCP) submits `display.mode = "fun"` with `expected_rev: 41`. `owod` commits rev `42` atomically in `owo.db` and emits `config.changed` tagged with `origin_client_id`. Stored config reads `42 / fun` while `Mux` and `Speak` still report `41 / boring`; both converge independently, re-saving is a no-op, and undo writes rev `43`.
4. **Live dictation and loop guardrails:** Double-tapping `k1` (`<= 280 ms`) on `OwO Pad` or `owo hw sim` routes `hw.input.key` through `owod` to `macros`. `macros` calls `service.call("speak", "dictation_start")` with `call_stack` and `deadline_unix_ms`. `speak` checks microphone permission fail-closed and passes a `4 KiB` shared memory FD (`rms.f32x32.v1`) for 60 Hz metering. Publishing `Listening` triggers fail-closed audio hard-mute across `Mux` and `Hardware`, while passive `log.emit("macro.fired")` notifies `buddy` with `reaction_depth == 0` blocking reactive loops.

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
    Macros->>Brain: log.emit(macro.fired, reaction_depth=0)
    Brain->>Buddy: log.subscribe(passive cheer only - reactions blocked)
```

*Diagram 10: End-to-End OwO v2 Runtime Trace - out-of-band `stream.open` PTY and `rms.f32x32.v1` shared memory data planes, independent `display.mode` convergence (`41 -> 42`), and `hw -> macros -> speak` dictation with passive `buddy` observation.*

**Layer 5 - Multimodal Parity (`UI = CLI = MCP`):**

`OwO Mux`, `owo` CLI, and `owo mcp` (`owo_discover`, `owo_state`, `owo_<service>_<action>`) connect strictly as thin clients proved equivalent in CI.

- **Isolated 14-case replay:** CI runs all 14 parity scenarios against fresh `owod` fixtures with a fixed `Clock` and an independent effect recorder.
- **Strict effect bounds:** Every surface proves identical typed results, `1` owner mutation on success, `0` on read or denial, and `0` duplicates on lost-reply timeouts (blocking blind `dictation_toggle` retries).
- **Failure and anti-false-green checks:** The suite verifies `16 s` heartbeat staleness, staggered convergence, fail-closed `owod` outages, and red CI failure on an injected duplicate effect.

**Layer 6 - Versioning, Security, Unified Telemetry, and Built-In Performance Metrics:**

Offline rollback checks, kernel peer credentials, an isolated telemetry ring, and compile-out performance instrumentation keep upgrades safe and debugging measurable.

- **Offline-safe migrations:** Before migrating, each DB owner runs atomic `VACUUM INTO <db>.pre-v<N>.bak` and updates `db-versions.json`; `rusqlite`-free `owo rollback` checks raw SQLite `user_version` header bytes `[60..64]`.
- **Host security boundaries:** Permissions lock `~/.owo/` (`0700`) and `owod.sock` (`0600`), leases stamp `(owner_pid, pidversion)`, secrets stay in OS Keychain, and egress scrubs `<host>:<workspace>[/<rel>]`.
- **Private deterministic replay:** Isolated `owo-log.db` (WAL + FTS5, `64 MiB` cap, `50 ms` flush) rejects `LogKind::PtyIn` fail-closed and scrubs ANSI and secrets. It drives `< 1 ms` `owo replay` and the `Cmd+M x2` Wire Inspector.
- **Compile-out performance metrics (`owo-ctl/src/metrics.rs`):** Shipped Rust instrumentation provides `MetricSpan` (RAII microsecond spans), `MetricSample` (`TimingUs`, `Counter`, `Gauge` aligned with `OwoLogger` JSONL and `log.emit` as `metric.<name>`), and `MetricRollup` (periodic rollups for 60-120 Hz loops). In default release builds without `debug-metrics`, `MetricSpan` and `MetricRollup` compile to zero-sized no-ops (`assert!(size_of::<MetricSpan>() == 0)`). Under debug builds or `--features debug-metrics`, `owod` mirrors samples into `owo-log.db` through a bounded 256-item non-blocking channel (`try_send`) and self-pipe wakeup without re-entering the hub lock or polling idle reactors.

### 12.3 What OwO v2 Deliberately Omits and Verification Boundaries

Honest architecture names what it chooses not to deploy. Five omissions match OwO v2's Profile 1 (Local / Solo) footprint without weakening its shared contracts:

- **Local `u32`-framed JSON over `AF_UNIX` instead of gRPC:** Skipping `tonic` and `hyper` keeps `owo-ctl` at 3 Rust crates and delivers `< 50 us` p50 local RPC on one workstation (Section 6.1's single-host fallback). Multi-host teams should start on `controlplane.v1` gRPC on Day 1 to avoid transport rewrites later.
- **No Docker or OCI daemon:** Native Apple Silicon binaries and Homebrew casks avoid Linux VM tax on macOS. Isolation comes from OS processes, one `0600` socket, Zone B1 zero-network checks, and CI unit-graph rules.
- **No ClickHouse cluster:** One `64 MiB` isolated SQLite WAL + FTS5 file (`owo-log.db`) handles single-host logs and `< 1 ms` wire replay at `0.0%` idle CPU with zero extra server.
- **No live Okta XAA or dual-approval enforcement in v2.0:** Single-owner macOS auth uses kernel `audit_token_t` today. The wire still reserves `risk_tier`, `reversibility`, `requires_approval`, `approval_token`, and `PolicyDenied` so future enterprise RBAC breaks zero schemas.
- **Paused physical `OwO Hardware`:** Physical `OwO Pad` (`RP2040`, `VID 0x1209`) and `OwO Terminal` (`ESP32-S3`, `VID 0x303A`) manufacturing is paused post-MVP. `owo-hw-broker` and the virtual simulator (`owo hw sim` and `--virtual-pad --virtual-terminal`) keep the full hardware contract live in CI.

**Verification boundary:** Section 12 claims come strictly from verified charters, specs, `OwO Harness` (`cc6d97f`), and `control_parity` baselines (`566e33d` and `ed089b7`). Physical USB hardware timing, macOS window hit-testing, and executable startup remain outside the automated Tier 5 parity suite.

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
18. Agentic Security, Identity, and Policy Standards: OWASP LLM Top 10 (`LLM06:2025` / `LLM03:2026`, Excessive Agency) and OWASP Agentic Top 10 (`ASI02`, `ASI03`, `ASI08`); OIDC Core 1.0; OAuth 2.1; IETF RFC 8693 (*OAuth 2.0 Token Exchange*, `act` claim); IETF RFC 8707 (*Resource Indicators*); IETF RFC 9728 (*Protected Resource Metadata*); Okta Cross App Access (XAA) / ID-JAG (`draft-ietf-oauth-identity-assertion-authz-grant`); NIST SP 800-162 (attribute-based access control); Dennis & Van Horn (1966, Capability-Based Security); Open Policy Agent (OPA/Rego) and AWS Cedar.
19. Versioning and Unified Telemetry Standards: Semantic Versioning 2.0.0; Protocol Buffers (`proto3` additive compatibility and `buf breaking`); W3C Trace Context (`traceparent`/`tracestate`); OpenTelemetry Protocol (OTLP over gRPC `:4317`), OTel Structured Logs Data Model, and OpenTelemetry GenAI Semantic Conventions (`gen_ai.*`).
20. OwO v2 Case Study Specifications (Section 12): `OwO-Workshop/owo-core` (`CHARTER.md`, `crates/owo-ctl/src/metrics.rs`, `crates/owod/src/main.rs`, `spec/control-parity/README.md`, parity baselines `566e33d` and `ed089b7`), `OwO-Workshop/owo-speak` (`README.md`), `OwO-Workshop/owo-macros`, `OwO-Workshop/owo-harness` (`cc6d97f`), and `control-plane-first/implementation.md`.
21. Tan, L. (`@poteto`). *All Code Is Slop (Except Mine)*. AI Engineer Code Summit. https://www.youtube.com/watch?v=O_zcc6Xl12g.
