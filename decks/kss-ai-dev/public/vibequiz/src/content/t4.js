// Track 2, module 4 — vibe coding with little control
export default {
  id: 'vibe',
  title: 'Vibe coding: low control, know the risks',
  estMin: 5,
  nodes: [
    {
      id: 'vibe-spectrum',
      type: 'viz',
      viz: 'spectrum',
      title: 'Control is a dial, not a switch',
      body: [
        'Step along the spectrum from "vibe it" to "full human review". Every task sits somewhere on it — the skill is placing it deliberately, by blast radius, not by habit.',
      ],
      data: {
        levels: ['Vibe it', 'Prompt + skim', 'Plan first', 'Gated pipeline', 'Full human review'],
      },
      steps: [
        '**Vibe it** — prompt, accept, move on. Fine for throwaway scripts and prototypes where nobody depends on the output.',
        '**Prompt + skim** — you read the result but do not plan first. OK for small, reversible changes with tests.',
        '**Plan first** — produce the plan artifact, align on the what, review the plan itself, then execute. The default for anything that matters.',
        '**Gated pipeline** — `/grill-me` → plan → `/to-issues` → per-issue review, permissions on dangerous tools. For multi-step or shared code.',
        '**Full human review** — prod hotfixes, security-sensitive changes, anything irreversible. Every diff read line by line by a human.',
      ],
    },
    {
      id: 'vibe-risks',
      type: 'info',
      title: 'What vibe coding costs you',
      body: [
        'Vibe coding (prompt and accept, little review) is great for **low-stakes, reversible** work: throwaway scripts, prototypes, local tooling. The risks appear when stakes rise:',
      ],
      bullets: [
        '**Review debt** — unread code accumulates; nobody, including you, knows what the codebase does anymore.',
        '**Drift** — each accepted change quietly moves the design away from the plan (there may be no plan).',
        '**Security and correctness holes** — agents rationalize; untested paths and injected patterns go unnoticed.',
        'The fix is not "never vibe" — it is **raising the control level as the blast radius grows**: tests, permissions, plan-first, per-issue review.',
      ],
    },
    {
      id: 'vibe-quiz',
      type: 'quiz',
      question: 'Which task is genuinely OK to vibe-code (prompt and accept, no plan)?',
      options: [
        {
          label: 'A throwaway script to munge a CSV into JSON, run once locally.',
          correct: true,
          feedback: 'Correct. Low stakes, reversible, no dependents — the output is checked by eye or thrown away. This is where vibe coding shines.',
        },
        {
          label: 'A change to the authentication flow of a production app.',
          correct: false,
          feedback: 'Never. Auth changes are security-sensitive and hard to reverse in practice. Full review, tests, plan first.',
        },
        {
          label: 'Deleting a table in the production database.',
          correct: false,
          feedback: 'Irreversible and high blast radius. This belongs behind a deny/ask guardrail, not behind a vibe.',
        },
        {
          label: 'A payment flow change.',
          correct: false,
          feedback: 'Money-moving code is the highest-stakes category there is. Plan, gate, review every line.',
        },
      ],
    },
  ],
};
