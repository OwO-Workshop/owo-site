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

The standing instruction points the agent to the [full almanac](../WHITEPAPER.md). Keep the project brief close to the software. It supplies the desired outcome, local choices, and permissions. A general principle becomes useful when the agent can connect it to something the project actually does.

The [reading guide](../reading-guide.md) covers installation and setup. The build turns this paper into a short skill with a reference for each chapter. Following Matt Pocock’s [writing-for-agents](https://github.com/mattpocock/skills/blob/58af1d77d729302e277e034758973e42561a63f8/skills/productivity/writing-for-agents/SKILL.md) guidance, the skill names the decisions that should trigger it and directs the agent to the relevant chapter. The [section index](../sections.json) gives agents the same choice when reading the paper directly. The [skill directory](../spec/skills.md) links to procedures a team can choose for particular tasks.

| Task | What to ask an agent |
| --- | --- |
| Assess | Trace the behavior I want to change. Identify its owner and the check that protects it. |
| Plan | Read the brief. Ask about the first unresolved decision that would change your design. |
| Implement | Start with a failing check for the requested behavior. Show that the change passes it and preserves the nearest valid case. |
| Verify | In an isolated fixture, repeat a request with the same identifier. Count the effects. Then give a distinct request a fresh identifier and check that it can succeed. |
| Investigate | Find the first step where the result diverged from the request. Save a replay that another agent can run. |

The [adoption templates](../spec/adoption-templates.md) provide the brief, ticket, evidence record and audit. The [ticket runbook](../spec/ticket-runbook.md) and [OwO harness rules](https://github.com/OwO-Workshop/owo-harness/blob/a6b85d3fe8560afa46d022cc40ee471846b3b598/rules/AGENTS.md) show how one team coordinates workers.

The [capability schema](../spec/capability_manifest.schema.json) and [sample billing service](../spec/example_service_manifest.json) illustrate how to describe actions, inputs, and authority in another domain. The [control plane protocol](../spec/control_plane.proto) supplies a networked reference for discovery, invocation, reconciliation, configuration and observation. A local implementation can use the same semantics with a smaller transport.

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
> The agent adapts the old timer test. A pedal recording ends. The developer starts a new recording from the keyboard. A delayed release from the pedal arrives. Does the keyboard recording keep running?

