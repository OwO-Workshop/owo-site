# Skills for A Programmer’s Almanac

A skill gives an agent a procedure for a particular job. The [almanac plugin](../reading-guide.md) supplies a single skill, `programmers-almanac:almanac`, with its own chapter references. All the procedures below are optional. Each link points to the revision used in this edition.

## Choose a procedure

| Decision | Procedure | Stop when |
| --- | --- | --- |
| What should a new feature do? | Use **grill-with-docs → to-spec → to-tickets**. Pick up at the first unresolved decision. | A new agent can describe the intended result, the nearest wrong result and a check for each ticket. |
| How should an agent carry out an agreed change? | Use **ticket-runbook** for coordination and **tdd** to implement the behavior. | A reviewer can repeat the failing case and verify the change on the integrated revision. |
| Why did the same problem return? | Use **diagnosing-bugs** on a known failure or **agent-fuzzing** to look for other ways it can happen. | Another agent can reproduce the failure and identify the affected boundary. |
| Which guidance should future agents inherit? | Use **writing-for-agents** to revise the [standing instruction](global-context.md), a skill or a project reference. | A fresh agent finds the relevant rule and applies it to a new case. |

Read the procedure and check the [project brief](adoption-templates.md) before running it. The project determines who may change files, publish tickets, operate software or deploy a release.

## OwO Harness · [0.4.0](https://github.com/OwO-Workshop/owo-harness/blob/a6b85d3fe8560afa46d022cc40ee471846b3b598/.claude-plugin/plugin.json)

[Browse the ten skills](https://github.com/OwO-Workshop/owo-harness/tree/a6b85d3fe8560afa46d022cc40ee471846b3b598/skills) or [download the full source for this edition](https://github.com/OwO-Workshop/owo-harness/archive/a6b85d3fe8560afa46d022cc40ee471846b3b598.zip). Some skills call other tools or depend on OwO services. The [installation guide](https://github.com/OwO-Workshop/owo-harness/blob/a6b85d3fe8560afa46d022cc40ee471846b3b598/INSTALL.md) covers the complete harness. The [core rules](https://github.com/OwO-Workshop/owo-harness/blob/a6b85d3fe8560afa46d022cc40ee471846b3b598/rules/AGENTS.md) show how one team uses shared context.

The [bundled runbook](ticket-runbook.md) is a copy of this revision’s procedure. Its paths, tools and shared rules assume the full OwO Harness. Adapt them to the project before use.

| Task | Skill | When to use it |
| --- | --- | --- |
| Set up | [harness-setup](https://github.com/OwO-Workshop/owo-harness/blob/a6b85d3fe8560afa46d022cc40ee471846b3b598/skills/harness-setup/SKILL.md) | Inspect an OwO Harness installation or plan an update. |
| Build | [ticket-runbook](https://github.com/OwO-Workshop/owo-harness/blob/a6b85d3fe8560afa46d022cc40ee471846b3b598/skills/ticket-runbook/SKILL.md) | Take one ticket from its first failing example through review and verification. |
| Build | [agent-fuzzing](https://github.com/OwO-Workshop/owo-harness/blob/a6b85d3fe8560afa46d022cc40ee471846b3b598/skills/agent-fuzzing/SKILL.md) | Have independent agents exercise unexpected inputs and interruptions in an isolated environment. |
| Operate | [owo](https://github.com/OwO-Workshop/owo-harness/blob/a6b85d3fe8560afa46d022cc40ee471846b3b598/skills/owo/SKILL.md) | Discover available OwO actions and inspect service state through OwO Control. |
| Improve | [clean-slate-audit](https://github.com/OwO-Workshop/owo-harness/blob/a6b85d3fe8560afa46d022cc40ee471846b3b598/skills/clean-slate-audit/SKILL.md) | Review open issues and pull requests, identify blockers, and plan the next actions. |
| Improve | [drive-to-clean-slate](https://github.com/OwO-Workshop/owo-harness/blob/a6b85d3fe8560afa46d022cc40ee471846b3b598/skills/drive-to-clean-slate/SKILL.md) | Coordinate approved work across a backlog in dependency order. |
| Prune | [cleanup-comments](https://github.com/OwO-Workshop/owo-harness/blob/a6b85d3fe8560afa46d022cc40ee471846b3b598/skills/cleanup-comments/SKILL.md) | Review comments and lint exceptions that may have outlived the code they explain. |
| Review | [artifact](https://github.com/OwO-Workshop/owo-harness/blob/a6b85d3fe8560afa46d022cc40ee471846b3b598/skills/artifact/SKILL.md) | Present a plan, evidence, or an audit for someone to inspect. |
| Teach | [explainer-video](https://github.com/OwO-Workshop/owo-harness/blob/a6b85d3fe8560afa46d022cc40ee471846b3b598/skills/explainer-video/SKILL.md) | Turn a worked example into a narrated walkthrough. |
| Maintenance | [wipe-agent-context](https://github.com/OwO-Workshop/owo-harness/blob/a6b85d3fe8560afa46d022cc40ee471846b3b598/skills/wipe-agent-context/SKILL.md) | Back up and delete old agent context. This is a destructive maintenance task requiring explicit approval. Leave it out of routine project setup. |

## Other skill collections

These selections use the versions recorded in the [OwO Harness skill manifest](https://github.com/OwO-Workshop/owo-harness/blob/a6b85d3fe8560afa46d022cc40ee471846b3b598/.claude-plugin/marketplace.json).

### Matt Pocock’s skills · [1.3.2](https://github.com/mattpocock/skills/blob/58af1d77d729302e277e034758973e42561a63f8/.claude-plugin/plugin.json)

| Task | Skill | When to use it |
| --- | --- | --- |
| Build | [grill-with-docs](https://github.com/mattpocock/skills/blob/58af1d77d729302e277e034758973e42561a63f8/skills/engineering/grill-with-docs/SKILL.md) | Question a requirement against the project documents and record the decisions. |
| Build | [to-spec](https://github.com/mattpocock/skills/blob/58af1d77d729302e277e034758973e42561a63f8/skills/engineering/to-spec/SKILL.md) | Turn the decisions from the conversation into a written specification with examples and checks. |
| Build | [wayfinder](https://github.com/mattpocock/skills/blob/58af1d77d729302e277e034758973e42561a63f8/skills/engineering/wayfinder/SKILL.md) | Map a large project into decisions that can be settled one at a time. |
| Build | [to-tickets](https://github.com/mattpocock/skills/blob/58af1d77d729302e277e034758973e42561a63f8/skills/engineering/to-tickets/SKILL.md) | Split the spec into verifiable tickets with dependencies. This procedure can publish them to a configured tracker. |
| Agent instructions | [writing-for-agents](https://github.com/mattpocock/skills/blob/58af1d77d729302e277e034758973e42561a63f8/skills/productivity/writing-for-agents/SKILL.md) | Write a skill, standing instruction, or reference that an agent can follow and verify. |
| Build | [tdd](https://github.com/mattpocock/skills/blob/58af1d77d729302e277e034758973e42561a63f8/skills/engineering/tdd/SKILL.md) | Develop one behavior at a time using a failing test, an implementation, and a refactor. |
| Structure | [improve-codebase-architecture](https://github.com/mattpocock/skills/blob/58af1d77d729302e277e034758973e42561a63f8/skills/engineering/improve-codebase-architecture/SKILL.md) | Find boundaries where callers know too much about the implementation. |
| Improve | [diagnosing-bugs](https://github.com/mattpocock/skills/blob/58af1d77d729302e277e034758973e42561a63f8/skills/engineering/diagnosing-bugs/SKILL.md) | Reproduce a failure and test possible causes before committing to a fix. |

### Dietrich Gebert’s Ponytail skills · [5.3.3](https://github.com/DietrichGebert/ponytail/blob/ebd8654c2c627f721eb8f9c0d1bd4090a29f9e10/.claude-plugin/plugin.json)

| Task | Skill | When to use it |
| --- | --- | --- |
| Review | [ponytail-review](https://github.com/DietrichGebert/ponytail/blob/ebd8654c2c627f721eb8f9c0d1bd4090a29f9e10/skills/ponytail-review/SKILL.md) | Inspect a change and the surrounding code for failures and unnecessary complexity. |
| Prune | [ponytail-audit](https://github.com/DietrichGebert/ponytail/blob/ebd8654c2c627f721eb8f9c0d1bd4090a29f9e10/skills/ponytail-audit/SKILL.md) | Look across the repository for problems and simplifications worth acting on. |

## When the skill is unavailable

Use the [reading guide](../reading-guide.md) to find the relevant pattern. State the goal, test one example, and leave the evidence for the next agent. If the task requires a tool or permission you lack, name the missing capability and stop before that action.
