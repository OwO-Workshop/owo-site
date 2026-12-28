# Five checks behind the dictation story

*Field notes for [Chapter 5](../index.html#5-what-owo-can-show) · 27 December 2026*

A developer taps a key twice. Dictation starts, then stops on its own. The story in the almanac illustrates how an agent might investigate. These checks establish what particular versions of [OwO Speak](https://github.com/OwO-Workshop/owo-speak) and [OwO Macros](https://github.com/OwO-Workshop/owo-macros) did under controlled conditions.

All five selected XCTest cases passed. The runs used Apple silicon, macOS 15.7.3 and Apple Swift 6.2.4. Each project revision came from a clean Git archive. Swift Package Manager used the recorded dependency revisions. Inputs were synthetic. The tests did not use a physical microphone, a live workspace, or a real user’s recordings.

## 1. Which event ends a recording?

At [Speak revision a1d580a](https://github.com/OwO-Workshop/owo-speak/commit/a1d580acb84ca70a5ed123b04bf18364d42a5076), a [manual clock and a controllable timer](https://github.com/OwO-Workshop/owo-speak/blob/a1d580acb84ca70a5ed123b04bf18364d42a5076/Tests/SpeakSkinTests/SpeakSkinAndHeadlessTests.swift#L1054-L1140) let the test deliver an old callback after hands-free mode has begun.

| Condition | Observation |
| --- | --- |
| One short Fn tap and an expired waiting period | The monitor emitted a start and a cancellation. |
| A second press during that period, then delivery of the old callback | The action list still contained one start. Hands-free mode remained active. |
| The next deliberate Fn press | The monitor emitted a stop and left hands-free mode. |

These are decisions of the input monitor. The illustrative app uses a visible Stop button. The real Fn gesture in this test uses a further press. Neither result measures how soon a microphone starts capturing sound.

## 2. What did a failed request actually do?

The [routing test](https://github.com/OwO-Workshop/owo-speak/blob/a1d580acb84ca70a5ed123b04bf18364d42a5076/Tests/SpeakSkinTests/SpeakStudioAndMenuBarTests.swift#L80-L132) puts one synthetic record in each of two stores. The service owns one. The interface has a separate local copy. The [test route](https://github.com/OwO-Workshop/owo-speak/blob/a1d580acb84ca70a5ed123b04bf18364d42a5076/Tests/SpeakSkinTests/SpeakStudioAndMenuBarTests.swift#L134-L159) injects two different failures.

| Failure | Result returned to the interface | Service record |
| --- | --- | --- |
| Rejected before dispatch | Failure | Still present |
| Reply lost after the service applied the deletion | Failure | Gone |

The local copy remained after the second attempt. The route saw two delete requests across the two deliberate attempts. Reading the service’s store distinguished outcomes that looked identical to the caller. A production agent would need an authorized way to obtain equivalent evidence.

## 3. What stays on the device?

At [Speak revision 1344eb5](https://github.com/OwO-Workshop/owo-speak/commit/1344eb595a8a992c3998609ecd7e565e3dc54bf7), the [request test](https://github.com/OwO-Workshop/owo-speak/blob/1344eb595a8a992c3998609ecd7e565e3dc54bf7/Tests/OwoSpeakCoreTests/SpeakGlossaryTests.swift#L187-L205) found that both default and customized recognition requests required on-device recognition.

The [recovery test](https://github.com/OwO-Workshop/owo-speak/blob/1344eb595a8a992c3998609ecd7e565e3dc54bf7/Tests/OwoSpeakCoreTests/StreamingASRChunkingTests.swift#L646-L708) supplied generated audio, forced a transcription failure, then delivered more audio. The controller reported the failure. The fixture contained one recovery WAV at 16 kHz with the expected sample count, including the final audio.

The checks establish a request setting and a recovery path. To evaluate a claim that nothing leaves the Mac, observe the app and its helpers throughout capture, transcription, failure, recovery and reconnection. Successful offline use alone leaves deferred transfers untested. Routine clip retention and playback also need separate checks.

## 4. Which gesture did the key mean?

At [Macros revision 9c54466](https://github.com/OwO-Workshop/owo-macros/commit/9c544668e8413a0374c007ee6870cacf9a2630b4), a [simulated keypad](https://github.com/OwO-Workshop/owo-macros/blob/9c544668e8413a0374c007ee6870cacf9a2630b4/Tests/OwoMacrosTests/StudioUIAndWootingPresetTests.swift#L254-L312) sent three sequences of repeated key-down events followed by a release. With only a single tap assigned on that device, each release produced one action. Changing the enabled bindings changed how the dispatcher interpreted the events. The clock values are test inputs. They do not measure hardware latency.

## Repeat the checks

Use a clean copy of the indicated project at each full revision. From the root of each copy, confirm the revision with `git rev-parse HEAD` if using a Git checkout. The test names below are filters. A run that selects zero tests supplies no evidence. Access to the source repositories, their pinned dependencies and the macOS build tools is required.

### Speak · a1d580acb84ca70a5ed123b04bf18364d42a5076

```sh
swift test --disable-automatic-resolution --disable-swift-testing --filter 'testLiveHotkeyMonitorPendingFnDoubleTapTimerLifecycle|testConnectedUIUsesOwnerAndNeverReplaysRejectedOrTimedOutActions'
```

Observed summary · `Executed 2 tests, with 0 failures (0 unexpected)`. The dependency was OwO Macros at `769eabae396bbfe564914770eb999adf62955655`.

### Speak · 1344eb595a8a992c3998609ecd7e565e3dc54bf7

```sh
swift test --disable-automatic-resolution --disable-swift-testing --filter 'testAppleOnDeviceASREngineMakeRecognitionRequestConfiguresDictationHintAndContextualStrings|testSpeakControllerBackgroundASRErrorSurfacesOnStopAndWritesFullRecoveryWav'
```

Observed summary · `Executed 2 tests, with 0 failures (0 unexpected)`. The dependency was OwO Macros at `193c7272506be57249a326c0ac253931a3d46ebb`.

### Macros · 9c544668e8413a0374c007ee6870cacf9a2630b4

```sh
swift test --disable-swift-testing --filter 'testUwUTimingUsesOnlyAssignedGesturesOnThatDevice'
```

Observed summary · `Executed 1 test, with 0 failures (0 unexpected)`.

## What remains open

These runs exercised different versions and deliberately controlled inputs. They establish specific behaviors in isolation. A claim about an entire session would require a run on a stated combination of versions, device, active bindings and permissions, with observations at the microphone, recorder and destination. The runs also leave the paper’s broader productivity hypothesis open.
