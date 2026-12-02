// Module 1 — the agent loop
export default {
  id: 'loop',
  title: 'The agent loop',
  estMin: 3,
  nodes: [
    {
      id: 'loop-what',
      type: 'info',
      title: 'What makes an agent an agent',
      body: [
        'A plain LLM call is one-shot: prompt in, text out. An **agent** wraps the model in a loop. It perceives state, decides what to do next, acts through tools, observes the result — and repeats until the task is done or a stop condition hits.',
        'The loop is the whole difference between "chatbot" and "agent".',
      ],
      bullets: [
        '**Perceive** — gather context: files, tool output, the user\'s goal.',
        '**Reason** — the model plans the next step.',
        '**Act** — call a tool: read a file, run a command, search the web.',
        '**Observe** — the tool result goes back into context, and the loop continues.',
        '**Stop** — task complete, max iterations, budget exceeded, human stop, or a guardrail trips.',
      ],
    },
    {
      id: 'loop-viz',
      type: 'viz',
      viz: 'loop',
      title: 'Watch the loop run',
      body: [
        'Step through one full iteration of the agent loop. Each stage lights up as the agent moves through it — and the last stage feeds straight back into the first.',
      ],
      steps: [
        '**Perceive** — the agent gathers state: files, errors, the user\'s goal.',
        '**Reason** — the model decides the next step from what it sees.',
        '**Act** — it calls a tool: read a file, run a command, search.',
        '**Observe** — the tool result goes back into context.',
        '**Loop** — the new observation changes the next decision. Repeat until done, stopped, or a guardrail trips.',
      ],
    },
    {
      id: 'loop-why',
      type: 'info',
      title: 'Why the loop matters',
      body: [
        'Tools turn text into action. Each observation changes the next decision — that feedback is what makes the system autonomous rather than a script.',
        'But loops can also spin: retry the same failing call, chase irrelevant details, burn the entire context window. That is why stop conditions and guardrails are part of the design, not an afterthought. You will see them in module 5.',
      ],
    },
    {
      id: 'loop-choice',
      type: 'choice',
      prompt: 'Your agent has made 30 tool calls without finishing the task. What is the most useful intervention?',
      options: [
        {
          label: 'Raise the max-iteration limit to 100 and let it keep going.',
          good: false,
          feedback: 'More rope is not a fix. Loops usually spin because of an unclear goal or noisy observations, not because they ran out of turns.',
        },
        {
          label: 'Add a max-iteration limit plus a "done" tool with explicit completion criteria.',
          good: true,
          feedback: 'Correct. Termination conditions are structural: a hard cap on iterations and a defined way to declare success (or failure) keep the loop bounded and honest.',
        },
        {
          label: 'Switch to a bigger model.',
          good: false,
          feedback: 'A bigger model reasons better, but a loop with no stop condition still spins — it just spins more expensively.',
        },
        {
          label: 'Rewrite the system prompt in sterner language.',
          good: false,
          feedback: 'Prompt pressure is not a control mechanism. Structural limits (iterations, budget, permissions) are enforced by the harness, not hoped for from the model.',
        },
      ],
    },
  ],
};
