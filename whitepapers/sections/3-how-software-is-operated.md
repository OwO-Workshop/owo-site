## 3. How software is operated

### Give the running system a control plane

**Give agents a way to operate the software they build.** If restarting a program is the only way to stop a task, stopping one person’s work interrupts everyone else’s. A better model can explain the cost. The design of the running program determines whether the agent has another choice.

“Which tasks are active? Can you stop this one and let the others finish?” To handle that request, the agent needs a way to see the current work, permission to intervene and a way to check the result. It needs all three while the work is still in progress.

A *control plane* gives people, agents and automations a common way to discover what the software can do, request an action and observe its effects. The *Brain* coordinates that work. It keeps a catalog of capabilities, checks authority and routes requests to the services that own the results. The *Nerves* are the versioned protocols that carry commands, observations, settings and health reports between them.

Each service describes its operations, the inputs they accept, the conditions under which they can run and the evidence they produce. An agent can first discover the operations available to it, then read the contract for the one it needs. This lets the agent work with the version actually running, even when a newer version exists in the repository.

In a small application, the coordinator and services can share a process. An authorized agent might reach them over a local socket. When several machines share the work, decide which instance may still accept commands after a connection breaks.

Keep large transfers separate from commands and reserve enough capacity to handle urgent requests. Test that an operator can interrupt a transfer while it is consuming all the bandwidth the system allows it.

### Define each action once

Suppose one control alternates between running and paused. An agent sees a running task and sends the command to toggle it. If someone else paused the task in the meantime, the agent has just resumed it.

Give the service an explicit operation such as *pause this task*. Check the task’s identity and state when the command arrives. If the task is already paused, report that fact and leave it paused. The screen can still show a single button. While it says Pause, pressing it can only request a pause.

In a *multimodal* system, each interface translates intent into the same operations. Each operation has one definition of the required permission, the effect and the evidence of success.

| Interface | How to request an action | How to check the result |
| --- | --- | --- |
| App | A person chooses the action and confirms its scope. | Show the applied result and whether the action can still be stopped. |
| Command line (CLI) | A script supplies explicit inputs and the intended target. | Read structured status and compare it with the target state. |
| Model Context Protocol (MCP) | An agent discovers a tool and invokes it with delegated permission. | Use the operation identifier to query the service that owns the effect. |
| Automation | A rule submits an operation when its trigger occurs. | Check that one trigger produced one intended effect, including after retries. |

The catalog doubles as a test plan. In isolation, start each interface with equivalent state and authority. Exercise a permitted action, a denied action and an action whose reply disappears. Compare each caller’s report with the effect at the service. Count how many times it happened. Confirm that denial left the target untouched.

Check the translation separately. A test that invokes Pause directly can pass even when the button labeled Pause asks the service to resume.

### Delegate authority separately from the work

Identify both the agent and the person or service that delegated the task. Limit each action to what both may do to that target in that environment. Apply a common policy across interfaces and [check permission on each request](https://cheatsheetseries.owasp.org/cheatsheets/Authorization_Cheat_Sheet.html), including a request to read an earlier result.

Scope access to the decision. An agent that can inspect timing and status may have enough information to diagnose a delay. Stopping work requires a separate grant. Neither task necessarily requires access to the contents being processed or permission to administer the service.

A worker may rebuild an isolated development environment freely. In production, it might have permission to preview a change while a release owner approves it. Show the owner what will change, what can still be cancelled and which effects will persist. Bind the approval to the inputs, target and revision. If any of them change, ask for a fresh decision.

Record who acted, who authorized the action, when it ran and why. Give the operator a way to revoke further access and find work already in flight. A service may finish a request after the agent has stopped. The next agent needs to find that outcome in the system’s records.

### Treat a lost reply as an unresolved operation

A timeout can look identical to the caller whether the request never arrived or the service committed the change a moment before the connection broke. A retry helps in the first case and can repeat the effect in the second.

Give the caller a way to identify the request *before* it sends it. An identifier returned only in the missing reply is of little use. The caller saves a unique *idempotency key* for the intended action. The service associates that key with the caller, target, operation and inputs. A retry carries the original key. A deliberate second action gets a new one.

When the change belongs to a single database, the service can record the key and the change in one transaction. A matching retry can return the original result to an authorized caller. Reject a different request under the same key. Specify [how long the service remembers a key](https://aws.amazon.com/builders-library/making-retries-safe-with-idempotent-APIs/). Once that period expires, a missing record proves very little.

An operation can extend beyond that database. A service may have recorded that it sent something while the destination has yet to confirm receipt. Look up the original request by its key and compare it with the destination’s records. An authorized caller can retry when the destination still guarantees a single effect for that key. Without that guarantee, first establish that the earlier attempt had no effect and can no longer take effect.

If the first attempt could have succeeded and the outcome remains unknown, hold the retry. Mark the operation unresolved, pause dependent work and give the person responsible for reconciliation the request key and the last confirmed observation.

### Let the agent listen

A snapshot answers “What is happening now?” A history answers “What happened while I was away?” A task can start and finish between two identical snapshots. An agent that must account for every task needs a record of those transitions, even when the final state is all a person needs to see.

Have each service publish the state it owns. Let an agent read a snapshot at a known revision and follow changes from that point. Identify the source of each observation, when it was made and where it falls in the sequence. An agent that reconnects can ask for changes since the last one it saw.

If part of the sequence is missing, report the gap. A fresh snapshot restores a view of the present. To settle what happened during the gap, consult the operation history or ask the destination. Show the time of the last confirmed observation whenever the current state is uncertain.

### Separate saved settings from running behavior

A caller requests a new setting, the settings service saves a revision and each running instance reports which revision it applied. A successful save can coexist with a running instance that still uses the old value.

Specify which settings an authorized agent may adjust while the service runs and within what bounds. Before saving an edit, check that the revision the agent read is still current. After a save, ask each affected instance which revision it applied. If an instance is unreachable, mark its state unknown.

Check the behavior too. Suppose a service should make new tasks wait whenever two are already running. In isolation, keep two tasks running and offer a third. Verify that the third waits. Let one finish and verify that the waiting task starts. A service that stopped accepting all work could pass the first half of that test.

To reverse an adjustment, preserve intervening edits and publish the correction as a new revision. If the changes conflict, settle which value should prevail first. Check again at the running service. The agent can make and verify a routine change without editing the source or deploying a new build.

The service that owns a setting can keep its storage private. A common database family may simplify backup and recovery. A specialized store may suit different indexing, retention or isolation needs. Apply the same access rules through either implementation.

Store references to secrets in ordinary configuration. Limit which services can resolve them and keep the values out of prompts and logs. Include [rotation and revocation](https://cheatsheetseries.owasp.org/cheatsheets/Secrets_Management_Cheat_Sheet.html) in the operating procedure. Verify that a replacement works and that the retired credential has lost access.

### Measure what a person experiences

Measure from the moment a person requests an outcome to the moment they can use it. Count failed and unfinished requests alongside completion times. A system can appear faster when its slowest operations simply stop finishing.

Give each operation an identifier that follows it across services. A log records a decision at one step. A trace connects the steps in a request. Metrics tell an agent how often the same problem occurs. Use the [OpenTelemetry semantic conventions](https://opentelemetry.io/docs/specs/semconv/) where they fit. Agree on the meaning of events such as “accepted,” “started” and “completed,” along with common timestamps, component versions and error categories.

Compare typical and slow cases under similar workloads. Check throughput, CPU time, memory and cost per completed operation. When a faster response simply moves the wait to a later step, the person still waits.

Choose observations that answer a specific question. Put limits on collection cost, access and retention. An agent should be able to trace where a request stalled without copying a person’s private content into the investigation.

### Write the recovery procedure before the outage

Decide which work can continue locally, which actions require coordination and who can authorize recovery. Give each service a short procedure that an operator or an agent can follow even when the coordinator is offline. Include the first sign of trouble, who to alert, how to stop further harm and what evidence permits work to resume.

| Failure | Safe response | Evidence for resuming |
| --- | --- | --- |
| Brain unavailable | Pause operations that require coordination. Keep local stop controls available. | Refresh the catalog and reconcile outstanding operations. |
| Service unreachable | Treat the last reported state as stale. Avoid starting duplicate work. | Reconcile pending requests with actual effects at the service. |
| Delivery interrupted | Hold retries until the previous attempt is accounted for. | Check the destination for evidence of delivery. |
| Settings storage lost | Pause preference changes. Restore a copy in isolation and replay recoverable writes. | Compare the restored revision and the behavior of the running service. |

During an upgrade, stop sending new work to the retiring instance. Let it finish or hand off outstanding operations. Verify the replacement’s health, supported protocol versions and access to its dependencies. A service that cannot honor a required part of a request should reject it before it acts.

If only one instance may write at a time, have the destination enforce the change of ownership before the replacement begins work. In isolation, break the connection just as the replacement takes over. Reconnect the old instance and verify that the destination rejects a write from the former owner. Account for every request that crossed the handoff.

Restore a backup in isolation and replay the recoverable changes made since it was taken. Keep external delivery disabled while reconstructing state. Compare the restored records with effects already visible at their destinations. The useful result of the rehearsal is knowing which work can safely resume, which work has already finished and which decisions still need an operator.

> **Ask an agent**
>
> In an isolated test, run one authorized operation. Drop the reply after the service acts, then end the session. Can a fresh authorized agent find the original result and verify that the effect happened exactly once without repeating the operation?

> **Story time · Is the microphone still on?**
>
> The developer asks, “Is the microphone still recording? If it is, stop it.” The recorder reports that session 18 is capturing sound. The agent has permission to inspect that state and stop the session. The agent can do both without reading the audio.
>
> The agent sends Stop for session 18. The reply disappears. A second request to stop whatever is recording could interrupt a new session. The agent looks up the original request instead. The recorder confirms that capture ended for session 18. A fresh check shows no other session running.
>
> The developer’s requirement to keep everything on the Mac needs a separate test. Dictate a sample offline, play back the saved clip and reconnect. Watch for outbound transfers from the app and its helpers. Repeat while online and interrupt transcription. An app can work offline and still upload a clip later.

