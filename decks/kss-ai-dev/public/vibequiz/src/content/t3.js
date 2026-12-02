// Track 2, module 3 — staying in control with tools
export default {
  id: 'tools-control',
  title: 'Staying in control with tools',
  estMin: 6,
  nodes: [
    {
      id: 'control-viz',
      type: 'viz',
      viz: 'gate',
      title: 'Every tool call passes a gate',
      body: [
        'Permissions are per-tool and per-scope, enforced by the harness — not by the model\'s goodwill. Step through a call that needs approval.',
      ],
      steps: [
        'The agent decides to call a tool.',
        'The harness intercepts before execution and checks the permission matrix.',
        '`read_file` in the repo: **allow** — the call runs.',
        '`git push` to main: **ask** — the gate closes and a human approves.',
        '`rm -rf` or prod deploy: **deny** or sandboxed — the call never happens; the agent gets an error and must escalate through the pipeline.',
      ],
    },
    {
      id: 'control-matrix',
      type: 'info',
      title: 'A permission matrix you can actually review',
      body: [
        'The control surface of an agent is its **permission matrix** — a small, auditable list of what each tool may do, per scope:',
      ],
      bullets: [
        '`read_file`, `search`, `glob` in the workspace → **allow** (cheap, reversible).',
        'Writes to repo files, running tests → **allow** or **ask**, depending on trust.',
        '`git push`, deploy, anything in prod → **ask** (human gate, logged).',
        '`rm -rf`, network access outside the sandbox, secrets access → **deny** at the harness level.',
        'Plus: max iterations, token budget, timeouts — the leash on the loop itself.',
      ],
    },
    {
      id: 'control-quiz',
      type: 'quiz',
      question: 'Which permission setting is right for `git push` to main?',
      options: [
        {
          label: 'allow — the agent should move fast.',
          correct: false,
          feedback: 'A push to main is hard to undo and affects everyone. Speed is not a permission.',
        },
        {
          label: 'ask — a human approves each push, and the decision is logged.',
          correct: true,
          feedback: 'Correct. Irreversible, shared-impact actions get a human gate. The agent proposes; the human disposes.',
        },
        {
          label: 'deny — pushes should never happen.',
          correct: false,
          feedback: 'Too blunt: releases need pushes. Route them through the gated pipeline instead of banning the tool.',
        },
        {
          label: 'allow, but only if the commit message looks polite.',
          correct: false,
          feedback: 'The model\'s output format is not a security control. Permissions are binary and enforced outside the model.',
        },
      ],
    },
    {
      id: 'control-choice',
      type: 'choice',
      prompt: 'The agent produced a diff you only partly understand, and tests are green. What is the controlling move?',
      options: [
        {
          label: 'Read the diff line by line; ask about anything unclear before approving.',
          good: true,
          feedback: 'Correct. Green tests prove the code does something — not that it does the right thing. Review is how you stay in control; "tests pass" is not a review.',
        },
        {
          label: 'Approve it — the tests are green.',
          good: false,
          feedback: 'Tests encode yesterday\'s understanding. They cannot catch a wrong assumption, a security hole in an untested path, or drift from the plan.',
        },
        {
          label: 'Revert everything and start over.',
          good: false,
          feedback: 'Disproportionate. The diff may be 90% right; review lets you keep the good parts instead of discarding the work.',
        },
        {
          label: 'Ask the agent to explain the diff, then approve.',
          good: false,
          feedback: 'The agent explaining its own code is not independent review — it will rationalize whatever it did. Read the diff yourself.',
        },
      ],
    },
  ],
};
