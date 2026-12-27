## 4. How software is improved

### Give the monitoring agent a question

**Let what people do with the software guide its growth.** Some of the most useful evidence comes from the work people do around a program. Someone keeps a list of unfinished tasks, checks every result twice or asks an agent to add the same temporary log message for the third time. The service can report a successful day while its users do the work of keeping it reliable.

Ask why the person needed a second check. Did the first answer arrive too late? Did it leave out a detail? Did an earlier failure make the answer hard to trust? An agent can trace the sequence of events. A conversation with the person can settle which change would help.

“Which requests passed their deadline without a confirmed result?” Give a monitoring agent that question, the rule for calculating the deadline and the source of confirmation. Give it a way to check whether that source is still reporting. A broken monitor can make every operation look overdue.

A useful report states what someone expected, what happened and which revision and conditions were involved. Attach a trace with private content removed. Separate observed facts from the suspected cause. If the evidence ends at a gap, say what would close it.

Allow the agent to open a ticket or add an occurrence to an existing one when the evidence supports a common cause. Grant permission to alter production separately. Keep the original question with the ticket so the agent can ask it again during a gradual release, watch for harm elsewhere and alert the person who can halt or reverse the change.

### Follow a symptom back to the design

Find the first point where the observed result diverged from the expected one. A person can see the same error when the screen shows stale state, when a caller requests the wrong action and when the service applies the right action twice. Changing what appears on the screen will resolve only one of those failures.

In isolation, run the operation through the usual interface. Restore the same starting state and call the service directly with the intended inputs. Compare the requests that reached the service, the decision it made and the effects at the destination. If only the first run fails, inspect how the interface translated the request and reported the result.

Reduce the case until another agent can replay it. Remove one input or event at a time and check that the failure still occurs for the same reason. When timing matters, supply a clock the test can advance and an explicit order for the events. Attach the smallest sequence that exposes the fault to the report, alongside the nearest one that should succeed.

Repair the decision where it belongs. Show the regression test failing on the affected revision and passing on the repair. Run the neighboring case on both. Then account for earlier effects. Preventing a duplicate tomorrow leaves yesterday’s duplicate in place. Determine which effects can safely be reversed and who can authorize the repair.

### Grow a capability or prune a workaround

Audit the system while it appears healthy. Ask which outcomes still depend on someone knowing a trick. If the same operational question keeps requiring a change to the source, the service may be missing an observation. If the answer is clear and a person repeatedly has to intervene by hand, a new control may be worth building.

Grow the smallest capability that would have helped. A read-only view may settle the question. A new action earns its place when the agent can identify the target, establish its authority, carry out the action and verify the effect. Have another agent try the original task using only that interface. Where does it still need a developer?

Workarounds deserve the same scrutiny. A delay, a second check or an extra retry may have protected people from a real failure. Recover the case that justified it. Remove the workaround in isolation, replay the failure and exercise the neighboring cases. If the protection now lives elsewhere, retire the workaround and keep the check.

Before retiring a control, look for callers in scheduled work, older clients and recovery procedures. A control that nobody has used in months may be the only way to recover from a rare outage. Rehearse that recovery without it before deciding it is redundant.

| Audit question | Evidence to inspect | Useful outcome |
| --- | --- | --- |
| Where did the same rule turn up twice? | Recent changes that touched the same rule in several places. | Give the decision one owner and check every caller. |
| Which workarounds can go? | The original failure, its repair, and the behavior that must survive removal. | Run the case without the workaround and compare the results. |
| Which checks stopped earning trust? | Flaky tests, ignored alarms, missing interfaces and faults that escaped detection. | Repair a checker and demonstrate the fault it now catches. |
| What is costly to replace? | Unpinned tools, neglected dependencies, shared tables and failed restore drills. | Isolate the dependency or rehearse replacement with current data. |

### Recognize when to reseed

A local defect with a clear owner usually calls for a local repair. When each change to a rule requires coordinated patches in several places, ask which decision a replacement would have to own to keep the next change in one place.

A useful program can also be a candidate for reseeding when its architecture prevents an agent from observing or controlling it. First try to expose the missing capability through an existing boundary. If no component can answer the question reliably, the agent has found a reason to reconsider where that state lives.

Keep the working version available. Seed the smallest viable replacement with the business requirement, the examples people rely on and the design decisions that held up. Run the same cases against both versions in isolation. Give the new capability a separate test and try a likely follow-up change on each design.

Estimate how often that change will recur. Compare the likely cost of continued repair with the cost of moving data, keeping callers working, verifying the result and recovering from a failed switch. If the replacement still requires the same coordinated edits, keep the existing version and revisit the boundary.

### Find out whether a release helped

Before rollout, agree on the signal that should improve, a related outcome that must hold steady and the conditions that would stop the release. Name the person or service authorized to pause it, the recovery action and the owner of the next check.

In a [canary rollout](https://sre.google/workbook/canarying-releases/), a small share of the workload reaches the new version while comparable work continues on the previous one. Compare failure rates under similar conditions. For the original question about deadlines, count the requests that lacked a confirmed result when their deadline passed. Divide by the total number of requests whose deadlines fell within the observation period on each version. If the trial never encountered the conditions that triggered the fault, the live result remains inconclusive.

A lower error count can conceal a worse product. If the new version rejects work earlier, fewer requests can fail at the last step. Count how many people reached the intended outcome from the same starting point. Check the cases most likely to suffer when the shared rule changes.

Expand the release when the agreed evidence supports it. If results are inconclusive, keep the exposure bounded and arrange a more informative check. If the stop condition is met, pause the rollout, follow the recovery procedure and verify the outcome again. Keep the replay even when the live problem has disappeared.

### Cultivate the harness too

Every recurring mistake raises a second question. What did the last agent have to discover that the next one could inherit?

Keep product decisions in the local brief. When a mistake recurs across projects, look for a change to the shared tools, checks or instructions. A type or an interface may be able to rule out the mistake entirely.

Suppose agents keep reporting success the moment a setting is saved. Give the release check a way to compare the saved revision with what each running instance has applied. Hold one instance on the old revision and show that the check flags it. Once every release runs the check, retire the repeated reminders. Keep the explanation of why the distinction matters.

Test a change to the harness with a fresh agent on a comparable task. Track the time from an agreed need to a verified result, the unrelated components the agent had to touch and the regressions that surfaced after release. Record where a person still had to supply missing context. An agent can finish a ticket faster by leaving the hardest part of verification to someone else.

When the next agent can complete the task within its authority and demonstrate that the promised outcome holds, stop changing the harness. Keep the case so the team can test the next change to its tools.

> **Ask an agent**
>
> Trace a recurring failure to the first unexpected event. Save the smallest replay that exposes it. Show which decision you would change, how you would tell whether the release helped and what would make you halt it.

> **Story time · The recording that stopped on its own**
>
> “I double-tap the key and dictation stops on its own.” The developer never pressed Stop. The recorder’s history shows that the gesture recognizer sent it.
>
> The first tap started a timer. The second tap arrived inside the allowed interval. By the time the app processed it, the first tap’s timer had already queued a callback. The agent runs that callback just after hands-free recording begins. The failure repeats. The old code ends whatever session is active.
>
> The agent changes the rule. A timer can clear only the pending tap that created it. The agent replays the sequence and checks that capture continues until the developer presses Stop. A lone tap still expires quietly. Holding the key still works. The agent removes a delay that had hidden the flicker on screen and runs those checks again.
>
> During rollout the agent watches for unexpected stops after a double tap. A day of flawless press-and-hold dictation would say little about the repair. The agent also checks that double taps still start recordings and that an intentional Stop ends them.

