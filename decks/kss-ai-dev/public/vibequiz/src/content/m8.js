// Module 8 — recap (scores injected by the engine at render time)
export default {
  id: 'recap',
  title: 'Recap & score',
  estMin: 1,
  nodes: [
    {
      id: 'recap-node',
      type: 'recap',
      title: 'Session complete',
      concepts: [
        'The agent loop: perceive, reason, act, observe — with real stop conditions.',
        'Tools are typed contracts; descriptions drive selection; keep outputs small.',
        'Context is a budget: retrieve on demand, compact old turns, summarize logs.',
        'Skills load expertise on demand — progressive disclosure beats stuffing the prompt.',
        'Guardrails are enforced outside the model: permissions, sandboxing, approvals, hooks.',
        'Verify with executed checks; measure with evals in CI, not anecdotes.',
      ],
      nextTopics: [
        'MCP — the Model Context Protocol, standardized tool servers',
        'Multi-agent orchestration: planner/worker patterns and handoffs',
        'Observability: tracing every LLM call as spans',
        'Cost and latency budgeting across models and tools',
        'Streaming and partial results for long-running tasks',
        'Eval frameworks and rubric design',
      ],
    },
  ],
};
