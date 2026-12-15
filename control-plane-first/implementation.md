# Control Plane First

**Implementation brief · Pattern version 3**

The control layer is a protocol. It defines discovery, configuration, requests, replies and reports. Each CLI, UI and agent opens its own connection directly to the service that owns a capability. That service validates the request, performs the work and replies on the same connection. Every setting has one authoritative owner.

The brain is a separate read-only observer. It subscribes to reports, combines observations and presents a view. It makes no decisions, invokes no actions, writes no settings and routes no traffic. Taking the observer offline must leave direct operations unchanged.

**Agent assignment.** Choose one real workflow. Map its entry points, owner, endpoint, command, configuration schema, readable state and observable effects. Implement the same action across all three clients. Prove it with the observer both present and absent. Sections 1–5 specify the portable pattern. Section 6 explains how OwO adapts the design.

## 1. Draw the boundary

| Role | Connection | Responsibility |
| --- | --- | --- |
| UI, CLI or agent | A separate authenticated connection from each client to the owner | Discover capabilities, collect arguments, submit intent and display the reply |
| Domain service | Listens on its own endpoint | Authorize requests, interpret actions, store its settings, perform work and publish state |
| Service acting as a client | A direct connection to the other owner | Request a declared operation using its own identity and bounded deadline |
| Brain | Independent read-only subscriptions to individual services | Display combined observations with provenance, age and gaps |

Only the owner can commit a domain change. Never let a client write an owner’s database or silently choose another writer. A service needing another service’s capability uses the same protocol and permission checks as any other caller. For bulk data, the owner can authorize a dedicated stream. Keep commands on the typed connection.

If the brain disconnects, its view may go stale. The UI, CLI and agent continue normally. If a target disconnects, report that target as unavailable. A command may already have taken effect if its reply was lost. Resolve its receipt with the same owner on reconnect. Independent services stay usable.

## 2. Specify the public interface first

Start from trusted endpoint addresses supplied by the deployment. Connect directly, verify endpoint identity, establish the caller’s scope and negotiate compatible protocol versions. A client can combine the permitted catalogs returned by several connections. Keep entries scoped by verified owner. Each service answers discovery only for itself. The observer is never a discovery dependency.

| Operation | Owner’s contract |
| --- | --- |
| `service.discover` | Versioned identity, catalog revision, action names, input and result schemas, effects, readable state schema and supported settings |
| `service.call` | Owner-defined action, typed arguments, preconditions, deadline and a result or operation receipt |
| `config.get`, `config.patch`, `config.history` | Schema, current revision, atomic edits, reload policy and redacted history |
| `state.get`, `state.watch` | Freshness, observed state and ordered updates with a cursor |
| `operation.get` | Status and result of a previously admitted command |

Names and the JSON envelope below illustrate a binding of this protocol. Define required permissions, approval rules, version ranges, cancellation behavior, deadlines, idempotency, recovery and error codes for each operation. The service evaluates policy on every call using the authenticated identity. A claimed role inside a message grants no rights. Bind required approval to the exact service, action, arguments, revision and expiry.

UI controls, CLI help and agent tools derive from the same returned schemas. When a connection disappears, mark its capabilities unavailable and keep other connections active. On reconnect, rediscover before reusing an old schema. The observer receives only authorized state feeds, with no ability to write, invoke actions or forward client requests.

### Discover, invoke and read back

**Discover.** This client has connected to Service Two. Its `service.discover` request returns that endpoint’s permitted capabilities. Service One would answer independently over a different connection.

```json
{"version":1,"id":"q1","method":"service.discover","params":{}}
```

```json
{
  "version": 1, "id": "q1", "ok": true,
  "result": {
    "catalog_revision": 7,
      "service": "service-two", "schema_version": 1,
      "actions": [{
        "action": "preview", "effect": "read",
        "input_schema": {
          "type": "object", "required": ["limit"], "additionalProperties": false,
          "properties": {"limit": {"type": "integer", "minimum": 1, "maximum": 10, "default": 3}}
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
  }
}
```

**Invoke.** Ask Service Two directly to preview three items. The service ID must match the verified endpoint. The client validates arguments against the returned schema. The service independently checks identity, permission, revision and arguments before running its handler. The client validates the result against the advertised result schema.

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

## 3. Give each setting one authoritative owner

Choose one responsible service for each key or coherent document. Editors submit changes only to that owner. Multiple clients may present a unified settings view, but the authoritative records stay with their services. Shared settings have one source and any number of read-only consumers. Never assume two services can atomically commit unrelated changes.

One possible relational layout follows. Every key includes environment and owner scope. The same structure can be implemented using another transactional store.

| Owner-local table | Key | Contents and invariants |
| --- | --- | --- |
| settings | document | Current revision and schema version. Only the owner can advance the pointer |
| revisions | document, revision | Immutable validated content or secret references, content hash, author, parent, creation time |
| operations | operation_id | Principal, request ID, input digest, action, deadline, desired revision, status and receipt. Unique principal and request ID within scope |
| events | history_generation, sequence | Unique event ID, operation ID, origin client ID, redacted payload, commit time. Publish in commit order |
| deliveries | operation_id, recipient | Frozen set of required consumers for a shared change, attempts, receipt and refusal details |
| observations | instance_id | Instance epoch, sequence, applied revision and hash, readiness, last state and heartbeat times |

Reference an immutable revision from the current pointer. Commit each edit, receipt and pending notifications together. Deliver durable events after commit. Recover interrupted delivery from the owner’s log. Each required consumer deduplicates events and reports its own application. The brain is a passive listener and must never be a required acknowledgment. It can discard its view and rebuild it from subscriptions.

## 4. Implement one complete change

**Connect directly.** Run this example with the brain offline. The CLI opens its own authenticated connection to Service One. It calls `service.discover`, `config.get` and `state.get` on that connection. The owner advertises `log_level` as an enum with `normal` and `detailed`, and `reload_config` as an explicit action. Its last heartbeat arrived two seconds ago. It is running with normal logging at saved and applied revision 41.

**Edit the setting.** The CLI sends this illustrative patch to Service One.

```json
{"version":1,"id":"edit-42","method":"config.patch","params":{"expected_revision":41,"patch":{"log_level":"detailed"}}}
```

1. Service One authorizes the caller. For a prior request ID within the caller’s scope, compare the canonical input digest. Return the original operation for a match. Reject reuse for a different target, action or arguments. Resolve duplicate requests before checking revision conflicts.
2. Validate the complete document and compare the expected revision in one transaction. A stale editor receives a conflict. If the normalized configuration is unchanged, return the current revision with no new revision and no dispatch.
3. Otherwise append revision 42, update the current pointer and record the operation, audit event and intended notifications atomically. Enforce request uniqueness under concurrent edits. The same connection returns a receipt indicating saved 42 and applied 41.
4. Deliver change notices. Clients correlate the origin to suppress writeback echoes while still accepting authoritative receipts.

**Reload directly.** The CLI sends a new request on that same connection. Here Service One’s own catalog revision is 8. The configuration revision is distinct.

```json
{"version":1,"id":"apply-42","method":"service.call","params":{"catalog_revision":8,"service":"service-one","action":"reload_config","arguments":{"revision":42}}}
```

Service One validates authority, reload policy and the desired revision. It prepares the replacement and checks for superseding changes before swapping at a safe boundary. If revision 42 is already applied with the matching hash, return the receipt without repeating the swap. If the owner refuses, retain the prior working configuration and report why. A restart-only field requires a separate approved restart. The CLI verifies the owner’s reply against fresh state.

| Owner evidence | What to show | Next action |
| --- | --- | --- |
| Applied 42 with matching hash | Detailed logging active at 42 | Verify the fresh state, same process and one swap |
| Refused 42 with a reason | Desired 42, still running normal at 41 | Explain the cause. Correct the edit or request an approved restart if required |
| Deadline expired without evidence | Outcome unknown, last observed 41 | Look up the operation and refresh state before retrying |
| A newer revision superseded 42 | Request superseded | Fetch current intent before issuing another command |

To undo 42, submit the contents of 41 with expected revision 42. Record revision 43 and preserve history. For settings with multiple subscribers, show each observation separately. Report convergence only when all required observations are fresh and match.

## 5. Reconcile direct connections

- **Transport.** Bind the protocol to a local socket, an authenticated network stream such as bidirectional gRPC, or a typed in-process interface. Each client connects independently. A service that calls a peer is also a client.
- **Freshness.** For example, emit heartbeats every five seconds. After fifteen seconds of silence, show the observation as stale and current status as unknown. Track service readiness, heartbeat age and progress separately.
- **Ordering.** Each owner supplies a snapshot and matching cursor in one consistent read. Use a history generation and sequence per authorized feed. Each subscriber maintains its own cursor. Resume on a valid cursor or replace the snapshot if the sequence has a gap or the generation changed.
- **Recovery.** A restarting service drains pending work or persists it for recovery. Its clients reconnect with bounded backoff and jitter, verify the endpoint and recheck its schema. Use instance epochs and sequence numbers to reject late reports from a replaced process. Fence obsolete writers where the side effect occurs.
- **Effects.** Store a durable receipt alongside the domain change whenever possible. Reuse the original request ID across retries. Protect external effects with a downstream idempotency key. If completion remains unknown, reconcile before retrying. Keep deduplication records past the retry window.
- **Observation.** The read-only brain subscribes separately to each owner. Its view includes source identity, reported revision and observation age. A slow reader must never delay an operation. Bound subscription buffers and require a new snapshot if updates are lost.

## 6. Case study · OwO

OwO requires a local broker, `owod`, for its operational calls. Its UI, `owo` CLI and `owo mcp` adapter use that project-specific route. Do not bypass it in OwO. The general protocol above uses direct connections. OwO’s broker is distinct from the illustrative read-only brain, whose presence this case study does not assume.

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
| Brain offline, then target offline | Repeat the direct edit and reload. Disconnect the target and try again | Identical operation without the brain. Unavailable target produces no new write. Other services stay usable |
| History generation changes | Resume with the previous cursor | Fetch a new snapshot. Never combine deltas across generations |
| Manifest changes during a session | Discover Service Two, preview three items, read state, send an extra field, then retire the action and retry with the old catalog | UI, CLI and MCP refresh permitted schemas. Three items returned, eight still available. Invalid and stale calls never reach the effect handler |

Inject one duplicate effect intentionally and require the comparator to fail. Require receipts for asynchronous success. A rejected command can produce an audit event without changing domain state. Treat each missing route, untested approval and blocked fixture as an explicit gap.

## 8. Deliver in order

1. Publish an action inventory, ownership map, permission matrix, schema and failure model. Identify every configuration writer and bypass.
2. Build the revisioned store and first live setting end to end. Ship all three adapters and the parity tests together. Retire the old writer.
3. Add per-owner discovery, heartbeats, reconnect, fencing and observability. Demonstrate stale reads, crash recovery and rollback before adding more workers.
4. Adopt the protocol one owner at a time. Repeat the admission, execution, recovery and parity checks for each.

**Optional updates.** Give the release controller its own endpoint. Submit reviewed source to an approved build workflow. Pin the artifact digest, generation and recipients. Test a small group first. Promote only after fresh evidence confirms the intended build, configuration and readiness. Halt on failure or unknown state. Make rollback a new operation against a compatible artifact. Plan database recovery separately for irreversible migrations.

**Dependency discipline.** Write domain decisions by hand. Prefer the standard library where practical. For each dependency, record its purpose, origin, exact version or immutable revision, integrity evidence and update owner. Lock transitive dependencies and the toolchain. Reject drift in CI and rerun behavioral tests on updates.

For every change, attach a reproducible fixture, exact build and dependency revisions, replay commands, evidence per interface and remaining risks. A catalog entry proves discoverability. A successful replay proves the specific behavior tested at that revision.
