## 1. How software is built

### Start with a conversation

**Make intent testable.** Two agents can agree completely and still deliver the wrong thing. Give one a requirement and ask the other to review the implementation. If both read the same ambiguity the same way, a second review may only strengthen their confidence.

A useful opening question is “What would you try to do next?” A developer who says “I need to know when it’s done” might need to start another operation immediately. A message that the system accepted the first request would look reassuring. Trying the next operation would reveal whether the result was ready to use.

Have the agent read the project brief, inspect the relevant tests, and try the existing behavior where possible. The agent can discover what happens today. The developer can tell it which parts are deliberate, which are accidents, and where the business need has changed. Ask about the first unresolved choice that would change the design. Let the answer determine the next question.

A typical sequence with Matt Pocock’s engineering skills is [grill-with-docs](https://github.com/mattpocock/skills/blob/58af1d77d729302e277e034758973e42561a63f8/skills/engineering/grill-with-docs/SKILL.md) → [to-spec](https://github.com/mattpocock/skills/blob/58af1d77d729302e277e034758973e42561a63f8/skills/engineering/to-spec/SKILL.md) → [to-tickets](https://github.com/mattpocock/skills/blob/58af1d77d729302e277e034758973e42561a63f8/skills/engineering/to-tickets/SKILL.md). The [conversation](https://www.youtube.com/watch?v=6BB6exR8Zd8) settles what the developer means. The specification preserves those decisions. The tickets divide the work into outcomes that another agent can verify.

Start wherever the project needs an answer. If a test already expresses the agreed behavior, point to it. If a new decision overturns an old one, record what changed and why. The next agent needs a way to tell which decision still governs.

### Turn the conversation into a spec

The agent writes a short specification, or spec, in the vocabulary of the project. Begin with the person, the starting conditions, the action, and the result that person can use. Then describe the closest result that would disappoint them. The difference between those two cases tells the team what the test must observe.

| Question for the spec | Decision to record | How to check it |
| --- | --- | --- |
| Who needs this? | Identify the person, their starting situation, and the outcome they need. | Have someone demonstrate the outcome from that starting state. |
| What must stay true? | Name the guarantees people rely on and any agreed changes. | Replay the cases that protect those guarantees. For a reseed, compare both versions. |
| What can an agent do? | Name the actions it can take, what it can see, and who grants access. | Exercise one allowed action and one denied action. Check the effects. |
| What would fool a reviewer? | Describe a result that looks right at first glance but violates the requirement. | Show the check that distinguishes the two outcomes. |

Specify what an authorized agent will need once the software is running. If it must be able to tell whether work has finished, name the component that can answer. If it may interrupt work, describe what can still be stopped, what will survive, and how the agent can tell which happened. These decisions affect the architecture before anyone writes code.

Keep unresolved questions beside the decisions they affect. Name the person who can settle each one. Other work can proceed when either answer would leave it unchanged.

Try the handoff. Give a fresh agent the spec and ask it to describe a case the developer would reject. An unexpected answer is cheap to resolve here. After implementation, the same assumption may have become a test, an interface, and a promise to another team.

### Turn the spec into tickets

Give the first ticket the smallest outcome a person can use. One input, one path through the system, and one observable effect can exercise several components. Running that path early exposes disagreements between the components while the design is still easy to change.

Tickets for the interface, the service, and storage can all close while the feature still fails between them. Try describing what another agent could demonstrate when each ticket ends. If the only possible answer is that one more piece exists, look for a narrower behavior that crosses the boundary.

Link the ticket to the decision in the spec. A worker should be able to follow that link to learn why the behavior matters. A reviewer should be able to start with the same decision and find the check that protects it.

| Field | What the next agent needs |
| --- | --- |
| Outcome | The change a person or authorized caller should be able to observe. |
| Scope | The decision this ticket owns, the interfaces involved, and what must stay unchanged. |
| Dependencies | The decisions, contracts, and earlier tickets required to start. |
| Acceptance | A starting state, an action, the expected effect, and a plausible mistake the check must catch. |
| Evidence | A reproducible check tied to the tested revision and a record of the effect. |
| Release | Who can authorize the change, which signals to watch, and when to pause or reverse it. |

A ticket also has to fit in the agent’s working context. Dex Horthy’s [discussion of the “smart zone”](https://www.humanlayer.dev/blog/context-efficient-backpressure) and [Matt Pocock’s feature walkthrough](https://www.aihero.dev/watch-me-ship-a-21-000-line-feature-with-mattpocock-skills~ez95n) offer ways to think about that constraint. Leave room for what the agent will discover, including a failed attempt.

A useful ticket tells the worker where to look. For a bug, attach the first failing observation and a way to retrieve the full record. When the agent repeatedly rediscovers the same constraint or loses track of the outcome, try handing a smaller question to a fresh worker. A percentage of the context window tells the coordinator little about which decisions the worker can still explain.

### Coordinate the work

Parallel work pays off when one worker can finish a decision without guessing what another worker will decide. Ask what would happen if the two changes landed in reverse order. If either order works, the tickets can usually proceed together. If the second relies on a new guarantee from the first, make that dependency explicit.

A coordinating agent keeps the goal and order of work in view. It can assign research on an unsettled question, record the answer in the spec, and then release a wave of tickets. Once the workers agree on a shared interface, each can test against it in isolation. Reserve a check for the assembled system. Two test doubles can agree on an interface that neither working component provides.

Give each worker an isolated checkout and a claim on one ticket. The tracker must settle simultaneous claims in a single step. If claims can expire, check ownership again before publishing a change. Before taking over, inspect the branch, review, and release history. The previous worker may have completed the action and lost the chance to record it.

The worker investigates, tests, implements, obtains independent review, and tracks the change through verification. The coordinator checks the evidence and records who can resolve each remaining block. The [OwO ticket runbook](../spec/ticket-runbook.md) documents one way to divide that work, including the points where a person must authorize the next step.

### Make the test fail for the right reason

Lauren Tan’s [“Review Proof, Not Code”](https://www.youtube.com/watch?v=O_zcc6Xl12g) raises a practical issue for a reviewer who may never open a diff. How would the reviewer know that the test could detect the mistake?

Start with a failing test for the promised behavior. Confirm that it fails because the behavior is missing. A missing fixture or unavailable dependency can produce the same red result while leaving the requirement untested.

Then test the nearest case that should behave differently. A system that rejects every request can pass a test for denied access. A second test with an authorized caller exposes the mistake.

This is test-driven development (TDD). Implement the smallest change that makes the example pass. Refactor while the examples stay green. Review changes to expected results independently of the implementation. Otherwise the same mistaken assumption can enter both sides of a comparison.

When reseeding, a check for behavior worth keeping should already pass on the old version. Run it there first. A check for a deliberate improvement should expose the limitation that prompted the reseed. Keeping those expectations separate prevents an agent from quietly copying the very behavior the developer wanted to change.

### Test the system and the agent

Agents can build fixtures, control clocks, and explore event orders that would be expensive to repeat by hand. Choose the test by asking where a convincing wrong answer could hide. A unit test can establish a rule about time. Only a check that crosses the storage boundary can tell whether that decision survives a restart.

| Layer | Exercise | Independent observation |
| --- | --- | --- |
| 1. Unit | Exercise one decision on both sides of a boundary. | Compare the result with the rule in the spec. |
| 2. Integration | Run the real components together against an isolated store. | Read back the committed effect through an independent path. |
| 3. Simulation | Control time, interrupts, retries, and the order of events. | Replay the smallest sequence that changes the outcome. |
| 4. Agent fuzzing | Have an agent vary inputs, permissions, and failures in isolation. | A separate checker detects missing or duplicate actions. Keep the shortest failing sequence. |
| 5. Control plane parity | Invoke the same command through each supported interface from equivalent starting states. | Compare effects at the service that owns the command. Verify that a denial leaves state unchanged. |

An agent can play two roles in a test. As a tester, it can search for a sequence the developer overlooked. As an operator, its own decisions are part of the behavior under test. In an isolated run, drop the reply after a service commits a change. Give the operator the same information it would have in service. Does it look up the original request, or issue another one? Record the actions it took and count the effects independently.

For a system with a control plane, the fifth layer checks that each interface leads to the same authorized effect. Separately test whether each interface translates a person’s intent into the right operation.

Test the checker itself. Introduce a second effect in a disposable fixture and leave the final screen unchanged. A checker that reads only the screen may still report success. Require it to identify both effects, then remove the fault and confirm that a single effect passes.

### Give the next reviewer evidence that survives the session

Make the result reproducible from the ticket. Record the input, expected effect, command, observed effect, and remaining uncertainty. Tie that record to the exact revision, contract, configuration, fixture, toolchain, and dependencies that ran. Have continuous integration rerun the checks in a clean environment and attest to the result for the integrated build.

Link a regression test to the decision it protects. Run it whenever a change could affect that decision, including changes to configuration and shared interfaces. The next agent should encounter the check even if the ticket never mentions the original failure.

Build the checks into the tools each worker uses. Give a proposed change and an approved change different types so the compiler can reject a proposal passed to an operation that requires approval. A hook can catch local mistakes quickly, and continuous integration can enforce the rule on every merge.

When a result is wrong, inspect the direction the agent received and the evidence the reviewer accepted. A missing example calls for a better specification. A checker that passed a known failure needs a stronger observation. Another reviewer looking at the same evidence could miss the same mistake.

Preserve failures in the evidence, including failures of the test itself. If a checker cannot read a setting, report which operation failed and why the result is unknown. Log the request identifier and a safe error category at the boundary. Keep customer data and secrets out of the diagnostic record.

Agree on the release decision before the rollout. Who can merge the change? Who can deploy it? Which observation would stop the rollout, and who can reverse it? A successful merge answers none of the questions about what people are experiencing.

A quiet release can be particularly misleading. A change meant to prevent duplicate effects during retries might encounter no retries at all. Count the opportunities for the failure as well as the failures. If the trigger never occurred, report what passed in isolation and leave the live result open with an owner and a way to observe it.

> **Ask an agent**
>
> Read the project documents. Ask one question at a time until you can describe a success case and a plausible wrong result. Write those cases into the spec. Split the work into tickets, each with one outcome, a way to verify it, and its dependencies.

> **Story time · From one sentence to two tickets**
>
> The developer holds the key and says, “Send the draft on Friday.” The agent asks, “If the keyboard repeats the press while you’re speaking, how many recordings should I see?”
>
> “One. And the sentence should appear in my document just once.”
>
> **Spec.** One hold creates one session. Repeated key presses during the hold keep that session open. Release inserts the sentence once. A fresh hold begins a new session.
>
> **First ticket.** Start with a blank document. Replay a hold with repeated key events and the recorded sentence. Count the sessions in the recorder’s history and the copies in the document. Both counts should be one. Dictate the same sentence on a fresh hold. Both counts should now be two. An app that discards repeated text would have passed the first check.
>
> **Second ticket.** Once the recorder reports its active session, let an authorized agent check whether it is recording, stop it on request, and verify that capture ended.

