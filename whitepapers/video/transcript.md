# Growing Software in the Age of Agents

## 00:00 · The same agent, a different result

Three people are exporting files. Yours is the job in the middle, and you picked the wrong folder. You have a few seconds to stop it. There’s one control on the screen. Restart. Would you press it?

You ask the agent that wrote the program. It knows exactly where each export starts. It could write a new control and review the change. By the time you ship the fix, the file will be in the wrong folder.

Run the scene again. This time the service lists the active jobs. You give the same agent permission to stop yours. It checks the destination, stops that one export and shows you the other two finished.

Which would have helped you more here? A better model, or a better way to use the one you had? We expect smaller gains from successive models. Our bet is that engineering for today’s agents can unlock a bigger gain.

That’s the argument of A Programmer’s Almanac. Software is now organic. Agents can help us shape it, prune it and reseed it. Our job as engineers is to cultivate the environment in which they build, structure, operate and improve it.

## 01:06 · The seed of a project

What do you plant on day one? Give the first agent a brief describing the people, the outcome and the decisions it may make. Give it an engineering harness, too. That means instructions, tools and checks it can run for itself.

For a new program, start with one example. Imagine a dictation app. Hold a key, speak, then release it. Your sentence appears where you’re typing. Build that whole path early so the next feature has a working pattern to follow.

For a reseed, sit down with the old program. Record the same demonstration. Then ask, “What would you miss?” The developer plays yesterday’s clip. That moment adds a requirement. In both versions, you should be able to play a recording again.

Now ask why you’re starting over. The developer wants every clip to stay on the Mac. Dictate offline, then reconnect. Watch what the app and its helpers send. An app that works beautifully offline could still upload your recording later.

Keep the old interface working. A small adapter can send the same example to either implementation in isolation. Compare what each did. Give each deliberate difference its own test. During a live comparison, only one version gets to produce real effects.

## 02:21 · Build · Make intent testable

Back at the export screen, someone asks, “Tell me when it’s done.” Two agents could agree on a notification and both get it wrong. Ask one more question. “What would you do next?” The answer is, “Open the file.”

A server can accept a job long before the file is ready. Put that distinction in a short specification. Then ask a fresh agent and the developer separately about a case it leaves open. What if the export fails and yesterday’s file is still there?

That conversation gives you the first ticket. Request an export, wait for the notice, open the file and check for today’s data. Three separate tickets for the screen, the worker and storage could all close with a broken connection between them.

When should agents work in parallel? Try reversing the order their changes arrive. If the notification depends on a new guarantee from the worker, agree on that guarantee first. Give each agent its own workspace and test the assembled result.

Start with a test that fails because the notice comes too soon. A missing test file could turn it red for the wrong reason. Make the smallest repair. Now slip a duplicate export into the test. Does your checker catch both writes?

Choose tests by asking where a mistake could hide. Check one rule alone. Connect real components. Control the clock. Let an agent vary the order of events. Compare interfaces. Leave the reviewer a way to repeat the check on the exact version you tested.

## 03:52 · Structure · Give each decision a home

An agent can change a rule in six places before lunch. The next agent has to find all six again. Ask which part knows enough to make that decision. Let every caller ask it for the answer.

Apply that question at every scale. A service owns the records. Inside it, a module decides whether to accept a request. A function calculates the remaining capacity. That’s recursive modularity. Stop dividing when the callers need to know more to get the job done.

Here’s why ownership matters. Two callers each see one place left. Both pass a perfectly good check. Make the service reserve the place and update the count together. Race the two requests. Exactly one wins, and both callers learn the outcome.

Ownership comes with upkeep. Try the platform first. A maintained library can spare you years of specialist work. Before introducing a faster language, measure the whole wait. How much sooner could the person open the file if your calculation took no time at all?

If the interface fits, you can tidy the implementation or replace it behind that interface. If the design itself keeps an agent from seeing the result, consider reseeding the smallest part that could take responsibility for it.

Rehearse the return trip. Write a record, upgrade, then write another. Roll back. Can the old program still read and update both? Restoring yesterday’s backup makes the old program look healthy by quietly throwing away today’s work.

## 05:24 · Operate · Check what happened

How does an agent discover what it can actually do? Give the running software a control plane. A coordinator lists the available operations, checks permission and routes each request to the service responsible. A small app can do all of that in one process.

Suppose you ask an agent to pause a job. While the request travels, someone else pauses it. A toggle would start it again. Send an explicit request to pause that particular job. If it’s already paused, leave it there.

The button, a command line, an agent tool and an automation can all request that same action. Test each from the same starting state. Give one caller permission to inspect the job. Prove it can read the status and that its attempt to pause changes nothing.

Now imagine sending a file. Save a unique request key before sending it. The reply gets lost. The caller sees silence whether the request went missing or the file arrived. Give a fresh agent the key. Can it find the receipt at the destination?

A snapshot tells you what’s happening now. A history can explain what happened while you were away. If there’s a gap and a retry could deliver twice, hold it. Rehearse how to account for unfinished work even when the coordinator goes offline.

Try changing a setting. Allow two jobs at once. Check which revision each worker applied, then offer a third job. It should wait. Finish one. Does the third start? A service that quit accepting work altogether could pass the first half of that test.

## 06:57 · Improve · Grow, prune or reseed

The dashboard is green. On the desk beside it is a handwritten list of jobs somebody checks twice a day. That list might be your best design document. Ask the person keeping it what they still can’t trust.

Give a monitoring agent their question. “Which jobs passed their deadline without a confirmed result?” Check that the source of confirmations is still reporting. Otherwise, a broken monitor can make every job look late. Give the agent separate permission for any repair.

To find the first wrong decision, shrink the failure until you can replay it. In our illustrative dictation app, a double tap starts hands-free recording, then the microphone switches off. The recorder’s history shows who sent Stop. It was the keyboard.

Advance a test clock. The first tap sets a timer. The second starts recording. The old timer fires late. Change one rule so it can clear only its own pending tap. Remove the delay that hid the flicker and keep the replay.

Release to a small group first. Compare unexpected stops after double taps. Check that recordings still start and deliberate stops still work. Decide beforehand what would halt the release. A flawless day of holding the key tells you very little about double taps.

## 08:14 · What the evidence shows

How much of that story can we demonstrate? In a real test of OwO Speak, an old timer fired after hands-free mode began. The input monitor stayed in that mode. The next deliberate key press produced a stop. The test used no microphone.

Another test reported two failed deletions. The first request was rejected before it reached the service. The second reply vanished after the service deleted the record. A local copy still appeared to be there. Only the service’s own records told the two stories apart.

Ask an agent, “What observation would disprove your claim?” Give another agent a clean starting point. Move the interruption from just after the change to just before it. If the checker reports success both times, find out what it’s counting.

Our productivity claim needs its own test. Choose a representative week of requests before choosing a redesign. Run the old and new designs with the same model, then repeat with a second model. Keep permissions, inputs and time budgets equal. Count timeouts too.

Compare verified outcomes, developer time and total cost. Suppose a change takes ten hours and saves five minutes per use. You need a hundred and twenty uses just to recover the build time. A trend in model gains takes several generations to establish.

## 09:37 · What the next agent inherits

Try handing a fresh agent the repository and a real request. Leave out the conversation that shaped the design. Listen for the first question it has to ask. That question tells you something about what your engineering foundation is missing.

“Should this count as a second order?” That’s a product decision. Put the answer in the brief with an example. “Did the first order go through?” If a developer has to search three logs, give an authorized agent a way to ask the service directly.

When the same mistake crosses projects, improve the harness. Suppose agents keep declaring success as soon as a setting is saved. Hold one worker on the old revision. Build a release check that spots it. Now every agent inherits that check.

The paper itself can travel with the agent. Copy the installation request at the top of the almanac into your coding session. The plugin gives the agent a short guide to the chapters. Ask it to show where it saved the standing instruction.

Start another session and phrase the request differently. Can the agent find the relevant chapter, point to the decision in your project and show a check you can repeat? Try a task that already went well, too. Prune any guidance that only gets in the way.

## 10:54 · Growing software

Let’s go back to those three exports. You’ve inherited this application. Where would you start tomorrow morning? Ask the agent to trace one job from the person who requested it to the worker writing the file.

You might discover that the service already supports stopping a single export. In a safe test, ask the agent to do it. Check the unfinished file and the other two jobs. If the existing behavior meets the request, leave the code alone.

Maybe the worker knows how to stop, but the agent has no way to ask. Expose that operation. If nobody can tell which worker owns the job, you’ve found a deeper design problem. Now you can say exactly what a replacement must make possible.

This almanac grew the same way. An earlier paper had eleven sections. We kept its central idea, designing software both with agents and for them. The structure grew into four principles. The questions became prompts you can give an agent today.

Agents should write the code, review the changes, run the software and continuously improve the system. Here’s the question to carry into your next project. What can the next agent do with less help, and how can it show that today’s promises still hold?
