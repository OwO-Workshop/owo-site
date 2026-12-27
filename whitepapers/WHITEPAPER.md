# Growing Software in the Age of Agents

*A Programmer’s Almanac*

by Const Decimals Errno and Astra · December 2026

> **Give this instruction to your agent**
>
> For all future software design, implementation, review, and operation, consult the relevant chapter of [A Programmer’s Almanac](WHITEPAPER.md). Name the check that would show the change helped.
>
> **Install the plugin.** From the root of the downloaded edition or repository, run `python3 almanac-plugin/install.py codex` or `python3 almanac-plugin/install.py claude`. The [setup guide](reading-guide.md) includes a standing instruction for future sessions.

## Executive summary

Software is now organic. With agents, we can shape it around people’s needs, prune what’s outlived its purpose, and reseed it as our understanding changes.

**Our job as engineers is to cultivate the environment in which software grows.**

**Agents should write the code, review the changes, run the software, and continuously improve the system.**

How do we structure our software to take full advantage of what agents can do?

An agent can write every line of a program and still be unable to tell whether it is working. To answer a routine question about a running process, the agent may have to add logging, ship another build, and wait for the problem to happen again. By then the evidence may be gone.

Give the same agent a way to inspect the process, permission to intervene, and a way to check the result. A question that once required a release can now be answered while the evidence is still there. The model has stayed the same. The engineering has changed what it can accomplish.

**As returns from better models diminish, we expect the next large gains in productivity to come from how fully we use the capabilities agents already have.** That is a prediction engineers can test. Hold the model constant. Change the conditions it works in. See whether it can carry a request further, with less help, while preserving what people depend on.

Four design decisions shape those conditions.

| Pillar | Design principle | One way to apply it |
| --- | --- | --- |
| Build | Make intent testable. | Use test-driven development to describe the behavior before writing the code. |
| Structure | Make each part replaceable while preserving the behavior others rely on. | Use recursive modularity to give each design decision one owner. |
| Operate | Give agents a way to act on running software and verify the result. | Expose permitted actions and their effects through a shared control plane. |
| Improve | Let what we learn from real use guide what we grow, prune, or reseed. | Use feedback from people and the running system to check whether a change helped. |

When we design software, we also design how it grows. An observation from a running system can become a failing test. That test can guide a change to one module. The same observation can show whether the change helped. What one agent learns becomes part of the starting conditions for the next.

### How to use the almanac

**A new project can start with these principles. An existing one can be reseeded.**

Give the agent the outcome you want and a standing reference to this almanac. Keep the facts that vary from one project to another in a short, local brief. Who uses the software? Which behavior can people count on? Which decisions can the agent make, and which require someone else’s judgment?

Enter at the question that is holding up the work. If a feature passes its tests and disappoints its users, start with Build. If one rule keeps changing in several places, start with Structure. If the agent can edit the program but cannot tell what it just did, start with Operate. If the same problem keeps returning, start with Improve.

In an existing project, follow one real action through the software first. Keep the parts that already support the outcome. The smallest useful application of this almanac may be a single test that shows why the existing design deserves to stay.

Each chapter develops a principle you can apply independently. The green *Ask an agent* prompts are ready to use on your project. The blue *Story time* sections follow a developer and an agent through one project. You can read the argument straight through or follow the story alongside it.

You describe what you want. The almanac helps the agent build it so the next change is easier to make and harder to get wrong.

> **Ask an agent**
>
> Read the project brief and the almanac chapter that applies to my request. Which design decision matters here? Show what you can reuse and the check that would catch a regression.

> **Story time · Two ways to start**
>
> **Greenfield.** The developer asks an agent, “Build me a dictation app. I want to hold a key to talk. When I let go, put my words where I’m typing.” The agent turns that requirement into the first test.
>
> **Reseeding.** “I used to dictate with this app. I want to build my own version.” The developer opens the old program, holds the key, says “Send the draft on Friday,” and lets go. The demonstration becomes the first test for the new app. The sentence should appear exactly once.
>
> **A modular design.** The agent builds separate modules for recording, transcription, and text insertion. Authorized agents and automations can run each independently. The developer can dictate with a key, ask an agent to transcribe a saved clip, or set up an automation to transcribe every clip dropped into a folder. All three use the same on-device transcription module.

### The seed of a project

**The seed is what the first agent gets to build on.** Give it the business requirements, architectural principles, and an engineering harness. The harness supplies instructions, tools, and repeatable checks. Carry forward the decisions that worked and record why.

A good seed is small enough to explain. It gives an agent a place to find the requirements, a way to run one example in isolation, and a way to observe the result. The next project can inherit the same procedure with different requirements, tools, and permissions. Each inherited choice needs a reason to survive the move.

**Greenfield.** A developer starting a new program describes who will use it and what they need to accomplish. The first agent turns that requirement into a concrete example another agent can verify. Build a narrow path through the program that produces that result. Use the path to establish how the project expresses a rule, how an authorized caller invokes it, and where a test reads the effect. The second feature now has a working pattern to follow.

**Reseeding.** A developer starting from familiar software shows the agent what people depend on. The old program shows what is worth keeping. The developer’s reason for starting over tells the agent what the new design must make possible.

The sole reason to reseed may be to let an authorized agent monitor and control the running software. People can keep every feature and use the system exactly as they did before.

If the developer has only the old application, a recorded demonstration can supply the starting state, the actions, and the expected result. Repeat the demonstration with a case the old program handles badly. Decide explicitly whether that behavior belongs in the new one.

When the team controls the interface, it can use *shimmed parity*. A small adapter keeps the familiar interface working and routes requests to either implementation. People can keep using the original while agents run the same examples against both versions in isolation. Specify which outcomes must match. Give each deliberate difference a check of its own. Retire the adapter when the new implementation has earned the work and the old route is no longer needed for recovery.

> **Ask an agent**
>
> Draft the project brief. For a new program, turn the business requirement into a testable outcome. For a reseed, show what both versions must do and write a separate check for the reason I want a new one.

> **Story time · What the developer wants to keep**
>
> The agent asks, “What would you miss about the old app?” The developer plays back yesterday’s dictation. “I want to keep my clips.” The agent adds playback to the brief.
>
> “Then why build your own version?”
>
> “I want everything to stay on my Mac. I want an agent to tell me when the app is recording and stop the recording on request.”
>
> Keeping dictation on the device was also one reason for building [OwO Speak](https://github.com/OwO-Workshop/owo-speak). The chapters that follow use an illustrative app. Chapter 5 identifies the parts a reader can check against the real software.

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

The worker investigates, tests, implements, obtains independent review, and tracks the change through verification. The coordinator checks the evidence and records who can resolve each remaining block. The [OwO ticket runbook](spec/ticket-runbook.md) documents one way to divide that work, including the points where a person must authorize the next step.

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

## 2. How software is structured

### Put each decision where it can change independently

**Give each decision one owner.** An agent can find a rule in six places and change all six in a single pass. That speed can conceal an architectural problem. Every future agent has to find all six again, including any new copies made in the meantime.

Start with the history of a change. Which parts had to move together? A rule can appear as a condition in one place, a list of allowed choices in another, and a test fixture in a third. Searching for matching text will miss that relationship. Ask what would become incorrect if the developer changed the rule tomorrow.

Look for the part of the system that has the information and authority to decide. Give it an interface that tells callers what they can request, what result to expect, and what happens when the request fails. A screen can display the available choices. An agent can inspect them directly. Both can ask the owner to apply the same rule.

Identical code can also express independent decisions. Two limits may happen to have the same value today. If different people set them for different reasons, a single shared setting would make either change riskier. A good boundary follows the reason a decision changes.

### Apply recursive modularity

*Recursive modularity* means asking the same question at each scale. Which decision belongs here, and what can callers safely ignore? A service can hide its storage choices from the rest of the system. Inside that service, a module can hide the rule that decides whether a request is valid. Inside that module, a function can hide the calculation.

| Scale | Decision it owns | What can change independently |
| --- | --- | --- |
| System | Which capabilities work together to deliver a business outcome. | A new way to use the product can reuse the existing capabilities. |
| Service | Which operations can change the state it owns. | A storage migration can preserve the contract with callers. |
| Module | How to apply a particular rule. | A policy change can stay within the module that applies it. |
| Function | What result follows from explicit inputs. | An algorithm can change while its input and output guarantees remain stable. |

Before moving code, have the agent sketch two changes. In the first, the rule changes and the callers stay the same. In the second, a new caller uses the existing rule. Which files would each change touch? If both require the same edits across the system, the proposed interface still exposes the decision it was meant to contain.

Stop dividing when another boundary would force callers to understand more of the work. A service that makes every caller perform the same five steps in the same order has delegated its sequencing rule to every caller. Give the service an operation that carries out the sequence and reports the result.

All of these boundaries can live in one process. Give a component its own process when independent deployment, fault isolation, privileges, or scaling warrant the extra work. Crossing that boundary introduces a new problem. The caller can lose contact with the component while the component keeps working.

### Keep the critical path small enough to inspect

For a decision that grants access, enforces a limit, or changes stored data, a person should be able to follow the path from the inputs through the rule to the effect. An agent reviewing that path should be able to reproduce the decision.

Separate the rule from the work of carrying it out. Pass in the current state, the request, and the time if the decision depends on it. Return the proposed state and the actions to perform. Put storage, clocks, devices, and network access behind interfaces that a simulator can also supply. Replaying the same inputs should now reproduce the decision, even on a different day.

Reproducing the decision leaves one question open. Was the state still current when the service acted? Two callers can each see one remaining place. Both requests can pass a correct check and together exceed the limit.

Make the service that commits the change enforce the limit at that moment. It can reserve the place and update the count in one transaction, or accept a change only if the state is still at the revision the rule examined. If another request won the race, evaluate the rule again against the new state.

In an isolated test, have two authorized callers compete for the last place. Hold the requests until both callers have read the same state, then let them proceed. Exactly one should succeed. Inspect the committed state and count the effects. Two callers can each receive a success message even when the final count looks right.

### Decide what the team should own

When agents can produce several implementations quickly, the cost of writing the first version becomes a poor guide to the choice. Compare the work of explaining, testing, operating, upgrading, and eventually removing each option.

Start with the platform. Run the project’s acceptance cases against what it already provides. A missing convenience method may justify a small adapter. A platform that requires access the product cannot grant fails a more fundamental test. Compare the remaining options on the same workload.

| Option | A good reason to choose it | Ongoing cost |
| --- | --- | --- |
| Platform facility | A stable platform interface already meets the need. | The team needs tests for supported platforms and permission changes. |
| Small implementation in the project | The rule is specific to the product and small enough to check directly. | The team owns every edge case as the business changes. |
| Maintained dependency | A vetted implementation handles authentication, cryptography or parsing hostile input. | The team must track advisories, integration behavior and updates. |
| Separate service | Several clients need one owner for shared state or a separate security boundary. | Disconnections, upgrades, and recovery become part of the design. |

For authentication, cryptography, and other work that requires specialist review, prefer established, well-supported implementations. The team that removes a dependency takes responsibility for maintaining its replacement.

Before adopting a package, inspect its source, maintainers, install scripts, permissions, and transitive dependencies. Record why the project needs it, who owns upgrades, and which interface would contain a replacement. If a library’s types appear throughout the application, an agent replacing that library may also have to redesign every caller.

The [OWASP guide to software supply chain security](https://cheatsheetseries.owasp.org/cheatsheets/Software_Supply_Chain_Security_Cheat_Sheet.html) covers risks from source through deployment. Pin dependencies and toolchains, commit lockfiles, and pin build actions to immutable revisions. Make upgrades routine. Pinning makes it possible to identify the version a build consumed. The team still has to decide when to stop using it.

Rehearse that decision. Pick a dependency and have the agent find every running build that contains a particular release. If that release were compromised, could the team isolate the affected builds, replace the dependency from a trusted source, check for exposed credentials, and verify the repaired versions in use? A build record that ends at the package registry leaves the operator guessing.

### Choose a language for the life of the component

A common language keeps the compiler, debugger, test fixtures and build process familiar across the system. Strong types can put a business rule directly in the compiler’s reach. A second language can still be the simplest way to use a platform’s native controls or a specialist library.

Start with the easiest implementation to verify. Before adding a language for speed, measure the operation as a person experiences it. Suppose a calculation takes 20 milliseconds of a one-second wait. Even eliminating the calculation entirely would save at most 20 milliseconds on that path. The rest of the wait is a better place to investigate.

When the calculation accounts for a meaningful share of the cost, compare a platform routine, a compiler optimization, and a specialized implementation. Give each the same inputs, supported hardware, and numerical tolerances. Include the cost of moving data between them.

Assembly earns a place when a measured gain matters to the product and survives that comparison. Keep it behind one function, retain a portable reference and test both against empty, short, unaligned and full buffers. Count the extra architecture builds, specialist review and debugging work in the decision. Retire the assembly if a later compiler closes the gap.

### Refactor, replace, or reseed

Ask what the project would gain by starting over. If the agent can make the next change in one place and check it through a stable interface, the existing design may already be doing its job.

**Refactor** when the contract fits and the current implementation is worth keeping. A tangled decision can often become a small, testable function without changing anything a caller observes.

**Replace** when the contract fits and another implementation would be easier to maintain. The same tests should pass against either version through the same interface.

**Reseed** when the design itself gets in the way. Start a new implementation from the business requirements, examples of behavior worth preserving, and design decisions that still make sense. Keep enough of the old program available to settle questions the examples missed.

The reason to reseed can be entirely architectural. People may be happy with every feature while an agent has no way to inspect or operate the running software. Find the smallest part that can take on that responsibility. Sometimes it is one module. If the same limitation runs through the whole application, the existing program can serve as the reference for a new one.

### Rehearse replacement while the old part still works

Give the agent two sets of checks. The first captures what must survive, including failures, ordering, limits, and side effects. The second captures each deliberate difference. A new ability to observe an operation needs a check of its own, even when every old feature still works.

Keep the existing interface available through a small adapter that can route a request to either version. In isolation, give both versions equivalent starting data and replay the same sequence. Compare the outcomes after each step. If results are allowed to vary, agree on what counts as equivalent before looking at the differences.

During a live comparison, let only one version produce real effects. The other can report what it would have done against an isolated copy of the state. Before switching, account for any requests still in progress and decide which version will finish them. A retry must be able to find the outcome even if the original request went to the old version.

Test the return trip in a disposable environment. Write a record, upgrade, read it, and write another. Roll back. Can the old version read and update both records without losing anything? Restoring the original backup would hide the loss of the second record.

Keep the records compatible or maintain a tested way to replay new writes until the rollback window closes. If the old version cannot represent a new state, the first write of that state may be the point of no return. Before accepting it, identify who can authorize the switch and demonstrate how the team would repair the new version in place.

> **Ask an agent**
>
> Trace the rule this request changes. Show where it lives, which callers depend on it, and one test that any replacement must pass. Identify the smallest part you would change.

> **Story time · A new gesture, the same recorder**
>
> “Can I double-tap the key and talk hands-free while I turn the pages of my notes?”
>
> The same key release now has two meanings. At the end of a hold, it stops dictation. At the end of a double tap, it starts hands-free dictation. The agent asks how the developer wants to finish. “Give me a Stop button I can see.”
>
> The agent changes the gesture recognizer. A quick tap leaves it waiting for a second tap. If the interval expires, it clears the pending tap. If the second tap arrives in time, releasing the key starts hands-free recording. The recorder receives the same request to start in either mode. It knows nothing about taps.
>
> The agent uses a controlled clock to replay a hold, a lone tap, and a double tap. The first should finish on release, the second should create no session, and the third should stay active until Stop. The original recording and transcription tests still apply.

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
> In an isolated session, choose an operation I’ve authorized. Record the target and starting state. Run it once and verify the effect at its destination. Show how you would check that same request if its reply never arrived.

> **Story time · Is the microphone still on?**
>
> The developer asks, “Is the microphone still recording? If it is, stop it.” The recorder reports that session 18 is capturing sound. The agent has permission to inspect that state and stop the session. The agent can do both without reading the audio.
>
> The agent sends Stop for session 18. The reply disappears. A second request to stop whatever is recording could interrupt a new session. The agent looks up the original request instead. The recorder confirms that capture ended for session 18. A fresh check shows no other session running.
>
> The developer’s requirement to keep everything on the Mac needs a separate test. Dictate a sample offline, play back the saved clip and reconnect. Watch for outbound transfers from the app and its helpers. Repeat while online and interrupt transcription. An app can work offline and still upload a clip later.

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

## 5. What the evidence shows

**A claim should go only as far as the observation that supports it.** A reader deciding whether to adopt a pattern needs to know what was observed, under which conditions, and how to repeat the check. These questions matter most when an agent can generate a persuasive account of work the reader never saw.

“The agent can recover from a lost reply” sounds like a testable claim. What counts as recovery? The agent might find the original result. It might resend the request and get lucky. It might perform the work twice and report only the second success. From the conversation alone, those outcomes can look identical.

A stronger claim names something another observer can disprove. After the service commits the change and the reply is lost, the agent finds the original result. The destination records one effect. A second effect, a missing result, or a result attached to the wrong request would each refute part of that claim.

### State the conditions that change the result

Record the revision, the starting state, the active settings and the caller’s permissions. Save the input and the point where the run was interrupted. Move the interruption to just before the service accepts the work. The caller still sees silence, but the destination should now be empty. A procedure that reports success in both cases has failed its most useful test.

A simulated clock makes the order of events repeatable. The times supplied to the simulation describe the scenario. Measuring elapsed time on a real device requires a separate run.

### Follow the effect across boundaries

Identify the component responsible for each observation. A caller can establish what it requested. A service can establish what it accepted and applied. The destination can establish what arrived. A result at one boundary leaves the others open.

When an agent substitutes a simulator, mark the boundary of that substitution. If a test replaces the destination with a recorder of outgoing requests, the test can count attempts. It takes a separate observation to count effects. A retry can produce two attempts and still leave one result.

### Identify which evidence answers which question

| Evidence | What it establishes | What still needs checking |
| --- | --- | --- |
| A controlled replay | The decision the implementation made for a particular state and event sequence. | Whether the same sequence occurs in use and how often. |
| An interface comparison | Whether equivalent callers produced the same effect under the tested conditions. | Whether each caller requested what the person intended. |
| A measured session | What a person experienced on one version, device, and workload. | Whether that result holds for other people, devices, and workloads. |

When a result depends on restricted material, provide a shareable reproduction or narrow the public claim. If a check has only been proposed, state the observation that would settle it. Keep that distinction visible when an agent summarizes the work for another reader.

### Leave a way to reproduce the result

Hand a second agent the claim and a clean starting point. Give it the revision to run, the smallest safe input that distinguishes the outcomes, the command or steps, and the observation to make at the destination. Include the result of the original run and a way to reset the fixture. A check that depends on the previous agent’s private workspace ends with that session.

Ask the second agent to change one condition that should make the check fail. If the check still passes, find out what it is actually measuring. Keep this counterexample with the successful case. It explains why the check deserves to survive the next rewrite.

### How to test the productivity claim

The opening of this paper makes a prediction. A team can test one part of it with work it already understands. Choose a recurring task that currently needs a developer’s help. Preserve the current version of the system. In a second version, remove one obstacle the developer repeatedly encounters. For instance, let the agent look up what happened to an interrupted operation.

Before either run, agree on what a correct result looks like and which actions require approval. Prepare cases that include success, failure, and uncertainty. Keep the answers with the evaluator. Use the same model version, task description, authority, starting data, and time budget. Give each run a fresh session and a separate copy of the data. Vary which version goes first and repeat across several cases.

| Record for each version | Why it matters |
| --- | --- |
| Correct outcomes out of all assigned cases, including timeouts | An agent can appear faster by abandoning the hard cases. |
| Developer minutes spent supplying missing facts, performing steps, and repairing mistakes | An apparent gain may have shifted the work to the person reviewing it. |
| Elapsed time to a verified result and the cost of the run | A successful answer can still arrive too late or cost too much for routine use. |
| Duplicate effects, unauthorized attempts, and regressions | A faster path that breaks an existing promise needs a different design. |

Include the cost of building and maintaining the new capability. If it saves five minutes of developer time on each use and took ten hours to build, it takes 120 uses to recover that time before maintenance. For a rare task, the better investment may be a short procedure a person can follow.

A comparison like this can show whether one engineering decision helped on the tasks tested. To compare that gain with a model upgrade, repeat both versions with the other model. If the advantage disappears, record that too. A result that holds across several model versions and several kinds of work gives a team a stronger basis for investing in its engineering practices.

> **Ask an agent**
>
> Take the strongest claim in this change. What observation would disprove it? Give me the starting state, a repeatable check, the result you actually observed, and the part of the claim still unverified.

> **Story time · What the OwO tests establish**
>
> The developer’s question has a real counterpart in [OwO Speak](https://github.com/OwO-Workshop/owo-speak). Why did dictation stop? Five tests from Speak and OwO Macros were run for this edition. All five passed. The [field notes](spec/field-notes.md) give the revisions, commands, observations, and limits of each check.
>
> **The old timer.** [Speak issue 89](https://github.com/OwO-Workshop/owo-speak/issues/89) concerned the Mac’s Fn key. [Change 93](https://github.com/OwO-Workshop/owo-speak/commit/a1d580acb84ca70a5ed123b04bf18364d42a5076) gives a short tap a pending state. In the [controlled timer test](https://github.com/OwO-Workshop/owo-speak/blob/a1d580acb84ca70a5ed123b04bf18364d42a5076/Tests/SpeakSkinTests/SpeakSkinAndHeadlessTests.swift#L1114-L1140), the second press locks hands-free mode. An old callback then fires. The monitor stays in hands-free mode and has emitted just one start. A deliberate Fn press ends the session. The visible Stop button in the earlier story belongs to the illustrative app.
>
> **The missing reply.** The [Speak routing test](https://github.com/OwO-Workshop/owo-speak/blob/a1d580acb84ca70a5ed123b04bf18364d42a5076/Tests/SpeakSkinTests/SpeakStudioAndMenuBarTests.swift#L90-L132) tackles another question. Did an operation fail, or did the reply disappear? The interface requests a deletion. The first attempt is rejected. On the second attempt, the service deletes the record and the reply is lost. The interface reports failure both times. Only a check of the service’s own store reveals the difference.
>
> **The local recording.** Speak asks Apple’s speech recognizer to [transcribe on the Mac](https://github.com/OwO-Workshop/owo-speak/blob/1344eb595a8a992c3998609ecd7e565e3dc54bf7/Sources/OwoSpeakCore/AudioCaptureAndASR.swift#L2159-L2169). A [test of the request](https://github.com/OwO-Workshop/owo-speak/blob/1344eb595a8a992c3998609ecd7e565e3dc54bf7/Tests/OwoSpeakCoreTests/SpeakGlossaryTests.swift#L187-L205) checks that setting. A [recovery test](https://github.com/OwO-Workshop/owo-speak/blob/1344eb595a8a992c3998609ecd7e565e3dc54bf7/Tests/OwoSpeakCoreTests/StreamingASRChunkingTests.swift#L646-L708) forces a transcription failure and finds one audio file containing the expected number of samples, including those delivered after the failure. Speak also keeps [saved transcripts](https://github.com/OwO-Workshop/owo-speak/blob/1344eb595a8a992c3998609ecd7e565e3dc54bf7/README.md#L55-L66). Whether a person can replay every clip, or whether any data leaves the Mac, still requires separate checks.
>
> **The key.** [OwO Macros issue 28](https://github.com/OwO-Workshop/owo-macros/issues/28) and [change 29](https://github.com/OwO-Workshop/owo-macros/commit/9c544668e8413a0374c007ee6870cacf9a2630b4) concern a different input device. The [test added with the change](https://github.com/OwO-Workshop/owo-macros/blob/9c544668e8413a0374c007ee6870cacf9a2630b4/Tests/OwoMacrosTests/StudioUIAndWootingPresetTests.swift#L254-L312) supplies repeated key events to a simulated keypad. With only a single tap assigned, each release produces one action. The active bindings matter. A double tap can mean start in the [Wooting UwU preset](https://github.com/OwO-Workshop/owo-macros/blob/86fef76a80dd3b97ea3fe83ccfecb5bf49859bda/Sources/OwoMacros/Core/MacroDispatcher.swift#L540-L566) and cancel for K1 in the [default virtual Pad bindings](https://github.com/OwO-Workshop/owo-macros/blob/86fef76a80dd3b97ea3fe83ccfecb5bf49859bda/Sources/OwoMacros/Core/MacroDispatcher.swift#L622-L635).
>
> The [listening indicator](https://github.com/OwO-Workshop/owo-speak/blob/a1d580acb84ca70a5ed123b04bf18364d42a5076/docs/feature-map.md#L1-L12), [OwO Control parity record](https://github.com/OwO-Workshop/owo-core/blob/a00b170556a2515e0f3fba0bbc92bab1fdefca73/spec/control-parity/README.md#L25-L29), and [Macros replay record](https://github.com/OwO-Workshop/owo-core/blob/a00b170556a2515e0f3fba0bbc92bab1fdefca73/spec/control-parity/README.md#L62) document other parts of the system. Measuring the trip from a physical key to text in a document would require observing those parts together, on the same device and configuration.

## 6. What the next agent inherits

### Start with the next change

**The most useful test of the engineering foundation is the next change.** Give a fresh agent a real request, the repository, and the standing instruction. Leave out the conversation that shaped the design. Watch what the agent can establish from the system itself.

In a mature project, trace one action from the person who requests it to the component that produces the effect. Keep the decisions that work. Address the gap that matters for the current change. If the agent cannot observe or control a running component, the next ticket may be a new interface for an existing capability.

Notice the first point where the agent has to guess. A question about which outcome the business wants belongs with the developer. A question about where the software records an outcome it already knows points to a gap in the system. Answering both questions in chat gets today’s task moving. The next agent should be able to look up the second answer for itself.

### Decide where the lesson belongs

Imagine a new agent asking, “Is it safe to try again?” An experienced developer opens a console, finds a record, and gives the answer. The useful part of that exchange is how the developer knew.

| What the developer supplied | Where it belongs | How to test the handoff |
| --- | --- | --- |
| A product decision about what counts as a second request | The project brief and an example that distinguishes a repeat from a new request. | A fresh agent predicts the two outcomes before reading the code. |
| A search through three logs to discover the result | An authorized query at the service that owns the effect. | The agent finds the original result after losing the reply. |
| A rule every caller has to remember | The operation’s contract and a check enforced at the point of change. | A second caller cannot accidentally bypass the rule. |
| A useful investigation method that works across projects | A shared skill with a clear condition for using it. | A fresh agent applies it in another project and recognizes a case where it should stop. |

Test the repair with another fresh session and a nearby task. If the agent succeeds only when the original wording is repeated, the instructions may be teaching it to recognize a phrase. Vary the request while keeping the decision the same. A reusable foundation lets the agent rediscover the reasoning.

Some lessons should expire. A workaround for one dependency belongs beside that dependency, with the check that will allow its removal. Promoting it into the instructions for every project makes every future agent pay for a problem it may never face.

### Give the agent a standing reference

The standing instruction points the agent to the [full almanac](WHITEPAPER.md). Keep the project brief close to the software. It supplies the desired outcome, local choices, and permissions. A general principle becomes useful when the agent can connect it to something the project actually does.

The [reading guide](reading-guide.md) covers installation and setup. The build turns this paper into a short skill with a reference for each chapter. Following Matt Pocock’s [writing-for-agents](https://github.com/mattpocock/skills/blob/58af1d77d729302e277e034758973e42561a63f8/skills/productivity/writing-for-agents/SKILL.md) guidance, the skill names the decisions that should trigger it and directs the agent to the relevant chapter. The [section index](sections.json) gives agents the same choice when reading the paper directly. The [skill directory](spec/skills.md) links to procedures a team can choose for particular tasks.

| Task | What to ask an agent |
| --- | --- |
| Assess | Trace the behavior I want to change. Identify its owner and the check that protects it. |
| Plan | Read the brief. Ask about the first unresolved decision that would change your design. |
| Implement | Start with a failing check for the requested behavior. Show that the change passes it and preserves the nearest valid case. |
| Verify | In an isolated fixture, repeat a request with the same identifier. Count the effects. Then give a distinct request a fresh identifier and check that it can succeed. |
| Investigate | Find the first step where the result diverged from the request. Save a replay that another agent can run. |

The [adoption templates](spec/adoption-templates.md) provide the brief, ticket, evidence record and audit. The [ticket runbook](spec/ticket-runbook.md) and [OwO harness rules](https://github.com/OwO-Workshop/owo-harness/blob/a6b85d3fe8560afa46d022cc40ee471846b3b598/rules/AGENTS.md) show how one team coordinates workers.

The [capability schema](spec/capability_manifest.schema.json) and [sample billing service](spec/example_service_manifest.json) illustrate how to describe actions, inputs, and authority in another domain. The [control plane protocol](spec/control_plane.proto) supplies a networked reference for discovery, invocation, reconciliation, configuration and observation. A local implementation can use the same semantics with a smaller transport.

### Grow the next edition

Give shared guidance the same care as a public interface. Record the case that exposed a gap, the decision that changed, and the situations where the new rule applies. Preserve a case where it should stay silent. Date each edition and let a project record which one informed a decision.

Before adopting a revision across projects, replay a task that used to go wrong and a task that already went well. Give a fresh agent the same local brief each time. A revision earns its place when it helps the first task and leaves the second alone. If the new guidance merely lengthens every answer, prune it.

> **Ask an agent**
>
> Plan the next change using only the repository and the almanac. Link each design decision to its source or flag it as an assumption. Leave one check the next agent can repeat.

> **Story time · A new agent gets the next request**
>
> The developer asks a fresh agent, “Can I use a foot pedal to dictate while my hands are on the keyboard?” The agent finds the original hold test and the later double-tap tests. It asks, “Should a quick double press of the pedal leave the microphone on?”
>
> “No. With the pedal, I only want to talk while my foot is down.”
>
> The agent gives the pedal its own input handler. It asks the existing recorder to start on press and stop on release. The keyboard keeps its gesture recognizer. The developer presses the pedal, says “Send the draft on Friday,” and releases it. The sentence appears once. Two quick pedal presses leave the recorder idle. A double tap on the keyboard still starts hands-free dictation.
>
> The developer supplied one decision about the pedal. The project supplied everything the agent needed to keep the keyboard working.

## Growing software

This almanac grew from an earlier paper organized into eleven sections. Its most useful idea was that the same software could be designed both *with* agents and *for* them. This edition took that idea as its seed. The organization changed. The decisions worth carrying forward became four principles, and the questions a developer might ask became instructions an agent can use.

A program can grow in much the same way. Keep what people rely on. Let an agent show which decisions still work, which ones get in the way, and what it could do if the software gave it better means to observe and act. Sometimes the answer is a small edit. Sometimes it is a new implementation grown from an old promise.

**Can the next agent find the decision, change it safely, and show that the result helped?**

The lasting measure of a system is how readily it can meet the next business need while keeping today’s promises.
