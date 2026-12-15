# Control Plane First

**Implementation brief · Pattern version 2**

The control layer is a neutral protocol. It defines discovery, requests, replies and reports. A supervised, always-on broker implements it and provides the sole operational interface for the UI, CLI, agents and services. Even a request from Service One to Service Two goes through the broker.

A separate brain service can interpret state and choose actions. It uses the protocol just like any authorized client. Each domain service declares the semantics of its own actions and decides whether it can accept them. The broker checks identity, permissions and schema, stores shared configuration and relays messages. Keep business rules with their owner.

**Failure boundaries.** If the optional brain stops, manual operation remains available. Test this by taking the brain offline and repeating a permitted manual request. If the broker stops, verify that clients mark state stale and refuse to bypass it. Recover the broker independently of the brain.

Give every service one job and a bidirectional connection to the control plane. Commands, probes and configuration flow out. Heartbeats, state and results flow back. The owner does the work and reports what actually happened.

Use this pattern when settings drift across processes, changes require restarts, or operators cannot tell which services applied a change. Start with one owner, one live setting and one command.

**Agent assignment.** Inventory one real workflow in the target project. Map every entry point, the owner that can commit the effect, the authoritative settings and the evidence that proves success. Ship that workflow end to end before adding another. Sections 1–5 describe the reusable design. Section 6 shows how OwO applies it. The names and storage model are suggestions for a new system.

## 1. Draw the boundary

Supervise the broker independently. Start it before admitting operations. Monitor readiness, restart it after failure and recover durable intent before accepting new work. If replicas are needed, expose one logical authority and prevent multiple active writers. If the broker is unavailable, fail closed. Display the outage, mark cached observations stale and wait for recovery. Never switch to a direct service call, a configuration file or a database connection as a substitute.

Split by responsibility. The broker routes requests and reports outcomes. The data plane carries the workload. Once the plane authorizes a stream, the participants move the data directly. Keep operational decisions and service requests on the control plane.

| Component | Owns | Publishes |
| --- | --- | --- |
| Interface adapter | Input capture, temporary drafts, rendering | Typed requests and subscriptions |
| Control protocol | Shared message types, discovery and state conventions | Versioned schemas |
| Optional brain service | Interpret observations and select actions | Requests through the same broker under its own identity |
| Broker | Discovery, access policy, configuration, command routing and audit | Authorized catalog, desired revisions, operation receipts and freshness |
| Domain service | Business rules, work and domain records | Capabilities, observed state, progress and failures |
| Configuration subscriber | Applying a validated snapshot to its own running component | Active revision, effective values and any fallback reason |
| Optional release controller | Approved builds and rollout supervision | Build identity, deployment stage and rollback status |

Each owner controls its domain writes. The control database holds shared operational facts. Keep domain records, bulk streams and credentials in their respective stores. Store references to sensitive material in configuration. Keep bootstrap inputs minimal, such as the service identity and how to reach the plane. Inventory and retire independent configuration writers.

Only the owning service publishes its read-only view of the domain. The broker retains and serves the latest authorized projection. Other services and clients can subscribe or submit an action. They cannot edit that projection. Keep colors, widgets and layout out of domain messages. Publish a phase and reason code so each interface can choose its own presentation.

## 2. Specify the public interface first

Keep the broker small. Five generic families are sufficient for this design.

| Family | Shared responsibility |
| --- | --- |
| `service.*` | Register and discover owners, route calls, enforce deadlines and cycle limits, probe services and return operation receipts |
| `config.*` | Publish schemas, validate, read, revise, restore and watch shared settings |
| `state.*` and `events.*` | Serve current snapshots and ordered change notifications |
| `log.*` | Record, query and follow correlated operational evidence |
| `stream.open` | Negotiate authorized channels for bulk data with explicit limits and backpressure |

A new domain action belongs in a service manifest. Route it through `service.call` with an owner, action name and typed arguments. The service may add a capability without changing the broker. Keep local bootstrap limited to establishing identity, locating, starting, diagnosing or recovering the plane itself. Audit these exceptions and test that they cannot mutate domain state.

Define each action once in a versioned catalog. Include owner, input and result schemas, scope, required permission, approval rule, preconditions, effects, deadlines, retry policy, errors and readback. Offer the same discoverable catalog to the UI, CLI and agent adapters. A human-readable message can vary, but the typed outcome must agree.

Register each manifest with a version and content hash. Publish a catalog change when capabilities, schemas or permissions change. Refresh UI controls and settings forms, CLI help and argument validation, and Model Context Protocol (MCP) tool listings from the same authorized schemas. Refresh long-lived clients in place and check the catalog on each new CLI invocation. Revalidate calls on the server. Retire stale actions and return a typed compatibility error if a pending request uses an obsolete schema.

| Intent | Action | Observable result |
| --- | --- | --- |
| See current service state | `service.get` | Desired state, per-instance observations, age and failures |
| Follow changes | `state.watch` | Snapshot and resumable updates for the authorized scope |
| Request fresh evidence | `service.probe` | Correlated reply or an explicit timeout |
| Inspect settings | `config.get`, `config.history` | Current values, schema, revisions and redacted diffs |
| Edit or restore settings | `config.patch`, `config.restore` | New desired revision and operation ID |
| Force a live reload | `service.call` with the registered `reload_config` action | Applied revision or refusal with retained revision and reason |
| Submit a domain action | `service.call` | Operation ID, owner result and observable effect |
| Request an update | `release.request`, `release.rollback` | Rollout ID, target digest and stage |
| Resolve work | `operation.get` via `service.operation_get` | Latest disposition and per-target receipts |

Require authenticated identity, environment and resource scope on every call. Derive authority from the trusted session. Never accept an asserted role in an action payload. Filter discovery and reads, enforce admission centrally, and recheck sensitive actions and approvals at execution. Bind approval to the exact target, payload digest and expiry. A client can request approval through the plane. Only an authorized approver can grant it.

Keep temporary draft text and presentation choices in a view. Send every operational gesture, preference save, command, configuration edit and update through the plane. The CLI and agent adapters must have no private path to workers or databases. A small application can host the supervised broker and its owners in one process if every operational call still crosses that boundary.

### Discover, invoke and read back

An agent starts with the broker address, a trusted session and the common protocol. It can discover and invoke any registered action allowed in that session. The service name, action and typed arguments are data. Adding a service requires no client-specific code.

These examples define a portable JSON contract. Use the same versioned envelope on every transport. Echo the request ID. Return exactly one of `result` or `error` according to `ok`. Keep the protocol version, catalog revision, service schema version and configuration revision independent.

**Discover.** Request the permitted services, actions, parameter schemas, result schemas and readable state schemas. Here the session permits one service. The catalog uses JSON Schema 2020-12 for payloads.

```json
{"version":1,"id":"q1","method":"service.discover","params":{}}
```

```json
{
  "version": 1, "id": "q1", "ok": true,
  "result": {
    "catalog_revision": 7,
    "services": [{
      "service": "service-two", "schema_version": 1,
      "actions": [{
        "action": "preview", "effect": "read",
        "input_schema": {
          "type": "object", "required": ["limit"], "additionalProperties": false,
          "properties": {"limit": {"type": "integer", "minimum": 1, "maximum": 10}}
        },
        "result_schema": {
          "type": "object", "required": ["items"], "additionalProperties": false,
          "properties": {"items": {"type": "array", "items": {"type": "string"}, "maxItems": 10}}
        }
      }],
      "state_schema": {
        "type": "object", "required": ["status", "available"], "additionalProperties": false,
        "properties": {
          "status": {"type": "string", "enum": ["running", "paused"]},
          "available": {"type": "integer", "minimum": 0}
        }
      }
    }]
  }
}
```

**Invoke.** Select Service Two’s registered `preview` action and pass the integer 3. Validate parameters before dispatch. The broker authenticates the caller, checks current permissions and revision, validates the request again and routes it to the registered owner. The owner returns up to the requested number of items. Validate output against the declared result schema before forwarding it.

```json
{"version":1,"id":"q2","method":"service.call","params":{"catalog_revision":7,"service":"service-two","action":"preview","arguments":{"limit":3}}}
```

```json
{"version":1,"id":"q2","ok":true,"result":{"items":["A","B","C"]}}
```

**Read state.** Request the authorized owner snapshot independently. A preview leaves all eight items available. The outer fields tell the reader whose observation this is and how old it is. Only the nested `state` varies by service and must match its advertised schema. If an observation is stale, show its age and last known values and mark current status unknown.

```json
{"version":1,"id":"q3","method":"state.get","params":{"catalog_revision":7,"service":"service-two"}}
```

```json
{
  "version": 1, "id": "q3", "ok": true,
  "result": {
    "service": "service-two", "schema_version": 1,
    "heartbeat_age_ms": 2000, "state_age_ms": 1000, "stale": false,
    "state": {"status": "running", "available": 8}
  }
}
```

**Reject invalid input.** Reject unknown request fields, missing parameters, out-of-range values and mismatched types before invoking the owner. For instance, a request with ID `q4` containing `{"limit":"3"}` gets a typed error.

```json
{"version":1,"id":"q4","ok":false,"error":{"code":"invalid_argument","path":"/params/arguments/limit","expected":"integer","retryable":false}}
```

On registration, retirement, schema or permission changes, advance the catalog revision and signal `catalog.changed` to affected clients. Invalidate cached forms and tools. Reject an outdated call with `catalog_changed` before dispatch. Rediscover on notification, reconnect or revision mismatch. Recheck permissions and revalidate arguments before resubmitting. Require fresh confirmation when the meaning or effect changed. Ignore unknown optional response metadata within a supported envelope version. Reject unsupported versions and malformed payloads, including extra fields in a closed state schema. Never infer success from an unreadable result.

## 3. Build one source of configuration truth

Use one logical transactional store. The following relational model is a starting point. Include the environment or tenant scope `s` in every key and foreign key. A target identifies a unit of configuration and its subscribers. Choose a single shared target for settings that must change together. Scope revisions to that target and declare the scope in every response.

| Relation | Primary key | Essential fields and constraints |
| --- | --- | --- |
| targets | (s, target) | owner, schema_version, desired_revision, desired_mode, desired_generation, membership_version, desired_build_digest |
| configurations | (s, target, revision) | immutable document, content_hash, schema_version, parent_revision, actor, created_at |
| members | (s, target, membership_version, recipient) | immutable recipient identity, kind, required flag and rollout cohort |
| instances | (s, target, instance) | current_epoch, lease_until, last_seen, last_worker_seq, observed_mode, observed_generation, applied_revision, applied_hash, build_digest, failure |
| operations | (s, operation_id) | actor, request_id, input_hash, action, target, membership_version, expected_revision, desired_revision, desired_generation, artifact_digest, approval_ref, deadline, status, result. Unique (s, actor, request_id) |
| deliveries | (s, operation_id, recipient) | target, membership_version, command_id, epoch, attempt, stage, status, last_receipt. Unique (s, command_id) |
| outbox | (s, event_id) | operation_id, destination, typed payload, available_at, dispatch status |
| events | (s, history_generation, seq) | event_id, operation_id, target, instance, epoch, worker_seq, kind, redacted detail, recorded_at. Unique (s, event_id) |

Enforce a foreign key from each desired revision to its immutable configuration. Keep applied revision and observed generation nullable until reported. Use a configuration revision for an immutable document and a desired generation for a lifecycle or deployment decision. A worker reports the generation it actually reached. A new connection changes neither value.

At admission, atomically capture the target's membership version and create one delivery per selected recipient. Reference the operation and matching member row from each delivery. Retain old membership versions for the receipt lifetime. A change in membership triggers separate reconciliation. Never silently shrink the original denominator or authorize new recipients under an old approval. A removed member can be explicitly marked skipped with a reason. Keep domain effect receipts at the service that commits the effect.

Use a commit-ordered pair `(history_generation, seq)` for watches and a stable event ID for duplicate detection. Producer epoch and worker sequence describe the source of an observation. Leave them empty on broker-originated events. The outbox is a durable dispatch queue. A successful send alone cannot advance an operation to applied.

A command has separate milestones. **Accepted** means the plane committed intent. **Delivered** means the target received it. **Applied** means the target confirms the requested effect. For multiple recipients report progress such as 3 of 4, including each failure. A stale observation cannot establish current convergence. Keep historical operation results separate from current fleet health.

## 4. Implement one complete change

**Ask how Service One is doing.** The caller asks the broker for `service.get` on Service One. It reports **running · last heartbeat 2 seconds ago · applied revision 41 · log level normal**. Show the age of the state observation separately if it arrived at a different time. If heartbeats expire, mark the last report stale and current state unknown. Request a fresh snapshot on reconnect.

**Edit the setting.** In this fixture, the log level supports an explicit reload. Saving and applying it are separate operations.

1. Read the schema and current configuration through the plane. Submit `config.patch` for Service One with `log_level` set to `detailed`, expected revision 41 and a stable request ID.
2. Authorize the caller. Look up the request ID within actor and scope. For an accepted request, return its operation if the canonical input hash matches. Reject reuse with a different action, target, patch or expected revision. Check duplicates before treating the revision as stale.
3. In one transaction, validate the merged document and compare the expected revision. On conflict, return the current revision and let the editor refresh. If the expected revision matches and the normalized configuration is unchanged, return the current revision with no new revision and no dispatch. Otherwise commit revision 42, its parent, operation, intended recipients, audit event and outbox entries atomically. Enforce request uniqueness under concurrent edits.
4. Return the saved receipt. Show **desired 42 · detailed** and **active 41 · normal**. Notify subscribers of the edit. Clients correlate the origin of events to suppress writeback echoes while still consuming authoritative receipts.

**Force a reload through the plane.** Discover Service One’s declared `reload_config` capability. Invoke it via `service.call` with revision 42, its content hash, a new request ID and a deadline. If unsupported, report that limitation and keep the active value. The command requests immediate evaluation under the service’s normal validation and permission rules. It cannot override a restart requirement.

The broker checks that 42 is still desired and routes the command. Service One obtains the snapshot through the plane, validates it and checks for superseding changes before swapping the complete configuration at a safe boundary. If 42 is already active with the matching hash, return confirmation without repeating the swap. Record the owner receipt and query current state through the plane.

| Owner evidence | What to show | Next action |
| --- | --- | --- |
| Applied 42 with matching hash | Detailed logging active at 42 | Verify the fresh state, same process and one swap |
| Refused 42 with a reason | Desired 42, still running normal at 41 | Explain the cause. Correct the edit or request an approved restart if required |
| Deadline expired without evidence | Outcome unknown, last observed 41 | Look up the operation and refresh state before retrying |
| A newer revision superseded 42 | Request superseded | Fetch current intent before issuing another command |

To undo 42, submit the contents of 41 with expected revision 42. Record revision 43 and preserve history. For settings with multiple subscribers, show each observation separately. Report convergence only when all required observations are fresh and match.

## 5. Reconcile across process boundaries

For distributed services, one option is a bidirectional gRPC stream initiated by each worker. Keep the action contract independent of transport. Negotiate protocol and schema versions, exchange instance identity and supported actions, and reject incompatible writes with a clear recovery step.

- **Plane to worker.** Send configuration snapshots, commands, deadlines, probes and requests for a fresh state snapshot.
- **Worker to plane.** Send registration, heartbeats, observed state, progress, execution receipts and structured failures.
- **Freshness.** As an example, send heartbeats every 5 seconds and mark observations stale after 15 seconds without a heartbeat. Calculate age from the receiver's clock. Display last known state and age. Report readiness and progress separately. A service can answer a probe while work is stalled.
- **Worker ordering.** Issue a monotonically increasing epoch per instance when replacing its connection. Track `worker_seq` within that epoch. Ignore duplicates and reject reports from previous epochs. On a gap, request a fresh worker snapshot before consuming further deltas. Enforce fencing at the resource that commits effects so an obsolete worker cannot keep writing after replacement.
- **Broker drain.** Stop admitting new work on the draining broker. Send a drain notice with a reconnect window and finish or durably hand off accepted work by a deadline. Clients and workers reconnect with randomized jitter, then use bounded exponential backoff on failure. Resume by operation ID and cursor. An abrupt disconnect follows the same recovery path.
- **Recovery.** On reconnect, compare the reported active revision and hash with current intent. Send the latest compatible snapshot. Supersede obsolete pending configuration deliveries explicitly. Never skip independent commands just because a newer setting arrived. Bound queues and retry with backoff and jitter.
- **Reader ordering.** Return a snapshot and its cursor from one consistent read. Resume after the last consumed cursor in that authorized feed. Keep the history generation across broker restarts when the log survives. Change it if the history is rebuilt. On a generation change, expired cursor, permission change or reported loss, discard the partial view, fetch a fresh snapshot and resume from its cursor. A worker reconnect never resets the broker history.

Assume delivery can repeat. Persist the same command ID across attempts. Where possible, atomically record the worker receipt alongside the domain change. Use a downstream idempotency key for external effects when available. If an effect might have occurred and no reliable receipt exists, mark the outcome unknown and reconcile before retrying. A timeout alone cannot prove failure. Keep deduplication records longer than the allowed retry window.

During an outage, let safe work continue on the last validated configuration within a documented policy. Reject new mutations when durable admission is unavailable. Require fresh authorization and a valid execution lease for sensitive work. Do not infer that an unreachable process has stopped.

## 6. Case study · OwO

The optional brain service above illustrates the portable pattern. This case study makes no assumption that OwO ships one. In OwO, the UI, the `owo` CLI and the `owo mcp` agent interface share one broker, `owod`. The film follows seven roles across that boundary.

| Role | Action | Route | Benefit |
| --- | --- | --- | --- |
| OwO Control | Discover available actions | Clients query the catalog that services register with `owod` | A new action can appear without a broker change |
| OwO Mux | Reopen a terminal window | The viewer asks Control to reattach through the terminal session service | The existing job survives the window closing |
| OwO Macros | Double tap a configured key | Macros resolves the binding and asks Control to call Speak | Changing the shortcut leaves dictation logic alone |
| OwO Speak | Start dictation | Speak checks microphone permission, starts capture and publishes state through Control | The UI and agent can check recording status without accessing the microphone |
| OwO Harness · example test | Verify a reconnect | An agent compares session IDs through Control before and after reopening, then checks again before retrying | A duplicate session is visible even if the window looks identical |
| OwO Buddy · optional | Hide the companion | Control saves `buddy.enabled` as false and Buddy observes the change | The scenery stays and terminal work continues |
| OwO Hardware · planned | Report a key press | Control would deliver the device event to Macros, which would request the bound action through Control | The same device could serve different workflows without new firmware |

The two traces below illustrate how to test this design. Revision numbers and the timing of observations are simulated. The portable receipt tables above are one implementation option.

**How OwO exposes actions to agents.** The `owo mcp` adapter handles MCP `tools/list` by querying `service.discover`, filtering plugins by opt-in and merging built-in tools. For a registered service tool, `tools/call` maps its name and arguments to `service.call` through `owod`. Request `tools/list` again to refresh. The adapter can relay `registry.changed` as `notifications/tools/list_changed` when received. The portable JSON envelope and full state-schema discovery in section 2 are design examples. Use the actual MCP protocol and advertised tools when working with OwO.

**Reload semantics.** OwO’s `config.reload` writes a last-known-good recovery snapshot and returns the current revision and snapshot filename. That result says nothing about a running service applying a setting. The force reload in section 4 requires a separately declared service capability with its own receipt. Discover support before presenting that action.

**A key requests dictation.** In the three-key preset, a single tap on the left key maps to `dictation_toggle`. A double tap maps to `dictation_start`. Macros asks `owod` to route the selected action through `service.call` to `speak`. Speak handles capture and reports the outcome. A missing permission should produce an actionable result without starting capture. If a toggle reply is lost, check the operation and observed state before retrying. A second toggle could reverse the first. Session selection follows the same ownership rule. A request from Mux goes through Control to the session owner.

**One preference, two observations.** With the optional `owo-buddy` plugin installed and no per-surface overrides, clicking the Mux brand badge requests a change to `display.mode` from `boring` to `fun`. The OwO design uses `config.set` with `expected_rev` and one global persisted `config_rev`. The broker stores the preference and publishes `config.changed`. Mux and Speak each decide how to render the selected mode.

| Moment | Stored preference | Mux observation | Speak observation |
| --- | --- | --- | --- |
| Before the click | 41 · boring | 41 · boring | 41 · boring |
| Commit succeeds | 42 · fun | Last seen 41 | Last seen 41 |
| Mux applies the change | 42 · fun | 42 · fun | Last seen 41 |
| Speak catches up | 42 · fun | 42 · fun | 42 · fun |
| Save fun again | 42 · fun | No new change | No new change |

A surface without the plugin can retain the base Boring appearance. Report the effective mode and reason independently from the stored preference. A surface override can also explain a difference. A missing observation remains unknown. Use `origin_client_id` to suppress feedback loops. On a broker restart, a new `hub_epoch` invalidates the old event cursor. Reload a snapshot before following deltas. The persisted configuration revision survives the restart.

**How to verify.** Use an isolated hub, disposable sessions and simulated input and capture. Verify the socket and owner before each mutation. Replay the same intent independently from the product entry point, `owo` and `owo mcp`. Count actual effects at the owner. This example describes a design and test plan. Proving runtime parity requires replay evidence from a specific build.

## 7. Prove the contract in CI

Retain unit, integration, simulation and fuzz testing. Add a fifth tier for control parity. Run each row separately through a real UI action, CLI invocation and agent tool against equivalent clean fixtures. Use a fake clock, two independent subscribers, a simulated release workflow and an independent effect recorder. For a transport failure, drive the same intent through each adapter and inject the failure at the service boundary. Capture the actual request, typed response, owner state, published state and effects after a bounded settling interval.

| Given | When | Assert in every adapter |
| --- | --- | --- |
| Editor, revision 41 | Save a changed value and explicitly reload it. Repeat the edit with a new request ID at revision 42 after confirmation | One revision and one swap per subscriber. Repeat returns 42 with no new revision, no dispatch and no additional swap |
| Viewer, revision 41 | Submit the same change | Denied. Zero config writes or dispatches |
| Two editors read 41 | Submit conflicting patches | Exactly one revision 42. One conflict. No lost update |
| 42 committed, reply lost | Retry identical request | Same operation ID. One revision and one swap per subscriber |
| Accepted request ID | Change the target or payload | Conflict. No new effect |
| Worker cannot apply 42 | Force reload and inspect the refusal | Desired 42, applied 41, reason visible. Restore creates 43 |
| No heartbeat for 16 seconds | Query Service One and reconnect | Stale until fresh evidence. Old epoch cannot overwrite newer state |
| Two subscribers, one delayed | Save a change and query progress | First reports 42, second still reports 41. Completion waits for both |
| Owner commits an action but loses its reply | Retry with the original ID | One effect and the same receipt, or unknown pending reconciliation |
| Canary fails readiness | Request promotion | No wider rollout. Reconcile the previous compatible version |
| Membership changes during rollout | Add one worker and retire another | Original recipients remain in evidence. New worker requires a separately authorized operation |
| Broker drains during a command | Attempt another edit during the outage, then reconnect with a valid cursor | Fail closed without bypass. Resume after the cursor, resolve the original operation, no duplicate effect |
| History generation changes | Resume with the previous cursor | Fetch a new snapshot. Never combine deltas across generations |
| Manifest changes during a session | Discover Service Two, preview three items, read state, send an extra field, then retire the action and retry with the old catalog | UI, CLI and MCP refresh permitted schemas. Three items returned, eight still available. Invalid and stale calls never reach the owner |

Inject one duplicate effect intentionally and require the comparator to fail. Require receipts for asynchronous success. A rejected command can produce an audit event without changing domain state. Treat each missing route, untested approval and blocked fixture as an explicit gap.

## 8. Deliver in order

1. Publish an action inventory, ownership map, permission matrix, schema and failure model. Identify every configuration writer and bypass.
2. Build the revisioned store and first live setting end to end. Ship all three adapters and the parity tests together. Retire the old writer.
3. Add worker registration, heartbeats, reconnect, fencing and observability. Demonstrate stale reads, crash recovery and rollback before adding more workers.
4. Move other workflows onto the plane one owner at a time. Repeat the admission, execution, recovery and parity checks for each.

**Optional updates.** Register the release controller as a service. Submit reviewed source to an approved build workflow. Pin the artifact digest, generation and recipients. Test a small group first. Promote only after fresh evidence confirms the intended build, configuration and readiness. Halt on failure or unknown state. Make rollback a new operation against a compatible artifact. Plan database recovery separately for irreversible migrations.

**Dependency discipline.** Write domain decisions by hand. Prefer the standard library where practical. For each dependency, record its purpose, origin, exact version or immutable revision, integrity evidence and update owner. Lock transitive dependencies and the toolchain. Reject drift in CI and rerun behavioral tests on updates.

For every change, attach a reproducible fixture, exact build and dependency revisions, replay commands, evidence per interface and remaining risks. A catalog entry proves discoverability. A successful replay proves the specific behavior tested at that revision.
