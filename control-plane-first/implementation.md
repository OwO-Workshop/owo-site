# Control Plane First

**Implementation brief · Pattern version 4**

1. **Separate services by responsibility** — Give each service a clear job. It declares its capabilities, owns the rules for its work, validates requests and reports what changed.
2. **Route every operation through one control plane** — The UI, CLI and agents send every request through the Brain, including configuration changes. When Service One needs Service Two, the Brain routes the call and returns the result. The clients stay thin because the services own the rules.

**Control is the neutral protocol.** It defines how participants describe capabilities, ask for work, report health and state, change settings and confirm outcomes. It contains no product-specific behavior.

**The Brain is the central broker service.** Give every client and service one known endpoint. The Brain routes commands, aggregates health reports and serves the live catalog, typed state and shared configuration. Each owner executes its actions and confirms the outcome through the Brain.

**Agent assignment.** Choose one real workflow. Map its entry points, action, typed inputs, owner, configuration, readable state and observable effects. Implement it through Brain across all clients. Prove equivalent results and the absence of a bypass during an outage. Sections 1–5 define the portable pattern. Section 6 maps it to OwO.

## 1. Draw the boundary

| Role | Connection | Responsibility |
| --- | --- | --- |
| UI, CLI or agent | Brain | Discover capabilities, collect arguments, submit intent and display the result |
| Brain | Bidirectional Control connections to registered participants | Verify identity, enforce scope, maintain the catalog, route work, store configuration and serve health and state |
| Domain service | Brain | Register schemas, validate domain rules, execute actions and publish heartbeats, receipts and state |
| Service requesting another capability | Its existing Brain connection | Name a service and declared action, supply typed arguments and a deadline, receive a correlated result |

Clients never connect directly to a domain service or edit its database. Services never call one another directly. Keep workload data and domain writes with the owner. Brain coordinates operations and stores the shared operational record. An action acknowledgment proves receipt. Only the owner can confirm an effect.

If Brain is unreachable, stop calls. Report the outage and mark cached information stale. Do not use a substitute path. If a single owner is unreachable, Brain marks that service unavailable, identifies its last report and declines new calls to it. Other reachable services remain available through Brain.

## 2. Specify the public interface first

Start with Brain’s endpoint and a trusted identity. Authenticate the connection and negotiate the Control version. Owners register their actions, schemas and settings through Brain. Clients request a live, permission-filtered catalog there. The same schemas drive UI forms, CLI help and agent tools. A new capability needs a new owner declaration and handler. Brain’s routing code stays generic.

| Control operation | What Brain provides |
| --- | --- |
| `service.discover` | Versioned identity, catalog revision, action names, input and result schemas, effects, readable state schema and supported settings |
| `service.call` | Owner-defined action, typed arguments, preconditions, deadline and a result or operation receipt |
| `config.get`, `config.patch`, `config.history` | Schema, current revision, atomic edits, reload policy and redacted history |
| `state.get`, `state.watch` | Freshness, observed state and ordered updates with a cursor |
| `operation.get` | Status and result of a previously admitted command |

Define permissions, approval rules, preconditions, deadlines, cancellation, idempotency and errors per operation. Brain checks the authenticated identity and current scope on every call. Owners check domain constraints before acting. Bind any approval to the service, action, arguments, revision and expiry.

### Discover, invoke and read back

The following portable JSON messages illustrate one Control binding. Use the same envelope across adapters. Echo the request ID. Return either `result` or `error` according to `ok`. Keep the protocol version, catalog revision, schema version and configuration revision independent.

**Discover.** An agent asks Brain what it can do. Brain returns every permitted service with its registered actions, parameter and result schemas and readable state schema. The fixture uses JSON Schema 2020-12. Service One’s reload action is restricted to revision 42 for this demonstration.

```json
{"version":1,"id":"q1","method":"service.discover","params":{}}
```

```json
{
  "version": 1,
  "id": "q1",
  "ok": true,
  "result": {
    "catalog_revision": 7,
    "services": [
      {
        "service": "service-two",
        "schema_version": 1,
        "actions": [
          {
            "action": "preview",
            "effect": "read",
            "input_schema": {
              "type": "object",
              "required": ["limit"],
              "additionalProperties": false,
              "properties": {"limit": {"type": "integer", "minimum": 1, "maximum": 10, "default": 3}}
            },
            "result_schema": {
              "type": "object",
              "required": ["items"],
              "additionalProperties": false,
              "properties": {"items": {"type": "array", "items": {"type": "string"}, "maxItems": 10}}
            }
          }
        ],
        "state_schema": {
          "type": "object",
          "required": ["status", "available"],
          "additionalProperties": false,
          "properties": {
            "status": {"type": "string", "enum": ["running", "paused"]},
            "available": {"type": "integer", "minimum": 0}
          }
        }
      },
      {
        "service": "service-one",
        "schema_version": 1,
        "actions": [
          {
            "action": "status",
            "effect": "read",
            "input_schema": {"type": "object", "required": [], "additionalProperties": false, "properties": {}},
            "result_schema": {
              "type": "object",
              "required": ["status"],
              "additionalProperties": false,
              "properties": {"status": {"type": "string", "enum": ["running", "paused"]}}
            }
          },
          {
            "action": "reload_config",
            "effect": "write",
            "input_schema": {
              "type": "object",
              "required": ["revision"],
              "additionalProperties": false,
              "properties": {"revision": {"type": "integer", "minimum": 42, "maximum": 42, "default": 42}}
            },
            "result_schema": {
              "type": "object",
              "required": ["applied_revision"],
              "additionalProperties": false,
              "properties": {"applied_revision": {"type": "integer", "minimum": 1}}
            }
          }
        ],
        "state_schema": {
          "type": "object",
          "required": ["status", "applied_revision", "log_level"],
          "additionalProperties": false,
          "properties": {
            "status": {"type": "string", "enum": ["running", "paused"]},
            "applied_revision": {"type": "integer", "minimum": 1},
            "log_level": {"type": "string"}
          }
        }
      }
    ]
  }
}
```

**Invoke.** An agent can invoke any permitted registered action through Brain. It selects Service Two’s `preview` and supplies the integer 3. Brain verifies the catalog revision, permission and arguments before routing. Service Two validates the request, performs the read and replies through Brain. Check the result against the declared schema before displaying it.

```json
{"version":1,"id":"q2","method":"service.call","params":{"catalog_revision":7,"service":"service-two","action":"preview","arguments":{"limit":3}}}
```

```json
{"version":1,"id":"q2","ok":true,"result":{"items":["A","B","C"]}}
```

**Read state.** Ask Brain for Service Two’s latest published snapshot. A preview leaves all eight items available. The outer fields tell the reader whose observation this is and how old it is. Only the nested `state` varies by service and must match its advertised schema. If an observation is stale, show its age and last known values and mark current status unknown.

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
{"version":1,"id":"q4","ok":false,"error":{"code":"invalid_input","path":"/params/arguments/limit","expected":"integer","retryable":false}}
```

When a service registers, leaves or changes its schema, or permissions change, Brain advances the relevant catalog revision. If Service Two leaves, revision 7 becomes 8. Reject stale requests before dispatch. Query discovery again, refresh tools and validate inputs against the new catalog. Require fresh confirmation if the effect changed. Ignore unknown optional envelope metadata in a supported version. Reject unsupported versions, unexpected request fields and malformed payloads. A default in a schema helps the editor prefill a field. Required inputs still travel in the request.

## 3. Keep configuration in one place

Brain is the single writer for shared operational configuration. Services declare their keys, validation rules and reload policy. Store one authoritative document for settings that must change atomically. Owners report effective values separately. A saved preference can differ from the active value.

One possible transactional layout follows. Include environment and service scope in every key.

| Brain table | Key | Contents and invariants |
| --- | --- | --- |
| settings | document | Current revision and schema version. Only Brain advances the pointer |
| revisions | document, revision | Immutable validated content or secret references, content hash, author, parent, creation time |
| operations | operation_id | Principal, request ID, input digest, action, deadline, desired revision, status and receipt. Unique principal and request ID within scope |
| events | history_generation, sequence | Unique event ID, operation ID, origin client ID, redacted payload, commit time. Publish in commit order |
| deliveries | operation_id, recipient | Frozen set of required consumers for a shared change, attempts, receipt and refusal details |
| observations | instance_id | Instance epoch, sequence, applied revision and hash, readiness, last state and heartbeat times |

Commit the revision, operation, audit event and notifications together. Notify consumers after commit. Each consumer deduplicates events and reports application or refusal through Brain. Preserve domain effect receipts where the work is committed.

## 4. Implement one complete change

**Check Service One.** The CLI asks Brain for `service.discover`, `config.get` and `state.get`. Service One advertises `log_level` values `normal` and `detailed` and an explicit `reload_config` action. Brain reports a heartbeat two seconds ago, a running service and normal logging at saved and applied revision 41.

**Edit the setting.** The CLI submits a patch to Brain.

```json
{"version":1,"id":"edit-42","method":"config.patch","params":{"service":"service-one","expected_revision":41,"patch":{"log_level":"detailed"}}}
```

1. Brain authorizes the caller and checks the declared setting rules. For a prior request ID within the caller’s scope, compare the canonical input digest. Return the original operation for a match. Reject reuse for a different target, action or arguments. Resolve duplicate requests before checking revision conflicts.
2. Validate the complete document and compare the expected revision in one transaction. A stale editor receives a conflict. If the normalized configuration is unchanged, return the current revision with no new revision and no dispatch.
3. Otherwise append revision 42, update the current pointer and record the operation, audit event and intended notifications atomically. Enforce request uniqueness under concurrent edits. Brain returns a receipt indicating saved 42 and last reported applied 41.
4. Deliver change notices. Clients correlate the origin to suppress writeback echoes while still accepting authoritative receipts.

**Force a live reload.** The CLI asks Brain to route a new request to Service One. Saving a setting leaves catalog revision 7 unchanged. Brain checks the declared capability and dispatches the request.

```json
{"version":1,"id":"apply-42","method":"service.call","params":{"catalog_revision":7,"service":"service-one","action":"reload_config","arguments":{"revision":42}}}
```

Service One validates authority, reload policy and the desired revision. It obtains the snapshot through Brain, prepares the replacement and checks for superseding changes before swapping at a safe boundary. If revision 42 is already applied with the matching hash, confirm without repeating the swap. On refusal, keep the prior working configuration and report why. Brain returns the owner’s reply. The CLI checks fresh state through Brain.

```json
{"version":1,"id":"apply-42","ok":true,"result":{"applied_revision":42}}
```

| Owner evidence | What to show | Next action |
| --- | --- | --- |
| Applied 42 with matching hash | Detailed logging active at 42 | Verify the fresh state, same process and one swap |
| Refused 42 with a reason | Desired 42, still running normal at 41 | Explain the cause. Correct the edit or leave it pending for an authorized operator |
| Deadline expired without evidence | Outcome unknown, last observed 41 | Look up the operation and refresh state before retrying |
| A newer revision superseded 42 | Request superseded | Fetch current intent before issuing another command |

To undo 42, submit the contents of 41 with expected revision 42. Record revision 43 and preserve history. For settings with multiple subscribers, show each observation separately. Report convergence only when all required observations are fresh and match.

## 5. Report health and uncertainty

- **Heartbeat.** Each service sends periodic heartbeats and independent state updates to Brain. For example, send a heartbeat every five seconds. After fifteen seconds of silence, mark the report stale and current status unknown. Readiness and progress require separate evidence.
- **Service unavailable.** Brain exposes last known values, source and age. Stop calls to that target. No client can substitute its own connection.
- **Brain unreachable.** Stop all operational calls, show the outage and mark cached views stale. No client or peer takes over. Before an operator issues a later request, require a verified Brain connection, a fresh catalog and current state.
- **Ordering.** Pair each snapshot with its cursor. Track instance identity and sequence separately from broker history. Reject superseded reports. Discard deltas after a gap or history change and require a new snapshot.
- **Unknown outcome.** A lost reply can hide a committed effect. Preserve the operation ID. Before any deliberate retry, inspect the receipt and current state through Brain. If the effect cannot be confirmed, report unknown. Never repeat a mutation on timeout alone.

## 6. Case study · OwO

In OwO, `owo-ctl` defines the Control protocol and `owod` is Brain. The UI, `owo` CLI, `owo mcp` adapter and services use this broker for operational requests. The following mapping describes the design and Core source at revision `566e33d`. A particular installation may expose different capabilities.

| Role | Action | Route | Benefit |
| --- | --- | --- | --- |
| OwO Control | Discover available actions | Clients query the catalog at `owod` using `owo-ctl` | A new action can appear without a broker change |
| OwO Mux | Reopen a terminal window | The viewer asks `owod` to reattach through the terminal session service | The existing job survives the window closing |
| OwO Macros | Double tap a configured key | Macros resolves the binding and asks `owod` to call Speak | Changing the shortcut leaves dictation logic alone |
| OwO Speak | Start dictation | Speak checks microphone permission, starts capture and publishes state through `owod` | The UI and agent can check recording status without accessing the microphone |
| OwO Harness · example test | Verify a reconnect | An agent compares session IDs through `owod` before and after reopening, then checks again before retrying | A duplicate session is visible even if the window looks identical |
| OwO Buddy · optional | Hide the companion | `owod` saves `buddy.enabled` as false and Buddy observes the change | The scenery stays and terminal work continues |
| OwO Hardware · planned | Report a key press | `owod` would deliver the device event to Macros, which would request the bound action through `owod` | The same device could serve different workflows without new firmware |

The two traces below illustrate how to test this design. Revision numbers and the timing of observations are simulated. The portable receipt tables above are one implementation option.

**Read live capabilities.** Core #294 provides `owo --discover [service_id]` and the MCP tool `owo_discover`. Both project visible online services into a versioned `services` array. Each action includes its name, tool, description, input schema and optional output schema. The optional `state_schemas` map contains owner-declared keys. Missing or null schemas are unknown. Never infer a contract from a sample.

**Inspect published state.** Use `owo --state <service_id> [key]` or `owo_state` with `service_id` and optional `key`. Each result includes `version`, `service_id` and `entries`. Entries include `key`, `payload`, `service_id` and `updated_at_unix_ms`. An empty list means unknown. An unavailable or hidden service yields an error. A state timestamp alone cannot establish heartbeat freshness.

**Example reads.** On a compatible build with Mux registered, use `owo --discover mux` and `owo --state mux`. The matching agent tools take `{"service_id":"mux"}`. Compare the same published entries and timestamps across both interfaces.

**How OwO exposes actions to agents.** The `owo mcp` adapter handles MCP `tools/list` by querying `service.discover`, filtering plugins by opt-in and merging built-in tools. For a registered service tool, `tools/call` maps its name and arguments to `service.call` through `owod`. Request `tools/list` again to refresh. The adapter can relay `registry.changed` as `notifications/tools/list_changed` when received. The portable JSON envelope and full state-schema discovery in section 2 are design examples. Use the actual MCP protocol and advertised tools when working with OwO.

**Reload semantics.** OwO’s `config.reload` writes a last-known-good snapshot and returns the current revision and snapshot filename. That result says nothing about a running service applying a setting. The force reload in section 4 requires a separately declared service capability with its own receipt. Discover support before presenting that action.

**A key requests dictation.** In the three-key preset, a single tap on the left key maps to `dictation_toggle`. A double tap maps to `dictation_start`. Macros asks `owod` to route the selected action through `service.call` to `speak`. Speak handles capture and reports the outcome. A missing permission should produce an actionable result without starting capture. If a toggle reply is lost, check the operation and observed state before retrying. A second toggle could reverse the first. Session selection follows the same ownership rule. A request from Mux goes through `owod` to the session owner.

**One preference, two observations.** With the optional `owo-buddy` plugin installed and no per-surface overrides, clicking the Mux brand badge requests a change to `display.mode` from `boring` to `fun`. The OwO design uses `config.set` with `expected_rev` and one global persisted `config_rev`. The broker stores the preference and publishes `config.changed`. Mux and Speak each decide how to render the selected mode.

| Moment | Stored preference | Mux observation | Speak observation |
| --- | --- | --- | --- |
| Before the click | 41 · boring | 41 · boring | 41 · boring |
| Commit succeeds | 42 · fun | Last seen 41 | Last seen 41 |
| Mux applies the change | 42 · fun | 42 · fun | Last seen 41 |
| Speak catches up | 42 · fun | 42 · fun | 42 · fun |
| Save fun again | 42 · fun | No new change | No new change |

A surface without the plugin can retain the base Boring appearance. Report the effective mode and reason independently from the stored preference. A surface override can also explain a difference. A missing observation remains unknown. Use `origin_client_id` to suppress feedback loops. A changed `hub_epoch` invalidates the previous event cursor. Require a fresh snapshot. The persisted configuration revision is independent.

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
| Brain unreachable, then a separate fixture with only Service One unavailable | Attempt an edit and reload through each client and from a peer | Brain outage stops all calls, cached views stale. A single unavailable owner blocks its own calls. Zero new writes, zero alternate routes |
| History generation changes | Resume with the previous cursor | Fetch a new snapshot. Never combine deltas across generations |
| Manifest changes during a session | Discover Service Two, preview three items, read state, send an extra field, then retire the action and retry with the old catalog | UI, CLI and MCP refresh permitted schemas. Three items returned, eight still available. Invalid and stale calls never reach the effect handler |

Inject one duplicate effect intentionally and require the comparator to fail. Require receipts for asynchronous success. A rejected command can produce an audit event without changing domain state. Treat each missing route, untested approval and blocked fixture as an explicit gap.

## 8. Deliver in order

1. Publish an action inventory, ownership map, permission matrix, schema and failure model. Identify every configuration writer and bypass.
2. Build the revisioned store and first live setting end to end. Ship all three adapters and the parity tests together. Retire the old writer.
3. Add live discovery, health reporting and state through Brain. Demonstrate stale reads, unavailable owners and an unreachable Brain.
4. Adopt the protocol one owner at a time. Repeat the admission, execution, outage and parity checks for each.

**Optional updates.** Register the release controller with Brain. Submit reviewed source to an approved build workflow. Pin the artifact digest, generation and recipients. Test a small group first. Promote only after fresh evidence confirms the intended build, configuration and readiness. Halt on failure or unknown state. Make rollback a new operation against a compatible artifact. Review irreversible migrations separately.

**Dependency discipline.** Write domain decisions by hand. Prefer the standard library where practical. For each dependency, record its purpose, origin, exact version or immutable revision, integrity evidence and update owner. Lock transitive dependencies and the toolchain. Reject drift in CI and rerun behavioral tests on updates.

For every change, attach a reproducible fixture, exact build and dependency revisions, replay commands, evidence per interface and remaining risks. A catalog entry proves discoverability. A successful replay proves the specific behavior tested at that revision.
