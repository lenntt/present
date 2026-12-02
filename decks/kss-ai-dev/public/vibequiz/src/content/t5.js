// Track 2, module 5 — capstone: pick the control level per task
export default {
  id: 'spectrum-capstone',
  title: 'Capstone: match control to blast radius',
  estMin: 6,
  nodes: [
    {
      id: 'spectrum-sim',
      type: 'spectrum',
      intro: 'For each task, choose the control level you would actually use. Scores reward matching control to risk — not always max, not always min.',
      levels: ['Vibe it', 'Prompt + skim', 'Plan first', 'Gated pipeline', 'Full human review'],
      tasks: [
        {
          id: 'typo',
          label: 'Fix a typo in the README',
          scenario: 'A one-character typo in a README on a feature branch. No code, no dependents.',
          best: 0,
          feedback: 'Blast radius is zero and the change is trivially reversible — vibe it. Spending a plan on a typo is its own kind of waste.',
        },
        {
          id: 'dep-bump',
          label: 'Bump a dependency, CI is green',
          scenario: 'A minor dependency bump. CI passes, the diff is a version number, rollback is one commit.',
          best: 1,
          feedback: 'Prompt + skim is right: look at the diff and the CI result, then merge. A full pipeline would be overkill for a one-line, reversible change.',
        },
        {
          id: 'greenfield',
          label: 'New service that real users will depend on',
          scenario: 'A greenfield service that will carry real traffic. Nobody has built it before; the design decisions here are expensive to reverse.',
          best: 2,
          feedback: 'Plan first: align on the design in a reviewable plan before code. Once it has users, changes move up the spectrum — gated pipeline, per-issue review.',
        },
        {
          id: 'refactor',
          label: 'Refactor a core module used by three teams',
          scenario: 'A core module with three dependent teams. Behavior must not change; the diff will be large no matter how you slice it.',
          best: 3,
          feedback: 'Gated pipeline: grill the approach, plan it, split it into small per-issue diffs that each team can review. Big-bang refactors of shared code are where agents cause the most damage.',
        },
        {
          id: 'hotfix',
          label: 'Production outage — hotfix to main',
          scenario: 'Production is down. A hotfix is needed now; every minute costs money.',
          best: 4,
          feedback: 'Full human review, fast: the smallest possible diff, read line by line by a human, pushed through an approved path. Under pressure, control matters most — but shrink the diff so review stays possible.',
        },
      ],
      explain: 'The pattern: control level tracks blast radius and reversibility. Typos and green CI get a skim; shared modules get a gated pipeline; prod and money get a human reading every line.',
    },
  ],
};
