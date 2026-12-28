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

In isolation, let two authorized callers compete for the last place. Start both requests together. If both can read the same state before either commits, test that sequence too. Check the replies and the final record. Exactly one caller should get a place, and both callers should know which outcome they received.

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

When the team controls the interface, it can use *shimmed parity*. A small adapter keeps the familiar interface working and routes requests to either version. In isolation, give both versions equivalent starting data and replay the same sequence. Compare the outcomes after each step. If results are allowed to vary, agree on what counts as equivalent before looking at the differences.

During a live comparison, let only one version produce real effects. The other can report what it would have done against an isolated copy of the state. Before switching, account for any requests still in progress and decide which version will finish them. A retry must be able to find the outcome even if the original request went to the old version.

Test the return trip in a disposable environment. Write a record, upgrade, read it, and write another. Roll back. Can the old version read and update both records without losing anything? Restoring the original backup would hide the loss of the second record.

Keep the records compatible or maintain a tested way to replay new writes until the rollback window closes. If the old version cannot represent a new state, the first write of that state may be the point of no return. Before accepting it, identify who can authorize the switch and demonstrate how the team would repair the new version in place. Retire the adapter when the old route is no longer needed for recovery.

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

