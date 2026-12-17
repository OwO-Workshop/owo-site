# Adoption Starter Templates

Copy-pasteable, vendor-neutral starter templates accompanying **"How to Design Multimodal Software with and for Agents"**. Every template is tracker-agnostic, language-agnostic, and ready to drop into a greenfield or brownfield repository on Day 1.

---

## 1. Minimal `AGENTS.md` Context Diet Skeleton (`<= 4,200` Bytes)

Keep always-on repository instructions strictly at or under **4,200 bytes** raw UTF-8 (~1,000 tokens) and visible session-start skill/tool descriptions at or under **1,200 bytes** total so both Driver and Worker agents remain in the **Smart Zone**. Move detailed standards, the five-stage testing methodology, and runbooks to on-demand guides read just-in-time.

```markdown
# Repository Agent Instructions

## On-Demand Guides (Read Only When Relevant)
- Coding, 5-Stage Testing & Entry Points: `docs/agents/programming.md`
- Ticket Runbook, Worktrees & Merge Policy: `docs/agents/workflow.md`
- Daily Audits, Ratchet Queue & Quality Gate: `docs/agents/audits.md`

## Roles & Context Hygiene
- **Driver (main chat):** Talks to humans, runs adversarial grilling, cuts vertical-slice tickets, dispatches workers, reports concisely. NEVER writes production code or performs heavy multi-file research directly.
- **Workers (subagents):** Execute one scoped ticket inside an isolated worktree and runtime envelope. Never touch files outside `owned_paths`.
- **Workflow Order:** Plan -> Ticket -> Work. Humans shape tickets; agents finish them.

## Repository Authority Settings
- Tracker: `<github | linear | jira | local-single-actor>`
- Merge level: `Restrictive` (default; options: `Restrictive`, `Branch Dominion`, `Free Rein`)
- Merge deploys: `no` | Autonomous deploy: `no`
- Shared/critical-path directories: `units/ledger/core/`, `units/authz/core/`

## Non-Negotiable Code & Architecture Rules
- **Handle every error:** Propagate with context or recover deliberately; assert impossible internal states; return typed errors on external input, never panic.
- **Test first (TDD):** Write a failing test that fails for the right reason before editing production code. Assert exact error variants and unchanged state.
- **Anti-contagion:** Match clean existing style, never copy deprecated APIs, lint-suppressed blocks, or `shortcut:` workarounds.
- **Minimal diff:** One ticket, one fix. Log out-of-scope findings; never bundle refactors.
- **Multimodal parity:** UI, CLI, and MCP connect strictly as thin `PEER_ROLE_CLIENT` projections to the Brain. Never bypass the Control Plane or replay failed connected mutations locally.
- **Supply chain:** Prefer stdlib/native first; hand-roll small pure utilities (<= 250 LOC) with tests; NEVER hand-roll crypto, TLS, OAuth/OIDC/JWT, ACID storage/consensus, or untrusted security-boundary parsers. Never run live package installs during coding tickets - stop for human dependency review.

## Zero-Token Verification & Reporting
- Run the single repo CI script (`./scripts/ci.sh --check`) before opening any PR.
- Lead every human update with the answer or ask in 1-2 short sentences. Cite exact command output or `file:line` evidence for every "passes/fixed/done" claim; mark unchecked items unverified.
- On any reviewer catch or verification bounce, record `ratchet-candidate: <class> -> <type|lint|test>` on the ticket.
- Delete worktrees, temp branches, and scratch files at teardown.
```

**CI Byte-Budget Checks (add to `./scripts/ci.sh`):**
```sh
test "$(wc -c < AGENTS.md)" -le 4200 || { echo "FAIL: AGENTS.md exceeds 4,200-byte Context Diet cap"; exit 1; }
test "$(wc -c < skills-catalog-summary.txt)" -le 1200 || { echo "FAIL: visible skill/tool descriptions exceed 1,200-byte cap"; exit 1; }
```

---

## 2. Vertical-Slice Ticket Template & Atomic Git Ref CAS Lease (`refs/claims/<id>`)

### 2.1 Vertical-Slice Ticket Template
Cut every ticket vertically through all layers needed to verify one observable behavior inside one Smart-Zone lifecycle.

```markdown
## Context & Problem
<1-3 sentences describing the user or system problem and why it matters.>

## Scope (Vertical Slice)
- In scope: <single end-to-end behavioral slice>
- Out of scope: <explicit exclusions preventing scope creep>
- Owned paths: `<glob list used for parallel collision checks>`

## Dependencies & Execution Metadata
- Wave: `Wave 1`
- Blocked by: `none` (or `#138`)
- Mode: `AFK` | `HITL`
- Tier: `Small` | `Standard` | `Operational` | `Research`

## Intent & Checkable Invariants
- INV-1: <falsifiable predicate, e.g., "Reusing idempotency_key with different args returns IDEMPOTENCY_MISMATCH with 0 mutations.">
- INV-2: <falsifiable predicate>

## Acceptance & Target Proof Artifact
- [ ] Red-Green-Refactor tests pass across Stages `<1, 2, 3, 5>` (in-file unit, integration/drift, sim, control-plane parity)
- [ ] Unified CI script passes cleanly (`./scripts/ci.sh --check`)
- [ ] Proof Artifact attached (**Review Proof, Not Code**): `<CLI JSON transcript | DST seed summary | Stage 5 parity log | negative security transcript>`
```

### 2.2 Atomic Git Ref CAS Lease Schema (`refs/claims/<ticket-id>`)
Avoids duplicate work across parallel agents on trackers without native CAS leases (GitHub Issues, Jira, Linear). Store this JSON in an empty-tree commit pushed to `refs/claims/<ticket-id>`:

```json
{
  "schema_version": 1,
  "ticket_id": "142",
  "actor": "worker-07@buildhost-a/9f4c2a1b",
  "actor_type": "agent",
  "driver_id": "driver@workstation/3e1a9d04",
  "lease_epoch": 1,
  "acquired_at": "2026-05-12T14:00:00Z",
  "expires_at": "2026-05-12T15:00:00Z",
  "ttl_seconds": 3600,
  "branch": "agent/142-cas-config-reload",
  "owned_paths": [
    "units/config/src/**",
    "units/config/tests/**"
  ]
}
```

**Atomic Acquisition, Fencing Verification & Release Mechanics:**
```sh
# 1. Acquire (expecting ref absence - non-zero exit = lost race, back off immediately)
EMPTY_TREE=$(git hash-object -t tree /dev/null)
LEASE_OID=$(git commit-tree "$EMPTY_TREE" < lease.json)
git push origin "$LEASE_OID:refs/claims/142" --force-with-lease=refs/claims/142:

# 2. Verify fencing token (lease_epoch) before any external PR/issue write
git fetch -q origin refs/claims/142 && git show -s --format=%B FETCH_HEAD

# 3. Release atomically on close or handoff to human (expecting our exact LEASE_OID)
git push origin :refs/claims/142 --force-with-lease="refs/claims/142:$LEASE_OID"
```
*Rules:* Agent leases default to `ttl_seconds: 3600` (auto-renewed per runbook step). Human claims set `"actor_type": "human"` and `"expires_at": null` (indefinite, immune to automated preemption).

---

## 3. Four-Audit Rotation Schedule, Ratchet Queue & Throughput Quality Gate

### 3.1 Rotating Daily Audits (Oldest-First, 1/Day/Project, Zero-Token No-Op Hook)

| Slot | Audit | Core Question | Outputs (Suggestions Only; Human Promotes to Tickets) |
| :--- | :--- | :--- | :--- |
| **1** | **Clean-Slate & Hygiene** | How far from zero open authored issues/PRs? Which prose rules can graduate to code? | Backlog triage buckets, top 1-3 Ratchet Graduation tickets, 30-day Quality Gate metrics. |
| **2** | **Architecture Deepening** | Where have shallow wrappers, leaky seams, or illegal imports crept in? | Module deepening and boundary-consolidation ticket suggestions. |
| **3** | **Minimalism & Pruning** | What dead code, speculative flags, abstractions, or `shortcut:` debt can be deleted? | Deletion/simplification candidates and shortcut debt ledger. |
| **4** | **Adversarial Agent Fuzzing** | What breaks when bounded hunter agents attack `## Invariants` via agent entry points? | Reproducer tickets targeting crashes, hangs, or invariant violations (never clean typed errors). |

### 3.2 Ratchet Queue & 4-Rung Prose-to-Code Ladder
At ticket close, harvest `ratchet-candidate:` and verification-bounce lines automatically into `audits/<project>.md` under `## Ratchet queue`. Graduate recurring classes to the **highest rung** that eliminates them at 0 token cost:
1. **Rung 1 - Type or Boundary:** Make invalid states unrepresentable (e.g., integer `Cents` type, pure zero-I/O `core/` boundary).
2. **Rung 2 - Deterministic CI Lint / Hook:** Fail CI with a positive remediation hint naming the safe abstraction; **delete the redundant prose rule immediately**.
3. **Rung 3 - Behavioral / Property / Sim Test:** Codify the exact shrunken PBT case or deterministic simulation seed.
4. **Rung 4 - Prose (Last Resort):** Irreducible judgment calls only, with a checkable criterion.

### 3.3 Throughput Quality Gate Config (`quality-gate.yaml`)
```yaml
quality_gate:
  window_days: 30
  metrics:
    revert_query: 'git log --since="30 days ago" --grep="^Revert" --oneline'
    ratchet_queue_file: "audits/<project>.md"
  trip_conditions:
    max_30d_revert_rate: 0.10        # > 10% reverted merged PRs in rolling 30d
    max_7d_revert_count: 2           # >= 2 reverts in any rolling 7d window
    max_unratcheted_repeats: 3       # >= 3 occurrences of one mistake class without Rung 1-3 fix
  on_trip:
    pause_feature_dispatch: true
    allowed_ticket_types: ["guardrail", "revert_fix", "security"]
    downgrade_merge_authority_step: true
    require_guardrail_merged_to_reset: true
```

---

## 4. `brain_control` 6-Table + Governance SQL Starter Schema

Physically isolate **`brain_control`** (small, strictly ACID transactional store owned exclusively by the Brain via `ROLE brain_rw`) from **`brain_telemetry`** (append-only OTLP logs, traces, metrics, and immutable dual-principal `audit_events`).

- **Engine Guidance:** Use **PostgreSQL** (distributed single-family default) or **single-writer SQLite WAL** (local single-host single-family default) for `brain_control`. Use **ClickHouse** for high-volume append-only `brain_telemetry`, immutable audit lakes, and analytical Services (pairing Postgres `brain_control` + ClickHouse `brain_telemetry` in Enterprise Fleet, or enforcing strict single-writer Keeper-linearized append-only discipline if an org mandates 100% ClickHouse).
- **Mandatory Commit Invariant:**
  1. Authenticate `PrincipalContext` and evaluate central policy (`command_policies` / OPA / Cedar).
  2. Check `(environment, service_id, principal_sub, principal_act, idempotency_key)` + `canonical_input_digest` in `operations` **BEFORE** checking `expected_rev` CAS! Exact match returns original receipt; digest mismatch fails closed (`IDEMPOTENCY_MISMATCH`) with zero effect.
  3. Validate schema and reject plaintext secrets fail-closed (`SECRET_REJECTED`).
  4. Check `expected_rev` CAS (`CAS_CONFLICT` on mismatch - runs before no-op so stale writers with a new key never mask conflicts).
  5. Normalized no-op edits return current revision with `no_op = true`, zero new revision, and zero push dispatch.
  6. Commit `settings`, `revisions`, `operations`, `events`, and frozen `deliveries` in **one ACID transaction**; notify subscribers *only after commit*.
  7. Rollbacks/undos **never decrement** `revision` - they commit a new row at `current_rev + 1`.
  8. `environment` is server-bound to the Brain instance's configured environment (never client-supplied).

```sql
-- ============================================================================
-- brain_control: 6 Core Transactional Tables + Central Governance Tables
-- Dialect: PostgreSQL (adapt TIMESTAMPTZ/JSONB/TEXT[] to TEXT for SQLite WAL)
-- ============================================================================

-- 1. settings: Current pointer per (environment, service_id, document). Only Brain updates it.
CREATE TABLE settings (
  environment    TEXT NOT NULL,
  service_id     TEXT NOT NULL,
  document       TEXT NOT NULL DEFAULT 'default',
  current_rev    BIGINT NOT NULL DEFAULT 0 CHECK (current_rev >= 0),
  schema_version TEXT NOT NULL,
  content_sha256 TEXT NOT NULL,
  updated_at     TIMESTAMPTZ NOT NULL,
  PRIMARY KEY (environment, service_id, document)
);

-- 2. revisions: Immutable validated snapshots (or external secret-ref URIs; zero plaintext secrets).
CREATE TABLE revisions (
  environment    TEXT NOT NULL,
  service_id     TEXT NOT NULL,
  document       TEXT NOT NULL DEFAULT 'default',
  revision       BIGINT NOT NULL CHECK (revision >= 1),
  parent_rev     BIGINT,
  schema_version TEXT NOT NULL,
  content_json   JSONB NOT NULL,
  content_sha256 TEXT NOT NULL,
  batch_id       TEXT NOT NULL,
  author_sub     TEXT NOT NULL,
  author_act     TEXT NOT NULL,
  created_at     TIMESTAMPTZ NOT NULL,
  PRIMARY KEY (environment, service_id, document, revision)
);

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

-- 4. events: Commit-ordered, redacted event log fenced by (history_generation, sequence).
CREATE TABLE events (
  history_generation BIGINT NOT NULL,            -- Matches brain_epoch; forces resnapshot on reset
  sequence           BIGINT NOT NULL,
  event_id           TEXT NOT NULL UNIQUE,
  operation_id       TEXT REFERENCES operations(operation_id),
  environment        TEXT NOT NULL,
  service_id         TEXT NOT NULL,
  origin_client_id   TEXT NOT NULL,              -- Suppresses client writeback echoes
  event_type         TEXT NOT NULL,
  redacted_payload   JSONB NOT NULL,
  committed_at       TIMESTAMPTZ NOT NULL,
  PRIMARY KEY (history_generation, sequence)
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

-- 6. observations: Live per-instance applied state & heartbeat freshness fenced by instance_epoch.
CREATE TABLE observations (
  instance_id         TEXT PRIMARY KEY,
  environment         TEXT NOT NULL,
  service_id          TEXT NOT NULL,
  instance_epoch      BIGINT NOT NULL CHECK (instance_epoch >= 1),
  last_seq            BIGINT NOT NULL DEFAULT 0,
  applied_rev         BIGINT NOT NULL DEFAULT 0,
  applied_hash        TEXT NOT NULL,
  ready               BOOLEAN NOT NULL DEFAULT FALSE,
  last_state_at       TIMESTAMPTZ NOT NULL,
  last_heartbeat_at   TIMESTAMPTZ NOT NULL
);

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

-- Optional Credential Table (Profile 2 / Headless Scoped API Keys; omitted when IdP-only).
CREATE TABLE api_keys (
  key_id            TEXT PRIMARY KEY,
  key_hash          TEXT NOT NULL UNIQUE,        -- Argon2id / SHA-256 hash; never plaintext
  owner_sub         TEXT NOT NULL,               -- Delegating human owner
  agent_act         TEXT NOT NULL,               -- Acting workload/agent identity
  allowed_services  TEXT[] NOT NULL,
  allowed_commands  TEXT[] NOT NULL,             -- Explicit allowlist; wildcard '*' forbidden by default
  max_risk_tier     TEXT NOT NULL CHECK (
    max_risk_tier IN ('READ_ONLY', 'LOW_MUTATION', 'HIGH_MUTATION', 'DESTRUCTIVE_ADMIN')
  ),
  rate_limit_rpm    INTEGER NOT NULL CHECK (rate_limit_rpm > 0),
  expires_at        TIMESTAMPTZ NOT NULL,
  revoked_at        TIMESTAMPTZ,
  created_at        TIMESTAMPTZ NOT NULL
);
```

---

## 5. CI Supply-Chain Pinning, Five-Stage Testing Matrix & Control Parity

### 5.1 Supply-Chain Pinning & Three-Zone Hygiene Checklist
- [ ] **Exact direct pins & single lockfile:** CI rejects `^`, `~`, `*`, `>=`, `latest`, or multiple lockfiles per ecosystem.
- [ ] **Frozen installs only:** CI runs `--locked` / `npm ci` / `pip install --require-hashes` / `uv sync --frozen`.
- [ ] **40-character commit SHAs:** Every CI workflow action (`uses: org/action@<40-char-sha>`) and external agent skill pack is SHA-pinned (zero mutable `@v4` or `@main` tags).
- [ ] **Digest-pinned containers & toolchains:** Every OCI base image uses `@sha256:...` with non-root UID and read-only rootfs; toolchains are pinned via manifest.
- [ ] **Anti-slopsquatting guard:** Pre-tool hooks block coding agents from running live package installs; any new dependency triggers human supply-chain review.
- [ ] **Scheduled patch hygiene:** Renovate/Dependabot runs with a 3-7 day release-age cooldown for routine bumps and immediate PRs for verified CVEs.
- [ ] **Three-Zone verification:** Ephemeral zero-secret fetcher (Zone 2) -> offline SHA-256 + SLSA/Sigstore verifier (Zone 3) -> zero-network core runtime (Zone 1).
- [ ] **Never-Hand-Roll & Native-First gates:** Crypto, TLS, OAuth/OIDC/JWT, ACID storage/consensus, and untrusted security parsers use audited libraries; custom native-API overrides stay under a downward-only CI ceiling.

### 5.2 Five-Stage Testing CI Matrix (**Review Proof, Not Code**)
Every PR emits executable Proof Artifacts across the five stages so humans review proof instead of raw diffs. Findings caught in Stages 4 and 5 drop down into permanent regression tests in Stages 1 to 3.

| Stage | Trigger | Required Scope & Mechanical Gate | Proof Artifact |
| :--- | :--- | :--- | :--- |
| **1. In-file unit tests** | Every save & PR | Co-located inline unit + PBT tests (`#[cfg(test)] mod tests`, Zig `test {}`, or sibling unit files); pure in-memory `core/`, zero I/O. | One-line unit + shrunken PBT pass log. |
| **2. Integration tests** | Every PR | Real compiled binaries vs. isolated real deps (DB, sockets, auth, containers) plus **sim-drift check** replaying saved Stage 3 transcripts (fails red on divergence). | Real-dep pass + sim-drift zero-divergence log. |
| **3. Sim tests** | PR seeds; long runs pre-release | Single PRNG seed + virtual clock (`faults -> calm -> ## Invariants`); **compile-time excluded** from release binaries; opt-in formal checks on money/authz/idempotency triggers. | Commit + PRNG seed replay summary. |
| **4. Agent fuzzing tests** | Daily audit (Slot 4) & pre-release | Unscripted hunter team (`<= 3` hunters, `<= 40` calls, `<= 20 min`) probing machine-readable entry points vs. `## Invariants`. Crash/hang/invariant break = finding; typed error = pass. | Minimal reproducer codified at Stage 1, 2, or 3. |
| **5. Control plane tests** | Every feature PR (conditional on Brain) | Isolated UI/CLI/MCP fixture replay across 14 parity scenarios (`1`/`0` effect counts, fail-closed outages), 5 evidence states + checksummed `parity-debt.lock`, and **red anti-false-green duplicate-effect meta-check**. | Multi-surface parity receipt + red meta-check log. |

**Unified Stage Runner Skeleton (`./scripts/ci.sh --check`):**
```sh
#!/usr/bin/env sh
set -eu

# Stage 1: In-file unit + PBT tests (fast, in-memory, zero I/O)
./scripts/run-stage1-unit.sh --locked

# Stage 2: Real-dependency integration + Stage 3 sim-drift replay
./scripts/run-stage2-integration.sh --with-sim-drift

# Stage 3: Compile-time-only deterministic sim regression seeds
# Release builds MUST omit --features sim so sim adapters never ship.
./scripts/run-stage3-sim.sh --features sim --saved-seeds

# Stage 5 (conditional on shared Control Plane): Parity + anti-false-green meta-check
if [ -f "parity-debt.lock" ]; then
  ./scripts/run-stage5-parity.sh --verify-debt-lock --verify-duplicate-effect-fails
fi
# Stage 4 (Agent fuzzing) runs on release tags and Slot 4 daily audit rotation.
```

### 5.3 Stage 5 Control Parity Verification Checklist
Run on every PR whenever multimodal Surfaces (UI, CLI, MCP, Automation) share a Control Plane:
- [ ] **Zero Surface bypasses:** UI, CLI, MCP, and Automation connect strictly as `PEER_ROLE_CLIENT` and import zero database client drivers (enforced by static import lint).
- [ ] **Complete parity inventory:** Every UI action, shortcut, CLI subcommand, and MCP tool maps 1:1 to a canonical `(service_id, method)` and carries one of 5 evidence states: `verified`, `declared-only`, `missing`, `blocked`, or `non-action`.
- [ ] **Brownfield debt ratchet:** Legacy gaps live in a checksummed baseline file (`parity-debt.lock` + SHA-256); CI fails on any new `missing` or `declared-only` action.
- [ ] **Multi-surface isolated replay:** Replay clean fixtures separately through UI, CLI, and MCP asserting identical results, errors, published state, and dual-principal audit records across all 14 core scenarios:
  1. Happy-path mutation (identical receipt, post-state hash, and `AuditRecord`)
  2. Normalized no-op repeat (`no_op = true`, `0` new revisions, `0` pushes)
  3. Unauthorized viewer/agent principal denied (`ERROR_CODE_POLICY_DENIED`, `0` mutations, denial audited)
  4. Concurrent CAS edit conflict (stale `expected_rev` returns `ERROR_CODE_CAS_CONFLICT`)
  5. Lost commit reply retry (same `idempotency_key` hits Idempotency-Before-CAS; `0` duplicate effects)
  6. Reused `idempotency_key` with changed args (`ERROR_CODE_IDEMPOTENCY_MISMATCH`, `0` mutations)
  7. Ambiguous non-idempotent toggle (`RECONCILING` via `GetOperation`; zero blind replay or local fallback)
  8. Service refusal (`OUTCOME_NACK` marks `REFUSED`, keeps LKG, never shows "Applied")
  9. Monotonic `ConfigUndo` (commits restored snapshot at `current_rev + 1`; fleet converges)
  10. Staggered multi-subscriber convergence and stale heartbeat (marks `UNKNOWN`, `all_required_converged = false`, never `APPLIED`)
  11. Brain outage on a connected Surface (fail-closed stop, cached state marked stale, zero local mutation fallback)
  12. Single-Service outage (failing Service opens breaker `ERROR_CODE_CIRCUIT_OPEN`; peers stay healthy)
  13. `brain_epoch` / `history_generation` reset (`WatchState` emits `resnapshot_required = true`; clean snapshot rebuild)
  14. Live manifest update (`catalog_revision` advances, MCP emits `list_changed`, stale catalog rejected before dispatch)
- [ ] **Anti-false-green meta-check:** CI includes a negative test that intentionally injects 1 duplicate effect and requires the parity comparator to **fail**.

### 5.4 Compile-Out Performance Metrics CI Gate
Run alongside release builds so built-in metrics stay always-on for key baselines without taxing hot paths or exploding cardinality:
- [ ] **Tier 0 always-on & bounded:** `ControlPlane.QueryMetrics` keeps key operational baselines active in release and enforces policy plus server-clamped caps (`<= 200` series, `<= 32 KiB`, `truncated = true` + `next_page_token`).
- [ ] **Zero-cost Tier 1/2 compile-out:** Release CI verifies Tier 1/2 probes compile to zero-sized no-ops (`size_of == 0` assertions or `nm` / bundle grep checks confirming probe symbols are absent from default release binaries).
- [ ] **Static label allowlist:** Ingestion and CI lints allow only bounded-cardinality keys (`service_id`, `method`, `surface`, `outcome`, `risk_tier`, `stage`), failing closed on raw user IDs, request IDs, or file paths.
