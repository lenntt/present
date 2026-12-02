// Track 2, module 1 — alignment first: plan before code
export default {
  id: 'align',
  title: 'Alignment: agree on the what before the how',
  estMin: 5,
  nodes: [
    {
      id: 'align-why',
      type: 'info',
      title: 'Agents are fast at executing — including the wrong thing',
      body: [
        'An agent will happily write 500 lines of code against a misunderstood requirement. Speed without **alignment** is just faster waste. Alignment means a shared, explicit understanding of the goal, the constraints, and what "done" looks like — agreed **before** code is written.',
        'The cheapest place to fix a wrong assumption is in a plan. The most expensive is in a deployed diff.',
      ],
      bullets: [
        '**The plan** is the artifact of alignment: a structured, reviewable document — goals, approach, steps, risks, open questions. (In Vibe, `/plan` is the command that produces one.)',
        'You review and correct the plan — a document — not a codebase.',
        'Only an aligned plan goes to execution.',
      ],
    },
    {
      id: 'align-quiz',
      type: 'quiz',
      question: 'When is a wrong assumption about the task cheapest to fix?',
      options: [
        {
          label: 'While reviewing the plan, before any code exists.',
          correct: true,
          feedback: 'Correct. A wrong line in a plan costs one edit. The same wrong assumption after implementation costs a rewrite — and after deploy, an incident.',
        },
        {
          label: 'After the agent has written the code, during review.',
          correct: false,
          feedback: 'By then the wrong assumption has propagated through the whole implementation. Reviewing code is orders of magnitude more expensive than reviewing a plan.',
        },
        {
          label: 'After it reaches production.',
          correct: false,
          feedback: 'That is not a fix, that is an outage. Alignment exists to make this impossible.',
        },
        {
          label: 'In the retrospective.',
          correct: false,
          feedback: 'Postmortems document the mistake; they do not prevent it. Fix assumptions upstream.',
        },
      ],
    },
    {
      id: 'align-grill',
      type: 'info',
      title: 'Grill the plan before you trust it',
      body: [
        'A plan is a claim about the future — so stress-test it. **`/grill-me`** interviews you relentlessly about the plan: every branch of the design tree, every hidden assumption, resolved one by one until there is shared understanding.',
        'Typical finds: an undefined term ("just refactor it"), a missing dependency, an unstated constraint ("must not break the public API"), a success criterion nobody wrote down.',
        'Ten minutes of grilling routinely saves hours of rework. Alignment is not a meeting — it is a loop: propose, grill, revise, repeat.',
      ],
    },
    {
      id: 'align-choice',
      type: 'choice',
      prompt: 'You are reviewing the plan and spot one wrong assumption about the external API. What now?',
      options: [
        {
          label: 'Fix it in the plan, then re-review the changed section.',
          good: true,
          feedback: 'Right. The plan is the alignment artifact — correct it there, cheaply, and only then let execution start. This is the whole point of plan-first.',
        },
        {
          label: 'Let the agent discover it while coding.',
          good: false,
          feedback: 'It will not "discover" it — it will build confidently on the wrong assumption and hand you a large, coherent, wrong implementation.',
        },
        {
          label: 'Start coding now and fix the assumption later.',
          good: false,
          feedback: '"Later" means after the assumption has spread through the code. Alignment first, execution second — not the reverse.',
        },
        {
          label: 'Ask the agent to figure out the API itself.',
          good: false,
          feedback: 'The agent can look things up, but it cannot know which of its findings you consider a constraint. Ambiguity is resolved by the human, in the plan.',
        },
      ],
    },
  ],
};
