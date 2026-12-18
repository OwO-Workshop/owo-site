# Adoption Starter Templates

Copy-pasteable, vendor-neutral starter templates accompanying **"How to Design Multimodal Software with and for Agents"**. Every template is scoped for a lean 1-5 engineer team building a multimodal software ecosystem, stays protocol- and tracker-agnostic, and is ready to drop into a greenfield or brownfield repository on Day 1.

---

## 1. Starter `AGENTS.md` (Harness-Agnostic `<35%` Context Discipline)

Keep active session context strictly **under 35%** of the model window so reasoning stays sharp before stale instructions and noisy logs cause drift. Apply plain, harness-agnostic context hygiene: short always-on root instructions, task-scoped briefs for workers, on-demand topic guides, concise pass/fail test summaries, and fresh sessions per ticket.

```markdown
# Repository Agent Instructions

## On-Demand Guides (Read Only When Relevant)
- Coding, 5-Stage Testing & Entry Points: `docs/agents/programming.md`
- 13-Step Ticket Runbook, Worktrees & Merge Authority: `docs/agents/workflow.md`
- Rotating Audits, Ratchet Queue & Quality Gate: `docs/agents/audits.md`

## Roles, Context Management & Clean Slate
- **Context Cap (<35%):** Keep active context under 35% of the model window. Load guides on demand, emit concise pass/fail summaries instead of raw log floods, and start each ticket in a fresh session.
- **Driver (main chat):** Talks to humans, runs adversarial grilling, cuts vertical-slice tickets, dispatches workers, and reports concisely. The Driver NEVER edits production code directly (even 1-line fixes go through a fast-track `Small` worker ticket so Driver context stays clean).
- **Workers (subagents):** Execute one scoped ticket end-to-end inside an isolated worktree without nagging humans for intermediate input. Never modify files outside `owned_paths` (enforced by CI).
- **Drive to Clean Slate:** Continuously clear open tickets and PRs to zero so high-velocity agentic work never piles up, stagnates, or collides across stale branches.
- **Workflow Order:** Plan -> Ticket -> Work. Humans shape tickets; agents finish them.

## Repository Authority Settings
- Tracker: `<github | linear | jira | local-single-actor>`
- Merge Authority: `Restrictive` (default; options: `Restrictive`, `Branch Dominion`, `Free Rein`)
- Merge deploys: `no` | Autonomous deploy: `no`
- Shared/critical-path directories: `units/ledger/core/`, `units/authz/core/`

## Non-Negotiable Engineering Rules
- **Stack consolidation:** Prefer **one primary language** across the ecosystem so build paths, dependency audits, sim harnesses, and tests stay unified.
- **First-class docstrings:** Maintain clear, concise docstrings on every public module, interface, and function so both coding agents and IDEs understand contracts without reading full implementations.
- **Recursive modularity & simmed I/O:** Structure code cleanly from system -> subsystem -> submodule -> function. Isolate critical-path logic into pure, side-effect-free modules and put every I/O boundary (clock, network, storage, external APIs) behind an injectable simmable seam.
- **Handle every error:** Propagate errors with context or recover deliberately; assert impossible internal states; return typed errors on external input, never panic.
- **Test-first (TDD) & Review Proof, Not Code:** Write failing tests and invariants first before editing production code. Proof Artifacts MUST be generated and signed by CI (never hand-pasted by an agent).
- **Deliberate build-vs-trust:** Prefer standard libraries first and hand-roll modular subsystems deliberately when owning the code removes external dependency bloat. NEVER casually hand-roll crypto, TLS, OAuth/OIDC/JWT, ACID storage/consensus, or the 7 CVE-dense boundaries (URL/IP SSRF canonicalization, Unicode/bidi/ANSI/path normalization, RFC 8785 JCS, untrusted regexes, fixed-point money rounding, IANA/DST timezones, HTTP/YAML/SQL/CSV escaping/parsing). Never run live package installs during coding tickets.
- **Multimodal parity:** UI, CLI, MCP, and Automation connect strictly as thin `PEER_ROLE_CLIENT` projections to the Brain. Never bypass the Control Plane or fall back to local mutation execution.

## Verification & Cleanup
- Run the single repo CI script (`./scripts/ci.sh --check`) before opening any PR.
- Lead every human update with the answer or ask in 1-2 plain sentences. Cite exact command output or `file:line` evidence for every pass/done claim; mark unchecked items unverified.
- Record `ratchet-candidate: <closed_class> -> <rung1_type|rung2_lint|rung3_test>` on any review catch or verification bounce.
- Delete worktrees, merged branches, and scratch files at teardown.
```

---

## 2. Ticket Template, 13-Step Reordered Runbook, Merge Authority & Claiming

### 2.1 Vertical-Slice Ticket Template
Cut every ticket vertically through all layers needed to verify one observable behavior inside one `<35%` context lifecycle. CI rejects any PR that modifies files outside `owned_paths`, and rejects `tier: Small` on multi-file diffs, critical-path directories (`core/`, auth, money, schema), or wire contract edits.

```markdown
## Context & Problem
<1-3 sentences describing the user or system problem and why it matters.>

## Scope (Vertical Slice)
- In scope: <single end-to-end behavioral slice>
- Out of scope: <explicit exclusions preventing scope creep>
- `owned_paths`:
  - `units/config/src/**`
  - `units/config/tests/**`

## Execution Metadata
- `ticket_type`: `feature` | `bug` | `chore` | `hotfix`
- `tier`: `Small` | `Medium` | `Large` | `Hotfix`
- Wave: `Wave 1`
- Blocked by: `none` (or `ENG-138`)
- Mode: `AFK` | `HITL`

## Intent & Checkable Invariants
- INV-1: <falsifiable predicate, e.g., "Reusing idempotency_key with changed args returns ERROR_CODE_IDEMPOTENCY_MISMATCH with 0 mutations.">
- INV-2: <falsifiable predicate>

## TDD Test-First Acceptance & Verification Proof Commands
- [ ] Failing tests/invariants committed or confirmed red BEFORE production code edits (TDD)
- [ ] Docstrings refreshed on all touched public modules, interfaces, and functions
- [ ] Verification commands pass cleanly (CI-signed Proof Artifact attached):
  - `./scripts/ci.sh --check`
  - `./scripts/ci.sh --check-owned-paths`
- [ ] Proof Artifact attached (**Review Proof, Not Code**): `<CI-signed Stage 1-5 receipt | DST seed summary | negative security transcript>`
```

### 2.2 Reordered 13-Step Tiered Runbook + SEV-1 Hotfix Fast-Lane
Steps run in strict chronological order with zero post-teardown code edits. Comment hygiene and docstring refresh execute at **Step 04** (before verification, review, merge, and worktree teardown).

| Step | Action | `Small` | `Medium` | `Large` | `Hotfix` (SEV-1) |
| :--- | :--- | :---: | :---: | :---: | :---: |
| **01** | Plan & scope: confirm `ticket_type`, `tier`, and `owned_paths` | Yes | Yes | Yes | Fast (5 min) |
| **02** | Design & TDD test-first spec: write failing tests/invariants first | Targeted | Yes | Full + ADR | Regression test |
| **03** | Implement inside isolated worktree (respecting `owned_paths`) | Yes | Yes | Yes | Minimal mitigation |
| **04** | Self-review, docstring refresh & comment hygiene (pre-PR!) | Quick | Yes | Yes | Post-hoc (24h) |
| **05** | Run 5-stage local verification & build CI-signed Proof Artifact | Stage 1-2 | Stage 1-3, 5 | Stage 1-5 | Smoke + Stage 1-2 |
| **06** | Open PR & automated CI / adversarial agent review | CI only | CI + 1 reviewer | CI + adversarial | Break-glass IC override |
| **07** | Address review findings & confirm all CI checks green | Yes | Yes | Yes | Immediate |
| **08** | Merge per repo Merge Authority level | Yes | Yes | Yes | Incident commander |
| **09** | Deploy (when applicable, inside window, rollback target recorded) | If needed | If needed | Canary + window | Immediate rollback/fix |
| **10** | Post-deploy health verification & telemetry check | Quick | Yes | Canary metrics | Live SLO verify |
| **11** | Tear down worktree & delete merged branch | Yes | Yes | Yes | Yes |
| **12** | Harvest ratchet candidates, update audit ledger & close ticket | Yes | Yes | Yes | File 24h backfill ticket |
| **13** | Human proof review & release claim / audit handoff | Async | Yes | Full sign-off | Mandatory postmortem |

**`Hotfix` (SEV-1 / 3 AM Break-Glass) Rule:** When production is actively down or leaking data, the incident commander authorizes a minimal mitigation patch bypassing full Stage 3-5 ceremony, automatically filing a mandatory 24-hour follow-up ticket to backfill full 5-stage tests, docstring/comment hygiene, and a Rung 1-3 ratchet guardrail.

### 2.3 Merge Authority Levels
Every repository declares exactly one Merge Authority level in `AGENTS.md` and enforces it with host branch protection rules:

| Level | Who Merges Feature Branches | Who Merges `main` | Deployment Coupling |
| :--- | :--- | :--- | :--- |
| **`Restrictive`** *(Default)* | Human or Agent (if allowed) | **Human presses merge on every PR** after CI and review pass | Decoupled (`merge deploys: no`) |
| **`Branch Dominion`** | **Agent** merges worker branches into integration/epic branches | **Human** reviews proof and merges `main` | Decoupled unless explicitly opted in |
| **`Free Rein`** | **Agent** merges worker branches | **Agent** merges `main` automatically once required reviews and CI checks pass | Decoupled unless explicitly opted in (`autonomous deploy: no` default) |

### 2.4 Atomic Git Ref CAS Lease (`refs/claims/<ticket-id>`) & Multi-Actor Guardrails
Lightweight coordination preventing duplicate parallel work across agents on trackers without native CAS leases. Supports alphanumeric ticket IDs (`ENG-142`, `T01`, `142`).

```json
{
  "schema_version": 2,
  "ticket_id": "ENG-142",
  "actor": "worker-07@buildhost-a/9f4c2a1b",
  "actor_kind": "AGENT",
  "driver_id": "driver@workstation/3e1a9d04",
  "lease_epoch": 1,
  "acquired_at": "2026-05-12T14:00:00Z",
  "expires_at": "2026-05-12T14:03:00Z",
  "ttl_seconds": 180,
  "branch": "agent/eng-142-cas-config-reload",
  "owned_paths": [
    "units/config/src/**",
    "units/config/tests/**"
  ]
}
```

**Atomic Acquisition, Heartbeat Renewal (`$PREV_OID`) & Release:**
```sh
# 1. Acquire (expecting ref absence - non-zero exit = lost race, back off immediately)
EMPTY_TREE=$(git hash-object -t tree /dev/null)
LEASE_OID=$(git commit-tree "$EMPTY_TREE" < lease.json)
git push origin "$LEASE_OID:refs/claims/ENG-142" --force-with-lease=refs/claims/ENG-142:

# 2. Heartbeat renew every 60s (strictly CAS-fenced on previous $PREV_OID; expired leases can be CAS-stolen)
PREV_OID="$LEASE_OID"
LEASE_OID=$(git commit-tree "$EMPTY_TREE" < lease_renewed.json)
git push origin "$LEASE_OID:refs/claims/ENG-142" --force-with-lease="refs/claims/ENG-142:$PREV_OID"

# 3. Release atomically on close or handoff (expecting our exact current LEASE_OID)
git push origin :refs/claims/ENG-142 --force-with-lease="refs/claims/ENG-142:$LEASE_OID"
```

*Operational Guardrails:*
- **Actual write fence:** Git `refs/claims/*` is lightweight coordination/dedup, NOT a cryptographic write barrier. Server-side branch protection, CI `owned_paths` diff checks, and required checks enforce actual write safety (never trust self-reported `lease_epoch` alone).
- **Short heartbeat & crash recovery:** Agent leases default to `ttl_seconds: 180` (renewed every 60s via `$PREV_OID` CAS) so an OOM-killed worker releases within 3 minutes via deterministic CAS steal. Human claims set `"actor_kind": "HUMAN"` and `"expires_at": null`.
- **Fallback when Git ref pushes are restricted:** Repositories enforcing signed-commit rulesets on all refs, fork-PR workflows, or fleets exceeding ~10 concurrent workers should use a tracker-backed claim field or a tiny DB lease table (`leases` in Section 4).

---

## 3. Rotating Audits (Commit-Delta Gated), Ratchet Queue & Quality Gate

### 3.1 Rotating Audits with Commit-Delta Gating
Run one audit slot per active repository per day, oldest-first, **strictly gated on merged-commit delta** (if `0` commits landed since the last audit timestamp, exit zero-token with a no-op). Subjective architecture and minimalism slots may run weekly on low-churn repositories.

| Slot | Audit | Core Question | Outputs (Suggestions Only; Human Promotes to Tickets) |
| :--- | :--- | :--- | :--- |
| **1** | **Clean-Slate & Hygiene** | How far from zero open authored issues/PRs? Which prose rules can graduate to code? | Backlog triage buckets, top 1-3 Ratchet Graduation tickets, 30-day Quality Gate metrics. |
| **2** | **Architecture & Doc Drift** | Where have shallow wrappers, leaky seams, or spec/docstring drift crept in? | Module deepening, docstring sync, and boundary-consolidation suggestions. |
| **3** | **Security, Deps & Pruning** | What CVEs, dead code, speculative flags, or `shortcut:` debt can be removed? | Dependency patch tickets, deletion candidates, and shortcut debt ledger. |
| **4** | **Adversarial Agent Fuzzing** | What breaks when bounded hunter agents attack stateful/authz `## Invariants`? | Reproducer tickets targeting crashes, hangs, or invariant breaks (use native fuzzers for pure parsers). |

### 3.2 Ratchet Queue & Closed Mistake-Class Taxonomy
At Step 12 (ticket close), harvest `ratchet-candidate:` lines into `audits/<project>.md` using a **closed enum taxonomy** (`missing_error_context`, `untested_edge_case`, `spec_drift`, `authz_gap`, `scope_creep`, `stale_docstring`, `supply_chain_bypass`, `parity_gap`) so synonyms never split repeat counts. Graduate recurring classes to the highest rung:
1. **Rung 1 - Type or Boundary:** Make invalid states unrepresentable (e.g., integer `Cents` type, pure zero-I/O `core/` boundary).
2. **Rung 2 - Deterministic CI Lint / Hook:** Fail CI with a positive remediation hint; **delete the redundant prose rule immediately**.
3. **Rung 3 - Behavioral / Property / Sim Test:** Codify the exact shrunken PBT case or Stage 3 simulation seed.
4. **Rung 4 - Prose (Last Resort):** Irreducible judgment calls only, with a checkable criterion.

### 3.3 Calibrated Quality Gate Config (`quality-gate.yaml`)
Calibrated for a 1-5 engineer team: enforces a minimum 30-day PR sample (`min_prs_30d: 10`) so one early revert never halts Week 1, tracks emergency roll-forwards alongside reverts, aligns `allowed_ticket_types` directly with the ticket template (`ticket_type`), and resets cleanly once the root-cause guardrail lands and passes CI (preventing 30-day deadlocks).

```yaml
quality_gate:
  window_days: 30
  audit_cadence:
    skip_if_zero_commits_since_last_audit: true
    subjective_slots_weekly_when_low_churn: true
  metrics:
    merged_prs_query: 'git log --since="30 days ago" --merges --first-parent --oneline'
    revert_query: 'git log --since="30 days ago" --grep="^Revert" --oneline'
    emergency_rollforward_query: 'git log --since="7 days ago" --grep="\\[hotfix\\]\\|\\[rollforward\\]" --oneline'
    ratchet_queue_file: "audits/<project>.md"
    allowed_mistake_classes:
      - "missing_error_context"
      - "untested_edge_case"
      - "spec_drift"
      - "authz_gap"
      - "scope_creep"
      - "stale_docstring"
      - "supply_chain_bypass"
      - "parity_gap"
  trip_conditions:
    min_prs_30d: 10                       # Rate check activates only once >= 10 PRs merged in 30d
    max_30d_revert_rate: 0.10             # > 10% reverted PRs (when merged_prs_30d >= min_prs_30d)
    max_reverts_or_rollforwards_7d: 3     # >= 3 reverts or emergency roll-forwards in rolling 7d
    max_unratcheted_repeats: 3            # >= 3 occurrences of one closed mistake class without Rung 1-3 fix
  on_trip:
    pause_feature_dispatch: true
    allowed_ticket_types: ["bug", "chore", "hotfix"]  # Matches ticket template `ticket_type`
    required_labels_during_pause: ["guardrail", "revert-fix", "security", "sev-1"]
    downgrade_merge_authority_step: true
    reset_policy: "auto_on_guardrail_ci_pass"         # Resets immediately when root-cause guardrail PR passes CI
    reset_window_anchor: "last_guardrail_merge_sha"   # Prevents 30-day historical window deadlock
```

---

## 4. Non-Normative Starter Reference SQL (`brain_control`) & `migrations/` Layout

> **Non-Normative Starter Reference:** Section 7.2 of the white paper specifies required data-plane **capabilities and guarantees** without mandating a database vendor or SQL dialect. The portable DDL below is one optional starter reference showing how to implement those guarantees cleanly (verified directly in `sqlite3 :memory:` and straightforward to map to PostgreSQL or another ACID relational store in your chosen database family).

### 4.1 Single Chronological `migrations/` Folder Layout
Keep every schema evolution step in one ordered, append-only chronological directory so both humans and coding agents can read the complete history of how state evolved in one place. Use expand-and-contract migrations for zero-downtime stateful service replacements:

```text
migrations/
├── 0001_init.sql                          # Core brain_control, HA metadata & governance tables
├── 0002_billing_ledger_v2_expand.sql      # Additive v2 columns/tables while v1 stays live
├── 0003_billing_ledger_v2_backfill.sql    # Idempotent backfill + dual-write verification
└── 0004_billing_ledger_v1_contract.sql    # Drop retired v1 columns after v2 canary sign-off
```

### 4.2 Starter Reference Migration (`migrations/0001_init.sql`)
Implements every Section 7.2 and Section 9 data-plane invariant:
- **Multi-document isolation:** `document` column across `settings`, `revisions`, `operations`, `events`, `deliveries`, and `observations` (no cross-document overwrites).
- **Converged-LKG rollback guard:** `last_known_good_rev` advances only on verified 100% fleet convergence (`last_known_good_rev <= current_rev`).
- **Bounded snapshots:** `CHECK (length(content_json) <= 196608)` enforces the `<= 192 KiB` pre-commit snapshot cap so control frames never exceed `256 KiB`.
- **Null-safe idempotency:** `NULLIF(idempotency_key, '')` partial unique index prevents empty-string collisions while allowing `NULL` on read-only logs.
- **Durable HA state:** `brain_epochs`, `leases`, and `service_manifests` persist Active-Standby leader failover state durably.
- **Hardened governance constraints:** `(environment, tenant_id)` scoping, `declared_risk_tier <= effective_risk_tier`, `declared_approval_mode <= effective_approval_mode`, `DESTRUCTIVE_ADMIN` forbids `NONE`, and anti-self-approval (`approver_sub <> requester_sub`, `second_approver_sub <> requester_sub`).

```sql
-- ============================================================================
-- Non-Normative Starter Reference Schema: migrations/0001_init.sql
-- Portable ACID SQL (verified directly in SQLite 3.43+ :memory:; adaptable to
-- PostgreSQL by mapping ISO-8601 TEXT timestamps/JSON to TIMESTAMPTZ/JSONB).
-- ============================================================================

PRAGMA foreign_keys = ON;

-- 1. settings: Current pointer and converged LKG guard per (environment, service_id, document).
CREATE TABLE settings (
  environment         TEXT NOT NULL,
  service_id          TEXT NOT NULL,
  document            TEXT NOT NULL DEFAULT 'default',
  current_rev         BIGINT NOT NULL DEFAULT 0 CHECK (current_rev >= 0),
  last_known_good_rev BIGINT NOT NULL DEFAULT 0 CHECK (
    last_known_good_rev >= 0 AND last_known_good_rev <= current_rev
  ),
  schema_version      TEXT NOT NULL,
  content_sha256      TEXT NOT NULL,
  updated_at          TEXT NOT NULL,
  PRIMARY KEY (environment, service_id, document)
);

-- 2. revisions: Immutable validated snapshots (<= 192 KiB pre-commit cap; versioned secret-refs only).
CREATE TABLE revisions (
  environment    TEXT NOT NULL,
  service_id     TEXT NOT NULL,
  document       TEXT NOT NULL DEFAULT 'default',
  revision       BIGINT NOT NULL CHECK (revision >= 1),
  parent_rev     BIGINT,
  schema_version TEXT NOT NULL,
  content_json   TEXT NOT NULL CHECK (length(content_json) <= 196608),
  content_sha256 TEXT NOT NULL,
  batch_id       TEXT,
  author_sub     TEXT NOT NULL,
  author_act     TEXT NOT NULL,
  created_at     TEXT NOT NULL,
  PRIMARY KEY (environment, service_id, document, revision)
);

-- 3. operations: Idempotency ledger & reconciliation receipts (checked BEFORE approval consume & CAS).
CREATE TABLE operations (
  operation_id           TEXT PRIMARY KEY,
  environment            TEXT NOT NULL,
  tenant_id              TEXT NOT NULL DEFAULT 'local',
  service_id             TEXT NOT NULL,
  document               TEXT NOT NULL DEFAULT '',
  action                 TEXT NOT NULL,
  principal_sub          TEXT NOT NULL,
  principal_act          TEXT NOT NULL,
  actor_kind             TEXT NOT NULL CHECK (actor_kind IN ('HUMAN', 'AGENT', 'SERVICE')),
  idempotency_key        TEXT CHECK (idempotency_key IS NULL OR length(trim(idempotency_key)) > 0),
  canonical_input_digest TEXT NOT NULL,
  desired_rev            BIGINT,
  batch_id               TEXT,
  status                 TEXT NOT NULL CHECK (
    status IN ('PENDING', 'SUCCEEDED', 'FAILED', 'REFUSED', 'AWAITING_APPROVAL', 'UNKNOWN')
  ),
  receipt_json           TEXT,
  deadline_at            TEXT NOT NULL,
  created_at             TEXT NOT NULL,
  updated_at             TEXT NOT NULL
);

-- Partial unique index using NULLIF so NULL/absent keys never collide while non-empty keys deduplicate.
CREATE UNIQUE INDEX idx_operations_idempotency
  ON operations (
    environment,
    tenant_id,
    service_id,
    document,
    principal_sub,
    principal_act,
    idempotency_key
  )
  WHERE NULLIF(idempotency_key, '') IS NOT NULL;

-- 4. events: Commit-ordered, redacted event log fenced by (history_generation, sequence).
CREATE TABLE events (
  history_generation BIGINT NOT NULL,
  sequence           BIGINT NOT NULL,
  event_id           TEXT NOT NULL UNIQUE,
  operation_id       TEXT REFERENCES operations(operation_id),
  environment        TEXT NOT NULL,
  service_id         TEXT NOT NULL,
  document           TEXT NOT NULL DEFAULT '',
  origin_client_id   TEXT NOT NULL,
  event_type         TEXT NOT NULL,
  redacted_payload   TEXT NOT NULL,
  committed_at       TEXT NOT NULL,
  PRIMARY KEY (history_generation, sequence)
);

-- 5. deliveries: Snapshotted set of required consumers per (operation_id, document, recipient_instance).
CREATE TABLE deliveries (
  operation_id       TEXT NOT NULL REFERENCES operations(operation_id),
  recipient_instance TEXT NOT NULL,
  service_id         TEXT NOT NULL,
  document           TEXT NOT NULL DEFAULT 'default',
  desired_rev        BIGINT NOT NULL,
  attempts           INTEGER NOT NULL DEFAULT 0 CHECK (attempts >= 0),
  status             TEXT NOT NULL CHECK (
    status IN ('SAVED', 'APPLYING', 'APPLIED', 'REFUSED', 'UNKNOWN', 'SUPERSEDED')
  ),
  last_nonce         TEXT,
  refusal_code       TEXT,
  refusal_reason     TEXT,
  updated_at         TEXT NOT NULL,
  PRIMARY KEY (operation_id, document, recipient_instance)
);

-- 6. observations: Per-instance, per-document applied state & heartbeat freshness fenced by instance_epoch.
CREATE TABLE observations (
  environment         TEXT NOT NULL,
  instance_id         TEXT NOT NULL,
  service_id          TEXT NOT NULL,
  document            TEXT NOT NULL DEFAULT 'default',
  instance_epoch      BIGINT NOT NULL CHECK (instance_epoch >= 1),
  last_seq            BIGINT NOT NULL DEFAULT 0,
  applied_rev         BIGINT NOT NULL DEFAULT 0,
  applied_hash        TEXT NOT NULL,
  last_known_good_rev BIGINT NOT NULL DEFAULT 0,
  ready               BOOLEAN NOT NULL DEFAULT FALSE,
  last_state_at       TEXT NOT NULL,
  last_heartbeat_at   TEXT NOT NULL,
  PRIMARY KEY (environment, instance_id, document)
);

-- 7. brain_epochs: Durable strictly monotonic leadership & WatchState epoch counter for Active-Standby HA.
CREATE TABLE brain_epochs (
  environment        TEXT NOT NULL,
  brain_epoch        BIGINT NOT NULL CHECK (brain_epoch >= 1),
  leader_instance_id TEXT NOT NULL,
  elected_at         TEXT NOT NULL,
  PRIMARY KEY (environment, brain_epoch)
);

-- 8. leases: Durable crash-safe coordination & leader-election leases with monotonic fencing tokens.
CREATE TABLE leases (
  environment        TEXT NOT NULL,
  resource_key       TEXT NOT NULL,
  holder_instance_id TEXT NOT NULL,
  fencing_token      BIGINT NOT NULL CHECK (fencing_token >= 1),
  expires_at         TEXT NOT NULL,
  updated_at         TEXT NOT NULL,
  PRIMARY KEY (environment, resource_key)
);

-- 9. service_manifests: Durable capability manifest registry & monotonic catalog_revision across failovers.
CREATE TABLE service_manifests (
  environment             TEXT NOT NULL,
  service_id              TEXT NOT NULL,
  catalog_revision        BIGINT NOT NULL CHECK (catalog_revision >= 1),
  service_version         TEXT NOT NULL,
  manifest_schema_version TEXT NOT NULL,
  manifest_json           TEXT NOT NULL,
  manifest_sha256         TEXT NOT NULL,
  updated_at              TEXT NOT NULL,
  PRIMARY KEY (environment, service_id)
);

-- 10. command_policies: Central per-command policy ratchet scoped by (environment, tenant_id).
CREATE TABLE command_policies (
  environment            TEXT NOT NULL,
  tenant_id              TEXT NOT NULL DEFAULT 'local',
  service_id             TEXT NOT NULL,
  method                 TEXT NOT NULL,
  declared_risk_tier     TEXT NOT NULL CHECK (
    declared_risk_tier IN ('READ_ONLY', 'LOW_MUTATION', 'HIGH_MUTATION', 'DESTRUCTIVE_ADMIN')
  ),
  effective_risk_tier    TEXT NOT NULL CHECK (
    effective_risk_tier IN ('READ_ONLY', 'LOW_MUTATION', 'HIGH_MUTATION', 'DESTRUCTIVE_ADMIN')
  ),
  declared_approval_mode TEXT NOT NULL CHECK (
    declared_approval_mode IN ('NONE', 'STEP_UP_HUMAN', 'DUAL_APPROVAL')
  ),
  effective_approval_mode TEXT NOT NULL CHECK (
    effective_approval_mode IN ('NONE', 'STEP_UP_HUMAN', 'DUAL_APPROVAL')
  ),
  required_roles_json    TEXT NOT NULL DEFAULT '[]',
  required_scopes_json   TEXT NOT NULL DEFAULT '[]',
  allow_public_read      BOOLEAN NOT NULL DEFAULT FALSE CHECK (
    NOT allow_public_read OR effective_risk_tier = 'READ_ONLY'
  ),
  agent_allowed          BOOLEAN NOT NULL DEFAULT TRUE,
  max_reaction_depth     INTEGER NOT NULL DEFAULT 3 CHECK (
    max_reaction_depth >= 0 AND max_reaction_depth <= 16
  ),
  policy_expr_ref        TEXT,
  policy_version         BIGINT NOT NULL DEFAULT 1,
  updated_at             TEXT NOT NULL,
  PRIMARY KEY (environment, tenant_id, service_id, method),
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
  ),
  CHECK (
    (CASE effective_approval_mode
      WHEN 'NONE' THEN 0
      WHEN 'STEP_UP_HUMAN' THEN 1
      WHEN 'DUAL_APPROVAL' THEN 2
    END) >=
    (CASE declared_approval_mode
      WHEN 'NONE' THEN 0
      WHEN 'STEP_UP_HUMAN' THEN 1
      WHEN 'DUAL_APPROVAL' THEN 2
    END)
  ),
  CHECK (
    effective_risk_tier <> 'DESTRUCTIVE_ADMIN' OR effective_approval_mode <> 'NONE'
  )
);

-- 11. approval_requests: Single-use, RFC 8785 JCS args-bound step-up HITL records with anti-self-approval.
CREATE TABLE approval_requests (
  approval_id           TEXT PRIMARY KEY,
  environment           TEXT NOT NULL,
  tenant_id             TEXT NOT NULL DEFAULT 'local',
  service_id            TEXT NOT NULL,
  method                TEXT NOT NULL,
  idempotency_key       TEXT NOT NULL CHECK (length(trim(idempotency_key)) > 0),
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
  expires_at            TEXT NOT NULL,
  consumed_at           TEXT,
  created_at            TEXT NOT NULL,
  CHECK (approver_sub IS NULL OR approver_sub <> requester_sub),
  CHECK (second_approver_sub IS NULL OR second_approver_sub <> requester_sub),
  CHECK (second_approver_sub IS NULL OR (approver_sub IS NOT NULL AND second_approver_sub <> approver_sub)),
  CHECK (
    status NOT IN ('APPROVED', 'CONSUMED')
    OR (approver_sub IS NOT NULL AND (required_approvers = 1 OR second_approver_sub IS NOT NULL))
  )
);

-- 12. api_keys: Optional scoped headless workload credentials (omitted when OIDC/IdP-only).
CREATE TABLE api_keys (
  key_id                TEXT PRIMARY KEY,
  environment           TEXT NOT NULL,
  tenant_id             TEXT NOT NULL DEFAULT 'local',
  key_hash              TEXT NOT NULL UNIQUE,
  owner_sub             TEXT NOT NULL,
  agent_act             TEXT NOT NULL,
  allowed_services_json TEXT NOT NULL DEFAULT '[]',
  allowed_commands_json TEXT NOT NULL DEFAULT '[]',
  max_risk_tier         TEXT NOT NULL CHECK (
    max_risk_tier IN ('READ_ONLY', 'LOW_MUTATION', 'HIGH_MUTATION', 'DESTRUCTIVE_ADMIN')
  ),
  rate_limit_rpm        INTEGER NOT NULL CHECK (rate_limit_rpm > 0),
  expires_at            TEXT NOT NULL,
  revoked_at            TEXT,
  created_at            TEXT NOT NULL
);
```

---

## 5. Complete OPA Rego Reference Policy (Production Governance)

Enforces deterministic authorization strictly outside the LLM loop. Uses explicit `ActorKind` (zero fail-open `is_agent` negation), `(environment, tenant_id)` isolation, explicit public-read handling for empty roles/scopes, mandatory `declared_approval_mode` floor enforcement, anti-self-approval, pre-verified DB approval claims (never raw `approval_token` strings inside OPA decision logs), and the complete `approved_step_up` allow path.

**Mandatory Brain Transaction Ordering:** Check the idempotency ledger (`operations`) **BEFORE** marking an `approval_requests` row `CONSUMED`, then commit `CONSUMED` + pending operation state in one ACID transaction so network-timeout retries replay safely without failing with `ERROR_CODE_APPROVAL_INVALID`.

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

---

## 6. Supply-Chain Hygiene, Stage 1-5 CI Matrix, Control Parity & Metrics Gate

### 6.1 Supply-Chain Pinning & Hygiene Checklist
- [ ] **Stack consolidation:** Consolidate the ecosystem onto one primary language wherever practical to minimize toolchain drift and simplify security audits.
- [ ] **Exact direct pins & locked lockfile installs:** Leaf applications pin exact versions; CI runs locked lockfile installs only (`cargo --locked`, `npm ci`, `pip install --require-hashes`, `uv sync --frozen`) and disables untrusted lifecycle scripts (`--ignore-scripts`, `--only-binary=:all:`, zero-secret build sandboxes).
- [ ] **Manifest + lockfile CODEOWNERS:** Both dependency manifests (`package.json`, `Cargo.toml`, `pyproject.toml`) and lockfiles require human security review; block `--extra-index-url` private-package confusion.
- [ ] **40-character commit SHAs & digest-pinned containers:** Every CI action (`uses: org/action@<40-char-sha>`) and OCI base image (`@sha256:...`, non-root UID, read-only rootfs) is immutably pinned.
- [ ] **Routine cooldown + Emergency Zero-Day / KEV Bypass:** Routine updates wait a 3-7 day release-age cooldown, while verified zero-days and CISA KEV advisories bypass cooldown immediately under fail-closed CI scanners (`osv-scanner`, `cargo-audit`, Trivy).
- [ ] **Three-Zone Trust Model with Explicit Egress Allowlist:** Ephemeral zero-secret fetcher (Zone 2) -> offline SHA-256 + SLSA/Sigstore verifier (Zone 3) -> Explicit Egress Allowlist runtime (Zone 1: core services declare permitted outbound endpoints explicitly, default-deny everywhere else).
- [ ] **Never-Hand-Roll security boundaries:** Use audited, pinned libraries for crypto, TLS, OAuth/OIDC/JWT, ACID storage/consensus, AND the 7 subtle CVE-dense domains (URL/IP SSRF canonicalization, Unicode/bidi/ANSI/path normalization, RFC 8785 JCS canonical JSON, ReDoS-prone regexes, fixed-point currency rounding, IANA/DST timezones, and HTTP/YAML/SQL/CSV escaping/parsing).

### 6.2 Five-Stage Testing CI Matrix (`Stage 1` through `Stage 5`)
All five stages are language-agnostic design patterns adapted to the team's single consolidated language. Hardened against LLM Proof Theater: enforce Test-First (TDD), emit CI-signed immutable Proof Artifacts (never agent-pasted logs), and run mutation or adversarial review checks on critical modules.

| Stage | Trigger | Required Scope & Mechanical Gate | CI-Signed Proof Artifact |
| :--- | :--- | :--- | :--- |
| **Stage 1: Unit tests** | Every save & PR | Fast, zero-I/O unit + property-based tests on pure `core/` modules (sibling `_test` files or inline blocks per language convention). | CI-signed unit + shrunken PBT receipt. |
| **Stage 2: Integration tests** | Every PR | Real compiled binaries against isolated real dependencies (DB, sockets, auth, containers) plus **sim-drift check** replaying saved Stage 3 transcripts. | CI-signed real-dep pass + zero-divergence log. |
| **Stage 3: Deterministic simulation tests** | PR seeds; long runs pre-release | Stateful cores behind mandatory **Simmed I/O Seams** (virtual clock/network/storage, `faults -> calm -> ## Invariants`) + black-box wire fault tests; excluded from release builds. | CI-signed commit + PRNG seed replay summary. |
| **Stage 4: Agent fuzzing tests** | Audit Slot 4 & pre-release | Bounded hunter team (`<= 3` hunters, `<= 40` calls, `<= 20 min`) attacking stateful/authz `## Invariants` via machine-readable entry points. | Minimal reproducer codified into Stage 1, 2, or 3. |
| **Stage 5: Control-plane parity tests** | Fast PR split; full GUI nightly | Fast API/CLI/MCP parity (scenarios 1-6 + HITL) on every PR; full headless browser/GUI chaos (scenarios 7-14) nightly/pre-release; expiry-checked `parity-debt.lock` + red duplicate-effect meta-check. | CI-signed multi-surface parity receipt + red meta-check log. |

**Unified Stage Runner Skeleton (`./scripts/ci.sh --check`):**
```sh
#!/usr/bin/env sh
set -eu

# Mechanical owned_paths & Small-tier guard on Worker PRs
./scripts/check-ticket-guards.sh

# Stage 1: Fast zero-I/O unit + PBT tests
./scripts/run-stage1-unit.sh --locked

# Stage 2: Real-dependency integration + Stage 3 sim-drift replay
./scripts/run-stage2-integration.sh --with-sim-drift

# Stage 3: Deterministic simulation regression seeds over Simmed I/O Seams
# Release builds MUST omit sim build flags so sim adapters never ship.
./scripts/run-stage3-sim.sh --sim-enabled --saved-seeds

# Stage 5 (conditional on shared Control Plane): Fast PR parity + red meta-check
if [ -f "parity-debt.lock" ]; then
  ./scripts/run-stage5-parity.sh --mode pr-fast --verify-debt-lock --verify-duplicate-effect-fails
fi
# Nightly/pre-release runs Stage 5 --mode full-gui-chaos and Stage 4 Agent Fuzzing.
```

### 6.3 Stage 5 Control Parity Verification Checklist
- [ ] **Zero Surface bypasses:** UI (via thin Edge Adapter for browsers), CLI, MCP, and Automation connect strictly as `PEER_ROLE_CLIENT` and import zero database client drivers (static import lint).
- [ ] **Progressive MCP discovery & naming headroom:** Above ~50 tools, expose lightweight discovery meta-tools or role/domain-sharded `/mcp/<bundle>` endpoints (`<= 40` tools) so tool catalogs stay well inside the `<35%` context cap; enforce `len(service_id) <= 24` and `len(method) <= 28` so MCP host prefixes fit cleanly inside the 64-character LLM tool-name ceiling.
- [ ] **Complete parity inventory & expiry enforcement:** Every UI action, CLI subcommand, and MCP tool maps 1:1 to `(service_id, method)` with one of 5 evidence states (`verified`, `declared-only`, `missing`, `blocked`, `non-action`). Every `blocked` exemption carries a hard CI expiry date; every `non-action` runs under a zero-write spy assertion.
- [ ] **Brownfield debt ratchet:** Legacy gaps live in checksummed `parity-debt.lock` (+ SHA-256); CI fails on any new `missing` or `declared-only` action.
- [ ] **Multi-surface isolated replay across 14 core scenarios (1-6 + HITL on every PR; 7-14 nightly/pre-release):**
  1. Happy-path mutation (identical receipt, post-state hash, and `AuditRecord`)
  2. Normalized no-op repeat (`no_op = true`, `0` new revisions, `0` pushes)
  3. Unauthorized human/agent principal denied (`ERROR_CODE_POLICY_DENIED`, `0` mutations, denial audited)
  4. Concurrent CAS edit conflict (stale `expected_rev` returns `ERROR_CODE_CAS_CONFLICT`)
  5. Lost commit reply retry (same `idempotency_key` hits Idempotency-Before-Approval-Consume/CAS; `0` duplicate effects)
  6. Reused `idempotency_key` with changed args (`ERROR_CODE_IDEMPOTENCY_MISMATCH`, `0` mutations)
  7. Ambiguous non-idempotent toggle (`RECONCILING` via `GetOperation`; zero blind replay or local fallback)
  8. Service refusal (`OUTCOME_NACK` marks `REFUSED`, keeps LKG, never shows "Applied")
  9. Monotonic `ConfigUndo` (commits restored snapshot at `current_rev + 1`; returns `ERROR_CODE_UNDO_CONFLICT` on interleaved batch undo)
  10. Staggered multi-subscriber convergence and stale heartbeat (`UNKNOWN`, `all_required_converged = false`, `last_known_good_rev` unchanged)
  11. Brain outage on a connected Surface (fail-closed stop, cached state marked stale, zero local mutation fallback)
  12. Single-Service outage (failing Service opens breaker `ERROR_CODE_CIRCUIT_OPEN`; peers stay healthy)
  13. `brain_epoch` / `history_generation` reset (`WatchState` emits `resnapshot_required = true`; clean snapshot rebuild)
  14. Live manifest update (`catalog_revision` advances, MCP emits `list_changed`, stale catalog rejected before dispatch)
- [ ] **Anti-false-green meta-check:** CI includes a negative test injecting 1 duplicate effect and requiring the parity comparator to **fail**.

### 6.4 Standardized Performance Metrics CI Gate (`Metric Tier 0 / 1 / 2`)
Keep key operational baselines always-on while avoiding hot-loop tax or high-cardinality explosions in your single consolidated language:
- [ ] **Metric Tier 0 always-on & mergeable:** `ControlPlane.QueryMetrics` defaults `max_tier` to `METRIC_TIER_KEY_ALWAYS_ON` (Metric Tier 0), returns mergeable `HistogramBucket` + `sample_count` + `sample_sum` + explicit `dropped_samples` (never unmergeable precomputed percentiles), and clamps responses (`<= 200` series, `<= 32 KiB`, `truncated = true` + `next_page_token`).
- [ ] **Single-language Metric Tier 1 and Metric Tier 2 gating:**
  - *AOT compile-out languages (Rust, Go, C/C++, bundled JS):* Release CI verifies Metric Tier 1 and Metric Tier 2 probes compile to zero-sized no-ops (`size_of == 0` assertions or symbol-table checks confirming probe symbols are absent from default release binaries).
  - *Dynamic/JIT languages (Python, JVM, unbundled Node):* Gate Metric Tier 1 and Metric Tier 2 behind explicit runtime config flags or eBPF/profiler hooks. **Never use Python `-O` to elide probes**, because `-O` strips `assert` statements and disables runtime invariant checks.
- [ ] **Static label allowlist + canary tracking:** Ingestion and CI lints allow ONLY bounded-cardinality keys (`service_id`, `method`, `surface`, `outcome`, `risk_tier`, `stage`, `release_track`), failing closed on raw user IDs, request IDs, or file paths.
