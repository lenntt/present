// Module 2 — tools and function calling
export default {
  id: 'tools',
  title: 'Tools & function calling',
  estMin: 4,
  nodes: [
    {
      id: 'tools-what',
      type: 'info',
      title: 'Tools are the agent\'s hands',
      body: [
        'A **tool** is a typed function the model can invoke: name, description, and a JSON schema for its parameters. The schema is the contract between the model and the outside world.',
        'The model chooses tools by reading their descriptions — so descriptions are API documentation. Say what the tool does, **when to use it**, and what it returns.',
      ],
      bullets: [
        'Validate and sanitize arguments before execution — never trust model output blindly.',
        '**Least privilege**: expose only the tools the task needs. A code reviewer does not need a shell.',
        'Prefer idempotent, reversible tools; mark destructive ones for approval (module 5).',
        'Keep return values small: paginate, truncate, summarize. Tool output lands in context.',
      ],
    },
    {
      id: 'tools-quiz',
      type: 'quiz',
      question: 'You are writing the description for a `search_code` tool. Which one will make the model actually use it well?',
      options: [
        {
          label: '"Searches code."',
          correct: false,
          feedback: 'Too vague. The model cannot tell when this tool is the right one, so it guesses — often wrongly.',
        },
        {
          label: '"Search the repo for a symbol or regex. Use it to find where something is defined or called before you edit. Returns up to 20 file:line matches."',
          correct: true,
          feedback: 'Right. It states what the tool does, when to reach for it, and what comes back — that is what makes tool selection reliable.',
        },
        {
          label: '"search_code(query: string) — runs grep."',
          correct: false,
          feedback: 'A signature is not a description. The model already knows the parameters from the schema; it needs the when and why.',
        },
        {
          label: '"Internal tool — do not use."',
          correct: false,
          feedback: 'If it should not be used, do not register it at all. Confusing descriptions cause exactly this kind of misuse.',
        },
      ],
    },
    {
      id: 'tools-output',
      type: 'choice',
      prompt: 'A build tool returns a 5,000-line log. What is the best practice for what goes back into context?',
      options: [
        {
          label: 'Return the full log — the model can find what it needs.',
          good: false,
          feedback: 'That floods the context window and buries the signal. Relevant details get lost in the middle of long contexts ("lost in the middle").',
        },
        {
          label: 'Return the tail plus extracted errors, with pagination for the rest.',
          good: true,
          feedback: 'Correct. Shrink tool output at the source: the useful tail, structured errors, and a handle to fetch more on demand.',
        },
        {
          label: 'Refuse to call tools that produce logs.',
          good: false,
          feedback: 'Logs are often the most important observation. The fix is shaping the output, not avoiding the tool.',
        },
        {
          label: 'Have a second model summarize the log on every call.',
          good: false,
          feedback: 'That doubles latency and cost per call for something the tool itself can do structurally.',
        },
      ],
    },
  ],
};
