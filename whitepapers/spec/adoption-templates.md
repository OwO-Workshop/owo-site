# A starting point for every project

Use one form at a time. The brief records what the project promises. The spec settles a decision. A ticket gives one agent a result to deliver. An evidence record lets another agent check that result. An audit decides what to keep, prune or reseed.

Copy the relevant block into the project’s own documents and replace the blanks. Link to decisions already recorded. Keep the [standing instruction](../reading-guide.md) short enough to travel across projects.

## 1. Project brief

Choose the starting point that fits the work. A mature project may need a short trace of today’s behavior before anyone can tell whether a replacement is worth building.

```text
Project ___ · Decision owner ___ · Edition of the almanac ___

Choose one starting point.
Greenfield — ___ needs to accomplish ___. The first observable result is ___.
Existing system — Trace ___ from ___ to ___. Preserve ___. Investigate ___.
Reseed — Show ___ in the old program. Keep ___. Change ___ because ___.

Reuse ___ because ___. The first working example lives at ___.
Run ___ in isolation. Read the result at ___. A wrong result would be ___.
The agent may ___. Only ___ may ___. Ask ___ when ___ is unclear.
The first decision still open is ___. The person who can settle it is ___.

For a replacement, compare ___ on both versions. Allow these differences ___.
Where the team controls the interface, route through ___ during comparison.
Only ___ may produce the live effect. Return to the old route if ___.
```

A brief is ready when another agent can explain the first useful outcome, demonstrate what must survive, and identify the decisions it may make.

## 2. Specification

Start with the question whose answer would change the design. The [skill directory](skills.md) describes a typical sequence from **grill-with-docs** to **to-spec** to **to-tickets**.

```text
Decision ___ · Source in the brief ___ · Agreed with ___

Given ___, when ___ happens, the required effect is ___.
A nearby case that should behave differently is ___. Its correct effect is ___.
A result that could fool a reviewer is ___. Distinguish it by observing ___.
The rule belongs to ___. Callers can rely on ___.
The authorized agent can inspect ___ and change ___ within ___.
If the reply disappears, establish the effect by ___. Pause if ___.
Resolve ___ with ___ before starting the work it affects.
```

Give the spec to a fresh agent. Ask for one result the spec would reject and why. Resolve any disagreement before splitting the work.

## 3. Ticket

Choose one outcome a reviewer can observe. For work involving several agents, record the decision that unblocks each dependent ticket. The [OwO runbook](ticket-runbook.md) shows how one team coordinates this work.

```text
Ticket ___ · Claimant ___ · Workspace ___ · Spec decision ___

Outcome — ___ can now ___ under ___.
Scope — Change ___. Preserve ___. Leave ___ to its owner.
Dependencies — Start when ___. This ticket unblocks ___.
First check — On revision ___, run ___. Expect ___. Observe ___.
Acceptance — Show ___ and the nearby case ___. Count effects at ___.
Review — ___ can repeat the check using ___.
Release — ___ may release. Watch ___. Pause when ___. Recover by ___.
Completion — Record what passed in isolation and what remains to verify in use.
```

## 4. Evidence record

Choose checks that distinguish success from a plausible error. For a simulation, name what is simulated. For an interface comparison, begin with equivalent state and permission on each route.

```text
Claim ___ · Revision ___ · Environment ___ · Relevant settings ___
Fixture ___ · Authority ___ · Replay command or steps ___

Before the change, ___ was observed at ___.
After the change, the same input produced ___ at ___.
The nearby valid case produced ___. The counterexample produced ___.
A deliberate fault in isolation caused ___ to detect ___.
The test substitutes ___ for ___. Its result establishes ___.
Evidence location ___ · Reset procedure ___
Still unverified ___ · Next observation ___ · Owner ___
```

A new agent should be able to repeat the check without seeing private inputs. Supply a safe fixture or narrow the claim to what the reader can inspect.

## 5. Recurring audit

Choose a recent failure or a routine change that took unexpected effort. Find the first point where the agent needed help. A missing product decision belongs in the local brief. A recurring mistake that the system can prevent belongs in the interface or a check.

```text
Review date ___ · Owner ___ · Case ___ · Evidence ___

The first unexpected event was ___. The responsible decision lives at ___.
The agent needed a person to ___ because ___.
Keep, grow, prune or reseed ___ because ___.
The smallest experiment is ___. Repeat it without ___.
Protect ___ by checking ___. Reverse the change if ___.
Compare ___ successful outcomes out of ___ opportunities on each revision.
Record the lesson in ___ and retire ___ when ___.
Next review ___ · Person responsible ___ · Unanswered question ___
```

## Story time · Five completed forms

The following entries are **illustrative**. The project, revision names, dates and results belong to the dictation story. The [field notes](field-notes.md) report the separate checks that actually ran against OwO Speak and OwO Macros.

### Brief · Build a local replacement

The developer shows the agent how the old app handles a held key and plays back a saved clip after reopening it. The replacement should preserve both behaviors. Its new requirements are to keep the audio and transcript on the Mac and let an authorized agent inspect and stop a recording without reading the audio.

The developer supplies a recording of “Send the draft on Friday.” The agent can use it in two isolated documents, one per version. In each, one hold should insert the sentence once and preserve a playable clip. The developer controls release and access to personal recordings. The agent can change the replacement and run checks with the supplied fixture. The developer still needs to decide what a second press means.

### Spec · Distinguish a repeated event from a second request

The developer confirms that a repeated key-down event during a hold belongs to the same recording. Releasing the key ends that session and inserts the sentence. Pressing again after release starts a fresh session, even if the words are identical. Discarding repeated text would lose a deliberate second sentence.

The input handler owns the gesture. The recorder owns the session. An authorized agent may read session state and stop a specific active session. If the stop reply disappears, the agent must look up that request and check the named session before acting again. A new session may already be running.

### Ticket · Stop the intended recording

The first ticket has established one session per hold. In a disposable checkout, the agent claims the second ticket. It will let an authorized caller inspect a session, stop it by its identifier and look up the outcome of that request. The gesture recognizer and text insertion stay unchanged.

In the base revision, drop the reply after the local Stop button ends session 18. Start session 19. The agent can see that a session is active but cannot tell what happened to the earlier request. A general stop could now interrupt session 19.

The reviewer should be able to replay that sequence through the button and the agent interface and see one stop for session 18 and uninterrupted capture for session 19. A caller with read-only access must be able to see the active session and receive a denial when attempting to stop it. The developer will pause rollout on the first wrong-session stop and disable the agent’s stop action while retaining the local Stop button.

### Evidence · Read back the effect

In this illustrative run, the reviewer uses a simulated recorder and clock. Each run starts from an empty request history. Session 18 is active. The reviewer sends request `stop-18` through the button, discards the reply after the recorder applies it, then starts session 19. On the candidate, the reviewer resets the fixture and repeats the sequence through the new agent interface.

| Check | Base revision A · button | Candidate B · both routes |
| --- | --- | --- |
| Look up the original request | Outcome unavailable | Session 18 ended, one stop applied |
| Inspect the active session | Session 19 active | Session 19 active |
| Repeat the same request in the fixture | Skipped because the outcome is unknown | Original result returned, no second stop |
| Attempt a stop as a read-only agent | Agent route unavailable | Denied, session 19 still active |

The reviewer inspects the recorder’s event history and the simulated source’s sample counter. A planted fault that stops the latest session freezes the counter for session 19 and fails the check. Recreate the empty fixture to repeat the run. This establishes how the candidate handles lost replies in the simulation. The developer still needs to verify capture on a physical device and check for outbound transfers through loss of connectivity and reconnection.

### Audit · Remove a workaround

On 15 December, the developer reviews recordings that stopped after a double tap. The history shows the input handler sent Stop. Replaying a queued timeout from the first tap reproduces the failure. The revised recognizer lets a timer clear only the pending tap that created it.

An old display delay hid the flicker. The agent removes it in isolation and repeats the event sequence with and without the delay. In both trials the repaired recognizer keeps one session running through the stale callback. A lone tap leaves the recorder idle. A deliberate Stop still ends capture.

The developer keeps the replay and removes the delay. During the next release, the agent will count double-tap attempts, successful starts and unexpected stops separately. A stop without a matching user action or authorized request pauses the rollout. On 22 December the developer will review those counts and decide whether the live evidence supports the repair. A week of press-and-hold sessions alone would leave that question open.
