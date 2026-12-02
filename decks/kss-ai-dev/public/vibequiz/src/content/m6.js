// Module 6 — verification and evals
export default {
  id: 'verify',
  title: 'Verification & evals',
  estMin: 4,
  nodes: [
    {
      id: 'verify-what',
      type: 'info',
      title: 'Prove it worked',
      body: [
        'An agent\'s claim is not evidence. **Verification** means closing the loop with reality: run the tests, run the code, diff the output against the acceptance criteria — and feed failures back into context so the agent can iterate.',
        'This is the same red-green loop you know from TDD, driven by the agent itself.',
      ],
    },
    {
      id: 'verify-evals',
      type: 'info',
      title: 'Evals: tests for agents',
      body: [
        'An **eval** is a fixed set of tasks with scripted, automatic checks — tests, expected outputs, rubrics — run against the agent. You track the pass rate over time.',
        '"It worked once when I watched" is an anecdote. An eval suite is what tells you that changing the prompt, a tool, or the model did not break the other 40 tasks. Run evals in CI on every agent change.',
      ],
    },
    {
      id: 'verify-quiz',
      type: 'quiz',
      question: 'A teammate says: "The agent fixed the bug — I saw it work." What does a real eval add?',
      options: [
        {
          label: 'Nothing — seeing it work once is sufficient.',
          correct: false,
          feedback: 'One observation cannot detect regressions. The next prompt change may silently break it again.',
        },
        {
          label: 'A repeatable suite of tasks with pass/fail checks, so every change to prompts, tools, or model is measured against the same bar.',
          correct: true,
          feedback: 'Correct. Evals turn "trust me" into a number that moves when something regresses — and they run in CI, not in someone\'s memory.',
        },
        {
          label: 'A bigger demo for the team.',
          correct: false,
          feedback: 'A demo is theater, not measurement. Impressive output can still be wrong on edge cases.',
        },
        {
          label: 'A satisfaction survey from users.',
          correct: false,
          feedback: 'Useful signal, but subjective and slow. Evals are automated and deterministic; surveys complement them.',
        },
      ],
    },
  ],
};
