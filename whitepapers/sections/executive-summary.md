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

