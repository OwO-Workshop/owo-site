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
> The developer’s question has a real counterpart in [OwO Speak](https://github.com/OwO-Workshop/owo-speak). Why did dictation stop? Five tests from Speak and OwO Macros were run for this edition. All five passed. The [field notes](../spec/field-notes.md) give the revisions, commands, observations, and limits of each check.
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

