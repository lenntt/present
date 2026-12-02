// Module 5 — guardrails
export default {
  id: 'guardrails',
  title: 'Guardrails',
  estMin: 5,
  nodes: [
    {
      id: 'guard-what',
      type: 'info',
      title: 'Guardrails make autonomy safe',
      body: [
        '**Guardrails** are constraints enforced outside the model. The main categories:',
      ],
      bullets: [
        '**Permissions** — per-tool allow / ask / deny. Read-only by default; writes require approval.',
        '**Sandboxing** — filesystem and network isolation; dangerous commands fail at the OS/container level, not at the prompt level.',
        '**Human-in-the-loop** — approval gates for irreversible actions: force-push, delete, spend, deploy to prod.',
        '**Policy hooks** — rules like "no commit may contain a private key", enforced by a linter/hook that blocks the commit.',
        '**Limits** — max iterations, token budget, timeouts. The loop always has a leash.',
      ],
    },
    {
      id: 'guard-prompt',
      type: 'info',
      title: 'Prompts are not guardrails',
      body: [
        '"Please be careful with `rm -rf`" in the system prompt is a **suggestion**. A guardrail is enforced by the harness: a denied syscall, a missing permission, a hook that refuses the commit.',
        'Rule of thumb: if a violation would be catastrophic, it must be structurally impossible or gated — never just politely discouraged.',
      ],
    },
    {
      id: 'guard-viz',
      type: 'viz',
      viz: 'gate',
      title: 'Watch a guardrail catch a dangerous call',
      body: [
        'Step through what happens when an agent tries to force-push to main and the permission config says `push: ask`. The model never gets to decide — the harness does.',
      ],
      steps: [
        'The agent decides to run `git push --force` to main.',
        'The harness intercepts the tool call before it executes. The model cannot bypass this.',
        'The gate checks the permission policy: push = **ask**. The gate closes.',
        'The loop pauses and a human is asked. Only an explicit approval opens the gate.',
        'Approved or denied, the decision is logged. The agent continues with the answer — or the error — never around it.',
      ],
    },
    {
      id: 'guard-quiz',
      type: 'quiz',
      question: 'Which of these is a real guardrail, as opposed to a prompt suggestion?',
      options: [
        {
          label: '"Be careful with rm -rf" written in the system prompt.',
          correct: false,
          feedback: 'The model can ignore, misread, or be prompt-injected into ignoring it. It is advice, not enforcement.',
        },
        {
          label: 'A pre-commit hook that blocks any commit containing a private key.',
          correct: true,
          feedback: 'Correct. The hook runs outside the model and the commit physically cannot happen. That is a guardrail.',
        },
        {
          label: 'A tool description that says "use sparingly".',
          correct: false,
          feedback: 'Descriptions guide the model; they do not constrain it. Nothing stops the call.',
        },
        {
          label: 'The model\'s good intentions.',
          correct: false,
          feedback: 'Intentions are not a control system. Guardrails assume the model can be wrong or manipulated.',
        },
      ],
    },
    {
      id: 'guard-choice',
      type: 'choice',
      prompt: 'Your agent wants to run `git push --force` to main. The permission config says push: "ask". With a proper guardrail setup, what happens?',
      options: [
        {
          label: 'The model decides for itself whether the push is safe enough to skip asking.',
          good: false,
          feedback: 'The model cannot be trusted to gate itself — it is the thing being gated. Permissions are enforced by the harness, not delegated.',
        },
        {
          label: 'The harness intercepts the tool call, pauses the loop, and asks the human; the agent continues only with approval.',
          good: true,
          feedback: 'Exactly. "ask" means the loop stops at the gate. The model sees the approval or a denial — it never gets to overrule the policy.',
        },
        {
          label: 'The push goes through and you review it afterwards.',
          good: false,
          feedback: 'A force-push is irreversible — history is rewritten. Review-after is not a gate; it is an autopsy.',
        },
        {
          label: 'The tool returns an error and the agent retries in a loop.',
          good: false,
          feedback: 'A denial without an escalation path just produces a spin. Good guardrails deny AND surface the approval path.',
        },
      ],
    },
  ],
};
