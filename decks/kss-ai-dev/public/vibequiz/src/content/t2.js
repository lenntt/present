// Track 2, module 2 — the control pipeline: grill -> plan -> issues -> execute
export default {
  id: 'pipeline',
  title: 'The control pipeline',
  estMin: 5,
  nodes: [
    {
      id: 'pipeline-viz',
      type: 'viz',
      viz: 'pipeline',
      title: 'grill → plan → issues → execute',
      body: [
        'Step through the pipeline. Each stage ends at a gate where a human reviews before the next stage starts. That is what "staying in control" concretely means.',
      ],
      data: { chips: ['/grill-me', 'plan', '/to-issues', 'execute'] },
      steps: [
        '**`/grill-me`** — interview the idea relentlessly. Resolve ambiguity, hidden assumptions, and open questions until there is shared understanding. Output: an aligned, unambiguous goal.',
        '**plan** — the artifact: a structured, reviewable plan (approach, steps, risks, definition of done). You review and approve the plan itself — not code. Output: an approved plan.',
        '**`/to-issues`** — break the plan into small, independent, reviewable issues (tracer bullets: vertical slices, each independently testable). Output: a backlog of small issues.',
        '**Execution** — the agent works through the issues one at a time. Each issue ends in a small, reviewable diff — not a 2,000-line surprise.',
        '**Review per issue** — you approve each slice. Control is not "trust the agent"; it is "small steps, each one checked".',
      ],
    },
    {
      id: 'pipeline-why',
      type: 'info',
      title: 'Why small issues beat one big task',
      body: [
        'A single big task produces a single big diff — unreviewable, hard to revert, and any mistake inside it ships. Small issues are the unit of control: each is reviewable in minutes, revertable in one click, and can even run in parallel.',
        'The pipeline keeps alignment intact end-to-end: the goal was grilled, the plan was approved, the issues trace back to that plan, and every executed slice was reviewed against it.',
      ],
    },
    {
      id: 'pipeline-choice',
      type: 'choice',
      prompt: 'The plan has 12 steps. Why turn it into 12 small issues instead of handing the whole plan to the agent as one task?',
      options: [
        {
          label: 'Because small diffs are reviewable and individually revertable — one big diff is none of those.',
          good: true,
          feedback: 'Exactly. Review cost scales superlinearly with diff size. Twelve small reviews are cheap; one giant review is usually skipped — and that is where bugs and drift enter.',
        },
        {
          label: 'Because the agent cannot handle tasks larger than one issue.',
          good: false,
          feedback: 'Agents handle large tasks fine — that is not the limit. The limit is the human\'s ability to review what came back.',
        },
        {
          label: 'So the issues can be assigned to different teammates.',
          good: false,
          feedback: 'Parallelization is a bonus, not the reason. The reason is control: each slice gets reviewed before the next begins.',
        },
        {
          label: 'It makes the agent run faster.',
          good: false,
          feedback: 'It can (parallel execution), but speed is not the point. The point is that every change stays small enough to understand and approve.',
        },
      ],
    },
  ],
};
