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


# Agentic engineering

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

- **context**: history, AGENTS.md
  - all the model sees, re-sent every call
  - e.g. AGENTS.md: "use pnpm, not npm"
- **tools**: read, edit, run
  - the model asks, the harness executes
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
- **skills**: /plan, /grill-me
  - reusable instructions, loaded on demand
  - e.g. `/grill-me` → interview first

<!-- fx: generate an image of the responsibilities of the harness and that the LLM is stateless -->


## Skills explained

Skill: a reusable set of instructions, to support or automate your workflow

```
grill-me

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


## Let's burn some tokens! {#workshop}

- Get a free Mistral account (or student subscription https://admin.mistral.ai/subscription/upgrade/student)
- Download Vibe CLI https://docs.mistral.ai/vibe/code/cli
- In a new directory (= your project): start `vibe`, model 'Mistral Large 4'
- `/plan I want an app to interactively learn agentic software engineering in 30 minutes: tools, context (management), skills, guardrails`
  - or `/grill-me` (Matt Pocock's skill, needs npm: https://www.skills.sh/mattpocock/skills/grill-me)
  - once coding: auto-approve (danger) mode, shift+tab

<!-- fx: highlight '/grill-me', explain what it does and that '/' is for calling skills and built-in commands -->

<!-- fx: animation could be something funny recursive, inception like -->


::: countdown
:::

## Tips / Tricks {#tips}

- automate your workflows by making a skill

::: countdown
:::

