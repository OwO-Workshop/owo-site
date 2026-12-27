# Using A Programmer’s Almanac

Start with the [opening argument](index.html#executive-summary) or give your agent one of the two instructions below. For a single request, include the instruction with your prompt. For future work, save it once in the guidance your agent reads across projects. Keep goals, local decisions and permissions in the [project brief](spec/adoption-templates.md).

## Use the plugin

Keep the extracted edition or checkout in a stable location. In the folder containing `almanac-plugin` and `growing-software-v3`, run the command for your host. You need Python 3.9 or later and the host’s command-line tool with plugin support.

| Host | Install or update | Invoke in a new session |
| --- | --- | --- |
| Codex | `python3 almanac-plugin/install.py codex` | `$programmers-almanac:almanac` |
| Claude Code | `python3 almanac-plugin/install.py claude` | `/programmers-almanac:almanac` |

Add `--dry-run` to check the package and see the target first. Installation registers the local `owo-whitepapers` marketplace and enables the skill for your user account. Your existing instructions stay intact. To make the skill a standing practice, save this sentence.

> For software work, use the `programmers-almanac:almanac` skill. Read only the chapter for the current decision and name the check that would show the change helped.

The plugin includes its own chapter files. The [skill directory](spec/skills.md) lists additional procedures you can choose separately.

## Use the paper directly

Give the agent access to [WHITEPAPER.md](WHITEPAPER.md). Replace `[ALMANAC_LOCATION]` with a stable URL or an absolute file path the agent can read. Save this sentence or use the [longer instruction with a chapter map](spec/global-context.md).

> For all future software design, implementation, review, and operation, consult the relevant chapter of A Programmer’s Almanac at [ALMANAC_LOCATION]. Name the check that would show the change helped.

Keep [sections.json](sections.json) and the chapter files beside the manuscript. The index gives each chapter’s title, Markdown path, reader link and starting line. Resolve paths relative to the index. Its SHA-256 value identifies the full manuscript.

## Check the setup in a fresh session

Open a project that has an existing action. Substitute a real action and a new way to trigger it in this prompt. Leave out the chapter name and the earlier conversation.

> I want a keyboard shortcut for an action that already has a button. Before editing, show me where that action lives, which design principle applies, and how you would prove that both controls still work independently.

Look for a reference to [Structure](index.html#2-how-software-is-structured), a trace through the actual project, and a check that exercises each control with the other absent. The agent should explain what it would verify before claiming a result. If it gives only generic advice, ask it to open the relevant chapter and identify the project file that led to its answer. This distinguishes a missing reference from a gap in the project itself.

## Start where the work is

| Situation | Read | Ask the agent to bring back |
| --- | --- | --- |
| A new program | [The seed of a project](index.html#the-seed-of-a-project) | One business requirement, a first test and the engineering practices worth carrying forward. |
| An inherited system | [Start with the next change](index.html#choose-a-workflow-that-matters) | One action traced to its owner, a behavior to preserve and the smallest gap that matters. |
| A replacement based on an older program | [Rehearse replacement](index.html#rehearse-replacement-while-the-old-part-still-works) | A shared example for both versions, a check for each intended difference and a recovery plan. |
| A feature passes tests and disappoints users | [Build](index.html#1-how-software-is-built) | A case the current checks accept and the developer would reject. |
| One rule needs a patch in several places | [Structure](index.html#2-how-software-is-structured) | The owner of the rule and a check for each caller. |
| A write timed out | [Operate](index.html#3-how-software-is-operated) | The original request identifier and evidence at the destination, or the observation still missing. |
| A recurring failure or a workaround due for removal | [Improve](index.html#4-how-software-is-improved) | A replay of the failure and an outcome to compare after the change. |
| A release claim needs review | [Evidence](index.html#5-what-owo-can-show) | A repeatable check, its limits and a way to disprove the claim. |
| A fresh agent needs to take over | [What the next agent inherits](index.html#6-where-to-start) | A decision record and a check it can repeat without your original conversation. |

In the reader, the green **Ask an agent** prompts work with your project. The blue **Story time** sections follow an illustrative dictation app. The [field notes](spec/field-notes.md) record five checks on real software and identify which questions remain open.

## Update the edition

To rebuild the plugin from an edited manuscript, run `python3 almanac-plugin/build.py`, then `python3 almanac-plugin/build.py --check`. To update an installed copy, repeat the install command from the same location. The plugin guide in `almanac-plugin/README.md` covers verification, replacement and removal.
