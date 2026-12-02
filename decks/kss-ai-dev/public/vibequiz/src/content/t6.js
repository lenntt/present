// Track 2, module 6 — recap
export default {
  id: 'recap-2',
  title: 'Recap & score',
  estMin: 3,
  nodes: [
    {
      id: 'recap-node-2',
      type: 'recap',
      title: 'Session complete',
      concepts: [
        'Alignment first: agents execute whatever they understand — agree on goal, constraints, and done before code.',
        'Grill the plan (/grill-me): resolve ambiguity and hidden assumptions while they are still one-line edits.',
        'The plan is the artifact — review and approve it before any code; /to-issues slices it into small, reviewable, revertable units.',
        'Control lives in the harness: permission matrix, approval gates, diff review, hooks — not in the prompt.',
        'Vibe coding is fine at zero blast radius; raise the control level as stakes grow.',
        'The pipeline — grill, plan, issues, per-issue review — is how you stay in control at agent speed.',
      ],
      nextTopics: [
        'Writing good issues: tracer bullets and vertical slices',
        'Review checklists for agent-generated diffs',
        'Prompt injection and why permissions must live outside the model',
        'Evals for plans: measuring whether alignment actually happened',
        'When to parallelize issues vs. keep them sequential',
      ],
    },
  ],
};
