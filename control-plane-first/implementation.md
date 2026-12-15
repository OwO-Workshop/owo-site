# Control Plane First

**Implementation brief · Pattern version 1**

Give every service one job. Give every operator one way to inspect and change the system. A dashboard, a command line and an agent all use the same control contract.

Use this pattern when configuration drifts across processes, changes require restarts, or operators cannot tell which workers actually applied a change. Start with one action and one owner. Add distributed infrastructure only where the deployment needs it.

## 1. Draw the boundary

The control plane accepts operational inputs, makes policy decisions, records intent and routes work. Each service executes its own domain logic and reports what happened. The data plane carries the workload. An indexer can process blocks directly without routing every block through the control database.

| Component | Owns | Publishes |
| --- | --- | --- |
| Control plane | Service catalog, access policy, configuration history, command delivery, audit and state queries | Desired revisions, operation receipts, observed state and freshness |
| SVM indexer | Solana ingestion, checkpoints and recovery | Slot, lag, checkpoint, active batch size |
| EVM indexer | Chain-specific ingestion, checkpoints and reorganization handling | Chain ID, block height, lag, recovery status |
| RPC proxy | Endpoint selection and bounded requests to registered providers | Per-endpoint outcomes, latency and last successful check |
| Bot runner | Lifecycle of named bot instances | Requested and observed run states, instance identity and last error |
| Release controller | Requests to an approved CI/CD workflow and rollout supervision | Build ID, artifact digest, deployment stage and rollback status |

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

A new domain action belongs in a service manifest. For example, the catalog name `bot.start` maps to `service.call` with service `bot`, action `start` and typed arguments. The bot runner owns startup. The broker never needs a bot-specific handler. Keep local bootstrap limited to establishing identity, locating, starting, diagnosing or recovering the plane itself. Audit these exceptions and test that they cannot mutate domain state.

Define each action once in a versioned catalog. Include owner, input and result schemas, scope, required permission, approval rule, preconditions, effects, deadlines, retry policy, errors and readback. Offer the same discoverable catalog to the UI, CLI and agent adapters. A human-readable message can vary, but the typed outcome must agree.

Register each manifest with a version and content hash. Publish a catalog change when capabilities, schemas or permissions change. Refresh UI controls and settings forms, CLI help and argument validation, and Model Context Protocol (MCP) tool listings from the same authorized schemas. Refresh long-lived clients in place and check the catalog on each new CLI invocation. Revalidate calls on the server. Retire stale actions and return a typed compatibility error if a pending request uses an obsolete schema.

| Intent | Action | Observable result |
| --- | --- | --- |
| See current service state | `service.get` | Desired state, per-instance observations, age and failures |
| Follow changes | `state.watch` | Snapshot and resumable updates for the authorized scope |
| Request fresh evidence | `service.probe` | Correlated reply or an explicit timeout |
| Inspect settings | `config.get`, `config.history` | Current values, schema, revisions and redacted diffs |
| Edit or restore settings | `config.patch`, `config.restore` | New desired revision and operation ID |
| Check all RPCs | `rpc.check_all` | One parent operation and one outcome per targeted endpoint |
| Manage a bot | `bot.start`, `bot.stop` | Operation ID and observed lifecycle state |
| Request an update | `release.request`, `release.rollback` | Rollout ID, target digest and stage |
| Resolve work | `operation.get` via `service.operation_get` | Latest disposition and per-target receipts |

Require authenticated identity, environment and resource scope on every call. Derive authority from the trusted session. Never accept an asserted role in an action payload. Filter discovery and reads, enforce admission centrally, and recheck sensitive actions and approvals at execution. Bind approval to the exact target, payload digest and expiry. A client can request approval through the plane. Only an authorized approver can grant it.

Keep temporary draft text and presentation choices in a view. Send every operational gesture, preference save, command, configuration edit and update through the plane. The CLI and agent adapters must have no private path to workers or databases. A small application can implement this contract with typed calls in one process.

## 3. Build one source of configuration truth

Use one logical transactional store. The following relational model is a starting point. Include the environment or tenant scope `s` in every key and foreign key. A target is a named service, shard or bot with an explicit set of required instances.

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

**Fixture.** The SVM indexer has one worker. Desired and applied revision are both 41. Its batch size is 100. The EVM indexer has independent configuration.

1. An operator changes the batch size to 50. The adapter submits `config.patch` with target `svm-indexer`, expected revision 41, patch `batch_size = 50` and request ID `req-7ec2`. The plane assigns its own operation ID.
2. Authorize the caller. For a previously accepted request ID in this actor and scope, return the stored operation if the canonical input hash matches. Reject changed input under the same ID. Include action, target, patch and expected revision in the hash. Check duplicates before treating the caller's revision as stale.
3. In a single transaction, validate the merged document and check the expected revision. If the revision matches and the normalized configuration is unchanged, return a receipt for the current revision with no new revision and no dispatch. Otherwise, for a matching revision and a changed value, advance the desired revision from 41 to 42 and append the immutable configuration, operation, recipient, audit event and outbox entry. Enforce the unique request key under concurrent submissions. If another editor already advanced revision 41, return a conflict and the current revision. Never silently overwrite.
4. Return the receipt. Show **desired 42 · applied 41 · pending**. Dispatch the validated snapshot or a revision and content hash that allow the worker to fetch it through the plane.
5. The worker validates compatibility and prepares the change while its current batch finishes. At the boundary, swap the complete configuration in one step. The next batch uses 50. Report `config.applied` with revision 42, hash, instance, epoch, sequence and command ID. No process restart occurs.
6. Record the receipt and publish the observed view. Clients correlate the origin of each event to suppress writeback echoes while still consuming authoritative receipts. Show **desired 42 · applied 42 · current** after matching fresh evidence. The EVM indexer receives no change.

If preparation fails, keep 41 active. Report the refusal, cause and next step. For a restart-only field, show `restart_required` and request a separate approved rollout. To undo 42, create revision 43 from the contents of 41 with expected revision 42. Preserve the full history.

## 5. Reconcile across process boundaries

For distributed services, one option is a bidirectional gRPC stream initiated by each worker. Keep the action contract independent of transport. Negotiate protocol and schema versions, exchange instance identity and supported actions, and reject incompatible writes with a clear recovery step.

- **Plane to worker.** Send configuration snapshots, commands, deadlines, probes and requests for a fresh state snapshot.
- **Worker to plane.** Send registration, heartbeats, observed state, progress, execution receipts and structured failures.
- **Freshness.** As an example, send heartbeats every 5 seconds and mark observations stale after 15 seconds without a heartbeat. Calculate age from the receiver's clock. Display last known state and age. Report readiness and progress separately. A responsive indexer can still be stalled.
- **Worker ordering.** Issue a monotonically increasing epoch per instance when replacing its connection. Track `worker_seq` within that epoch. Ignore duplicates and reject reports from previous epochs. On a gap, request a fresh worker snapshot before consuming further deltas. Enforce fencing at the resource that commits effects so an obsolete worker cannot keep writing after replacement.
- **Broker drain.** Stop admitting new work on the draining broker. Send a drain notice with a reconnect window and finish or durably hand off accepted work by a deadline. Clients and workers reconnect with randomized jitter, then use bounded exponential backoff on failure. Resume by operation ID and cursor. An abrupt disconnect follows the same recovery path.
- **Recovery.** On reconnect, compare the reported active revision and hash with current intent. Send the latest compatible snapshot. Supersede obsolete pending configuration deliveries explicitly. Never skip independent commands just because a newer setting arrived. Bound queues and retry with backoff and jitter.
- **Reader ordering.** Return a snapshot and its cursor from one consistent read. Resume after the last consumed cursor in that authorized feed. Keep the history generation across broker restarts when the log survives. Change it if the history is rebuilt. On a generation change, expired cursor, permission change or reported loss, discard the partial view, fetch a fresh snapshot and resume from its cursor. A worker reconnect never resets the broker history.

Assume delivery can repeat. Persist the same command ID across attempts. Where possible, atomically record the worker receipt alongside the domain change. Use a downstream idempotency key for external effects when available. If an effect might have occurred and no reliable receipt exists, mark the outcome unknown and reconcile before retrying. A timeout alone cannot prove failure. Keep deduplication records longer than the allowed retry window.

During an outage, let safe work continue on the last validated configuration within a documented policy. Reject new mutations when durable admission is unavailable. Require fresh authorization and a valid execution lease for sensitive work. Do not infer that an unreachable process has stopped.

## 6. Extend the same contract

**RPC proxy.** One `rpc.check_all` action snapshots the authorized endpoint group. The proxy executes a chain-appropriate read-only health check for each endpoint, with bounded concurrency and a deadline. Return individual outcomes and partial failure. Do not broadcast a mutating request under a health-check operation.

**Bot runner.** Record a desired run state and generation for a named bot. Acknowledge convergence only when the observed state and generation both match. Ensure one valid owner per generation. Starting an already running generation should return its existing identity. Display starting, running, stopping, stopped or unknown from real observations. Test against an inert runner.

**Releases.** Submit a reviewed source revision to an allowlisted pipeline. Track its build, tests, artifact digest and required approvals. Pin the artifact digest, desired generation and membership version for the rollout. Release the canary deliveries first and hold later cohorts. Require fresh matching generation, digest, configuration and readiness from every required canary before promoting. Halt on failure or unknown state. Record rollback as a new operation targeting the previous compatible digest. Check schema compatibility before rollback. Keep database recovery separate when a migration is irreversible.

**Dependencies.** Hand-write the domain decisions and use standard libraries where practical. For other runtime dependencies, record purpose, origin, exact resolved version or immutable revision, integrity evidence and update owner. Lock transitive dependencies and the build toolchain. Reject drift in CI. Review updates and rerun the same behavioral tests.

## 7. Prove the contract in CI

Retain unit, integration, simulation and fuzz testing. Add a fifth tier for control parity. Run each row separately through a real UI action, CLI invocation and agent tool against equivalent clean fixtures. Use a fake clock, inert provider, fake release runner and independent effect recorder. Capture the actual request, typed response, owner state, published state and effects after a bounded settling interval.

| Given | When | Assert in every adapter |
| --- | --- | --- |
| Editor, revision 41 | Set SVM batch size to 50. Repeat 50 with a new request ID at revision 42 after confirmation | Desired 42, applied 41 until boundary, then 42. One swap. Same process. EVM unchanged. Repeat returns 42 with no new revision, no dispatch and no additional swap |
| Viewer, revision 41 | Submit the same change | Denied. Zero config writes or dispatches |
| Two editors read 41 | Submit conflicting patches | Exactly one revision 42. One conflict. No lost update |
| 42 committed, reply lost | Retry identical request | Same operation ID. One revision and one swap |
| Accepted request ID | Change the target or payload | Conflict. No new effect |
| Worker cannot apply 42 | Worker rejects the snapshot | Desired 42, applied 41, reason visible. Restore creates 43 |
| No heartbeat for 16 seconds | Query state and reconnect | Stale until fresh evidence. Old epoch cannot overwrite newer state |
| Two healthy endpoints, one timeout | Check all | Three outcomes, partial failure, zero mutating provider calls |
| Runner starts but its reply is lost | Retry the original start | One active generation and one launch, or unknown pending reconciliation |
| Canary fails readiness | Request promotion | No wider rollout. Reconcile the previous compatible version |
| Membership changes during rollout | Add one worker and retire another | Original recipients remain in evidence. New worker requires a separately authorized operation |
| Broker drains during a command | Reconnect with a valid cursor | Resume after the cursor, resolve the same operation, no duplicate effect |
| History generation changes | Resume with the previous cursor | Fetch a new snapshot. Never combine deltas across generations |
| Manifest changes during a session | Add and retire an action | UI, CLI and MCP refresh the permitted catalog. An obsolete call is rejected without effects |

Inject one duplicate effect intentionally and require the comparator to fail. Require receipts for asynchronous success. A rejected command can produce an audit event without changing domain state. Treat each missing route, untested approval and blocked fixture as an explicit gap.

## 8. Deliver in order

1. Publish an action inventory, ownership map, permission matrix, schema and failure model. Identify every configuration writer and bypass.
2. Build the revisioned store and first SVM change end to end. Ship all three adapters and the parity tests together. Retire the old writer.
3. Add worker registration, heartbeats, reconnect, fencing and observability. Demonstrate stale reads, crash recovery and rollback before adding more workers.
4. Add the EVM indexer, RPC proxy, bot runner and release controller one at a time. Repeat the admission, execution, recovery and parity checks for each.

For every change, attach a reproducible fixture, exact build and dependency revisions, replay commands, evidence per interface and remaining risks. A catalog entry proves discoverability. A successful replay proves the specific behavior tested at that revision.
