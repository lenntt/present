---
title: Software Development with AI
subtitle: KSS · Dec 2026
author: Lennart Tange
affiliation:
  - Software Factory Engineering
  - Fontys University of Applied Sciences
  - Venlo, The Netherlands
lang: en
mode: light
ends: 10:30 Europe/Amsterdam    # session end, local time — drives the countdown
---

![LGTM (Looks Good to Me) — Claude Opus 5.5 music video](https://www.youtube.com/watch?v=3TNpOD6bov8){.full}

# Where are we at?

## AI in software development {#history}

![Tweet by Kent Beck, 2023](./img/kentbeck.png)

::: timeline
- **2021** GitHub Copilot (preview)
  - _a better auto-complete_
- **2022** ChatGPT
- **2025** Agentic coding tools
  - e.g. Claude Code, _"vibe coding"_
- **2026** Autonomous agents, loops
- **2027+** ???
:::


## Engineers rely on AI {#ai-use}

![Percentage of respondents who use AI at work](img/dora-2025-ai-use.png "Source: DORA, State of AI-assisted Software Development (Sept 2025) via https://services.google.com/fh/files/misc/2025_state_of_ai_assisted_software_development.pdf")
![Reliance on AI by task](img/dora-2025-reliance.png)


## Faster, at making unstable software? {#ai-impact}

![Estimated effect of AI adoption on key outcomes](img/dora-2025-ai-impact.png "Source: DORA, State of AI-assisted Software Development (Sept 2025), via https://services.google.com/fh/files/misc/2025_state_of_ai_assisted_software_development.pdf")

<!-- fx: dont do overlays on this picture -->

## Where am I at?

- Digital Twin of a greenhouse in 3D
  - Without AI: ?
  - With AI (Claude Code, Opus 5.5): ==2 hours==

![3D digital twin of a greenhouse](img/3dgreenhouse.png)

. . .

- Ezra (9) creating his own computer games

![A 3D game Ezra made](img/ezra.jpg)


# Anatomy of agents

## Setting of this session

*The "good" ==FAAFO==* (Vibe Coding, Gene Kim & Steve Yegge, 2025):

- **F**aster
- **A**mbitious
- **A**utonomously
- **F**un
- **O**ptions

Goal: Give you a basic setup.

Hopefully this will encourage you to _create_ and we'll have interesting follow-ups on:
- Different workflows, Do's / Dont's
- Cool stuff you/we've created
- ... What to feed our students


## Agents explained

Agent = Model (LLM) + Harness

- **context**: system prompt, AGENTS.md, chat
  - all the model sees, re-sent every call
  - e.g. AGENTS.md: "use pnpm, not npm"
- **tools**: read, edit, run, + MCP
  - the model asks, the harness executes
  - plug in more via MCP: GitHub, a browser
  - e.g. `npm test` → output goes back in
- **loop**: act → observe → repeat
  - keeps going until the task is done
  - e.g. test fails → read error → fix
- **memory**: sessions, compaction
  - outlives a single context window
  - e.g. long chat → summary → continue
- **guardrails**: permissions, hooks
  - what it may do without asking
  - e.g. asks before `git push`
- **skills**: /grill-me, /tdd
  - reusable instructions, loaded on demand
  - e.g. `/grill-me` → interview first

<!-- fx: generate an image of the responsibilities of the harness and that the LLM is stateless -->


## Zoom out: a CLI agent {#agent-stack}

Claude Code, Vibe = you + interface + agent, on your machine

- **you**: prompt, @files, screenshots, esc
  - you are in the loop: steer, interrupt, approve
  - e.g. `@src/api.ts` pulls a file into context
- **interface**: the terminal UI
  - streams thinking, diffs and permission prompts
  - approval modes: ask → accept edits → auto (shift+tab)
  - e.g. `vibe -p "fix the lint errors"`: no UI, for CI
- **agent**: the harness + LLM from the last slide
  - context, tools, loop, memory, guardrails, skills
  - e.g. a todo list keeps a long task on track
- **model**: thinks, then acts
  - "reasoning" is no extra layer: it's thinking tokens
  - swappable: Opus ↔ Haiku, Mistral Large ↔ Medium
  - e.g. `/thinking high`: slower, pricier, fewer wrong turns
- **subagents**: an agent as a tool
  - a second loop, fresh context, only a summary comes back
  - e.g. "explore the codebase" → 3 parallel searches → 1 answer
- **environment**: your machine
  - files, shell, git, tests: what the loop observes
  - e.g. no tests → it can't see that it broke something

<!-- fx: zoom out from the harness diagram of the previous slide; layers draw around it one per click; subagents clone the harness; the act/observe loop with the machine becomes visible; reasoning is not a layer -->


## Skills explained

Skill: a reusable set of instructions, to support or automate your workflow

```
Interview me relentlessly about every aspect of this plan until
we reach a shared understanding. Walk down each branch of the design
tree resolving dependencies between decisions one by one.

If a question can be answered by exploring the codebase, explore
the codebase instead.

For each question, provide your recommended answer.
```
usage `/grill-me i want to build feature x`

## Claude vs Mistral

Starting is better than not starting at all.

- Claude (by Anthropic) models (e.g. Opus) - smarter.
- Mistral - European, good enough for many things, and cheaper (70EUR/year for students/teachers).
- Alternatives are:
  - Other techbros (GPT, Gemini, ..) → 'Murica
  - Open-weight models to run yourself (Qwen, Kimi, DeepSeek, ..) → Fontys laptops/not every student can run them
  - Surf AI / FICT → not suitable (for at least another 6 months)

# Lets burn some tokens!

## Lets burn some tokens! {#workshop}

- Download Vibe CLI https://docs.mistral.ai/vibe/code/cli
  - or the desktop app (warning: I can't support you)
- Sign in with a free Mistral account
  - or student subscription https://admin.mistral.ai/subscription/upgrade/student
- In a new directory (= your project): start `vibe`
  - ensure model+effort: 'Mistral Large 4 - high'
- `/plan I want an app to interactively learn agentic software engineering in 30 minutes: tools, context (management), skills, guardrails`
  - or `/grill-me` (Matt Pocock's skill, needs npm: https://www.skills.sh/mattpocock/skills/grill-me)
  - tip: once coding - auto-approve mode with shift+tab
  - tip: something you don't like? ask vibe to fix it

<!-- fx: highlight '/grill-me', explain what it does and that '/' is for calling skills and built-in commands -->

<!-- fx: animation could be something funny recursive, inception like -->


::: countdown
:::

## Example output {#example}

Can't run it yourself? Try mine: [agentic-101](vibequiz/index.html)

::: columns
**I decided**

- **tech**: browser, locally (no accounts)
- **scope**: 30 min, linear, with a quiz
- **review**: 1 bug, removed content
- **iterate**: + a track on workflows (incl `/grill-me`), adding visuals

---

**The agent filled in**

- **code**: ~2000 lines
- **questions**: 14 modules + feedback
- **extras**: animations, timer, score
- **tests**: plays path to the end
:::

Do you ==care==? In this 'vibe-coding' session:
- I could have ==taken more control== of:
  - the content - maybe I should have?
  - the technical design and code - considering the requirements, I decided I didn't need to.


::: notes
Made with Vibe + Mistral Large 4, from the prompt on the previous slide.
Me: runs in the browser, no build or dependencies; progress in localStorage, no backend or accounts.
30 minutes on tools, context, skills, guardrails; learn by choosing, with feedback and a score.
Iteration: a second 30-min track on workflows: /grill-me → plan → /to-issues → execute.
Review: corrected "the plan is an artifact, not a command in the pipeline"; reported a bug I hit by playing it.
Agent: engine + UI, the exact questions, answers and feedback, extra topics (verification & evals, two capstones),
animated agent loop and context-window bar, 30:00 timer, keyboard shortcuts, smoke tests.
:::

::: aside
Made with Vibe + Mistral Large 4 from the workshop prompt. **I decided**: it runs in the browser with no build or
dependencies, and keeps progress in localStorage (no backend, no accounts); 30 minutes on tools, context, skills and
guardrails, learning by choosing, with feedback and a score. After the first version: a second 30-minute track on
workflows (`/grill-me` → plan → `/to-issues` → execute), a correction ("the plan is an artifact, not a step") and a bug
report from playing it. **The agent filled in**: the engine and UI, the exact questions, answers and feedback, extra topics
(verification & evals, two capstones), an animated agent loop and context-window bar, the 30:00 timer, keyboard
shortcuts, and a smoke test that plays both tracks to the end.
:::

<!-- fx: two columns build up one by one; the human column is short and decisive, the agent column is long: the agent did the typing, you did the deciding -->

## Finally {#tips}

Creating software is easy now!

So keep doing so, the field is evolving at lightning speed.

Different types of work, requires different levels of control (quality)
  - Sometimes auto-approving makes sense, sometimes you review every command and every line of code
(for students: ALEs!)

Tips:
  - alignment: make issues smaller and give specific examples
  - experiment: make it easy to undo (use git)
  - use skills
    - `/grill-me` to specify, challenge broad ideas, `/research` etc.
    - make your own!
  - add intentions and constraints to the context, for pojects with a longer lifecycle:
    - issues, decision records (ADRs) and agent instructions (AGENTS.md).
  - close sessions to avoid working with full context windows (> more €€, less precise).



::: countdown
:::

