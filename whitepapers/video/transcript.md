# Growing Software in the Age of Agents

## 00:00 · Is the microphone still recording?

Imagine you wrote a dictation app with an agent. You ask it a simple question. Is the microphone still recording?

The agent wrote every line. It can explain how recording starts. But the running app gives it no way to check.

Give the recorder a way to report its status. Let the same agent read it. Now it can identify the active session without hearing a word you said.

The model stayed the same. The design changed what it could do. That’s the idea behind A Programmer’s Almanac.

## 00:31 · Two ways to start

Think of software as something we grow. In a new project, plant one requirement. Hold a key to talk. Release it to put the words in your document.

You can also reseed from a program you already use. Hold the key in the old app and say, “Send the draft on Friday.”

Run that example in both versions. The sentence should appear exactly once in each. The recording should still be there to play back.

Then test the reason for starting over. Here, the developer wants the audio to stay on the Mac, and an agent to be able to stop a recording.

## 01:05 · One hold, one sentence

First, make the intent testable. While you hold the key down, the keyboard sends several signals. How many recordings should you get?

One recording. One sentence. But a program that simply throws away repeated text could pass that test.

Now release the key, hold it again, and say the same words. The document should contain two copies. Each hold counts.

Give a fresh agent the specification. Ask the agent and developer separately. If you start again before the first transcript arrives, which words should appear first?

## 01:38 · Many controls, one recorder

The next request is hands-free dictation. You want to double-tap the key, turn the pages of your notes, then press Stop.

Give each decision one home. The keyboard decides what a gesture means. A hold ends on release. A double tap leaves the microphone on.

Both gestures ask the same recorder to start. The recorder owns the session. It never has to count taps.

Transcription can run separately on a saved clip. To check the privacy promise, watch for transfers while offline, after reconnecting, and during a failure.

## 02:13 · What if the reply disappears?

Back to our question. The recorder says session 18 is active. You give the agent permission to stop that session.

In a test, let the recorder stop. Drop its reply. Then end the agent’s session. From outside the recorder, the result looks uncertain.

A new recording could already be running. Sending another command to stop whatever is active could cut someone off.

Can a fresh agent find the original request, check the recorder’s history, and confirm that session 18 ended exactly once? That’s a useful test of control.

## 02:48 · When an old timer fires

One day, a double tap starts recording, then it stops all by itself. The recorder’s history shows who sent Stop. It was the keyboard.

The first tap started a timer. The second tap started hands-free recording. Then a late signal from the old timer shut it down.

Replay that order with a controlled clock. Change one rule. A timer can clear only the pending tap that created it.

Replay it. The recording should continue. A delay had hidden the flicker on screen. Prune that workaround, run the checks again, and keep the test for the next agent.

## 03:23 · Did the redesign earn its place?

Our bet is that better use of today’s agents can save more work than a model upgrade. Here’s how to test that idea.

Choose a representative week of requests before picking a change. Include the easy jobs, along with the ones that still need a developer.

Try the old and new designs with the same model. Then run both designs again with the other model. Keep the tasks and permissions fixed.

Compare correct results, developer time, and total cost, including the redesign. One week can inform this project. A trend takes several model generations.

## 03:59 · The next request is a foot pedal

A new agent gets the next request. Can I dictate with a foot pedal? The agent finds the old tests and asks one question.

Should a double press leave the microphone on? The developer says, “Only record while my foot is down.”

The agent adapts the timer test. End a pedal recording, start a keyboard recording, then deliver the old pedal release. Does the new recording survive?

That’s how software grows. What can the next agent do with less help, and how can it show that today’s promises still hold?
